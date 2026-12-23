import { NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { z } from "zod";
import { getAdminDb, hasFirebaseAdminConfig } from "@/lib/firebase/admin";
import { checkAndDedupeCollegeView, getClientIp } from "@/lib/rate-limit";

const viewSchema = z.object({
  collegeId: z.string().trim().min(1).max(120),
});

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = viewSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid collegeId." }, { status: 400 });
  }

  const { collegeId } = parsed.data;
  const ip = getClientIp(request);
  const { allowed, isDuplicate } = await checkAndDedupeCollegeView(
    ip,
    collegeId
  );

  if (!allowed) {
    return NextResponse.json(
      { ok: false, counted: false, reason: "rate_limited" },
      { status: 429 }
    );
  }

  if (isDuplicate || !hasFirebaseAdminConfig()) {
    return NextResponse.json({
      ok: true,
      counted: false,
      reason: isDuplicate ? "deduped" : "firestore_unconfigured",
    });
  }

  try {
    const db = getAdminDb();
    const collegeRef = db.collection("colleges").doc(collegeId);
    const snap = await collegeRef.get();
    if (!snap.exists || snap.data()?.status !== "published") {
      return NextResponse.json({ ok: true, counted: false });
    }

    const todayId = new Date().toISOString().slice(0, 10);
    await Promise.all([
      collegeRef.update({ viewCount: FieldValue.increment(1) }),
      db
        .collection("analyticsDaily")
        .doc(todayId)
        .set(
          {
            date: todayId,
            [`collegeViews.${collegeId}`]: FieldValue.increment(1),
            updatedAt: new Date().toISOString(),
          },
          { merge: true }
        ),
    ]);

    return NextResponse.json({ ok: true, counted: true });
  } catch {
    return NextResponse.json({ ok: true, counted: false });
  }
}
