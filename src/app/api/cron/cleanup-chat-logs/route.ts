import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { getAdminDb, hasFirebaseAdminConfig } from "@/lib/firebase/admin";

const RETENTION_DAYS = 90;
const BATCH_LIMIT = 400;
const MAX_BATCHES_PER_RUN = 5;

function isAuthorizedCron(request: Request, cronSecret: string | undefined): boolean {
  if (!cronSecret) return false;
  const authHeader = request.headers.get("authorization");
  if (!authHeader) return false;

  const expected = Buffer.from(`Bearer ${cronSecret}`, "utf8");
  const received = Buffer.from(authHeader, "utf8");
  if (expected.length !== received.length) return false;
  return crypto.timingSafeEqual(expected, received);
}

/**
 * Scheduled cleanup endpoint (Vercel Cron / external scheduler) deleting
 * chatbotLogs older than 90 days as a companion to Firestore TTL on `expiresAt`.
 */
export async function GET(request: Request) {
  if (!isAuthorizedCron(request, process.env.CRON_SECRET)) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  if (!hasFirebaseAdminConfig()) {
    return NextResponse.json(
      { error: "Firebase Admin SDK not configured." },
      { status: 503 }
    );
  }

  const cutoffIso = new Date(
    Date.now() - RETENTION_DAYS * 24 * 60 * 60 * 1000
  ).toISOString();

  try {
    const db = getAdminDb();
    let totalDeleted = 0;

    for (let i = 0; i < MAX_BATCHES_PER_RUN; i++) {
      const oldSnap = await db
        .collection("chatbotLogs")
        .where("createdAt", "<", cutoffIso)
        .limit(BATCH_LIMIT)
        .get();

      if (oldSnap.empty) break;

      const batch = db.batch();
      for (const doc of oldSnap.docs) {
        batch.delete(doc.ref);
      }
      await batch.commit();
      totalDeleted += oldSnap.size;

      if (oldSnap.size < BATCH_LIMIT) break;
    }

    console.info("Chatbot log cleanup completed", { deletedCount: totalDeleted });
    return NextResponse.json({ ok: true, deletedCount: totalDeleted });
  } catch (err) {
    console.error("Chatbot log cleanup failed", {
      message: err instanceof Error ? err.message : "unknown_error",
    });
    return NextResponse.json(
      { error: "Cleanup failed." },
      { status: 500 }
    );
  }
}
