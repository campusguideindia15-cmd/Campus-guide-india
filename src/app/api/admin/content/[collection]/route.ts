import { NextResponse } from "next/server";
import { getAdminDb } from "@/lib/firebase/admin";
import { requireAdminApi } from "@/lib/firebase/session";
import { serializeFirestoreData } from "@/lib/repositories/helpers";
import { recomputeCollegeDenormalizedFields } from "@/lib/repositories/denormalize";
import { recordAuditLog } from "@/lib/admin/audit";
import {
  revalidateContentCache,
  type ContentCollectionName,
} from "@/lib/admin/revalidate";
import { checkAdminWriteRateLimit } from "@/lib/rate-limit";
import { verifySameOrigin } from "@/lib/security/origin";
import { collectionSchemas } from "@/lib/validation/adminContent";
import type { College, Exam } from "@/types";

const ALLOWED_COLLECTIONS = new Set<ContentCollectionName>([
  "colleges",
  "courses",
  "domains",
  "exams",
  "blogPosts",
]);

function isValidCollection(val: string): val is ContentCollectionName {
  return ALLOWED_COLLECTIONS.has(val as ContentCollectionName);
}

export async function GET(
  _request: Request,
  context: { params: Promise<{ collection: string }> }
) {
  const auth = await requireAdminApi(["super_admin", "editor"]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { collection } = await context.params;
  if (!isValidCollection(collection)) {
    return NextResponse.json({ error: "Invalid collection." }, { status: 400 });
  }

  const db = getAdminDb();
  const snap = await db.collection(collection).get();
  const items = snap.docs.map((doc) =>
    serializeFirestoreData<Record<string, unknown>>({ id: doc.id, ...doc.data() })
  );

  return NextResponse.json({ items });
}

export async function POST(
  request: Request,
  context: { params: Promise<{ collection: string }> }
) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Forbidden origin." }, { status: 403 });
  }

  const auth = await requireAdminApi(["super_admin", "editor"]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const rate = await checkAdminWriteRateLimit(auth.session.uid);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: rate.reason || "Write rate limit exceeded." },
      { status: rate.mode === "unconfigured_prod" ? 503 : 429 }
    );
  }

  const { collection } = await context.params;
  if (!isValidCollection(collection)) {
    return NextResponse.json({ error: "Invalid collection." }, { status: 400 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const schema = collectionSchemas[collection];
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Validation failed.",
        issues: parsed.error.issues.map((i) => ({
          path: i.path.join("."),
          message: i.message,
        })),
      },
      { status: 400 }
    );
  }

  const db = getAdminDb();
  const existingSlugSnap = await db
    .collection(collection)
    .where("slug", "==", parsed.data.slug)
    .limit(1)
    .get();
  if (!existingSlugSnap.empty) {
    return NextResponse.json(
      { error: `Slug '${parsed.data.slug}' already exists in ${collection}.` },
      { status: 409 }
    );
  }

  const nowIso = new Date().toISOString();
  const docRef = db.collection(collection).doc();

  let record: Record<string, unknown> = {
    id: docRef.id,
    ...parsed.data,
    isSample: false,
    createdAt: nowIso,
    updatedAt: nowIso,
    lastUpdatedAt: nowIso,
  };

  if (collection === "colleges") {
    const examsSnap = await db.collection("exams").get();
    const examsMap = new Map<string, Exam>(
      examsSnap.docs.map((d) => [d.id, d.data() as Exam])
    );
    const recomputed = recomputeCollegeDenormalizedFields(
      {
        ...(record as unknown as College),
        viewCount: 0,
        publishedAt: parsed.data.status === "published" ? nowIso : null,
      },
      examsMap
    );
    record = recomputed as unknown as Record<string, unknown>;
  } else if (collection === "blogPosts") {
    record.publishedAt = parsed.data.status === "published" ? nowIso : null;
  }

  await docRef.set(record);

  await recordAuditLog({
    actorUid: auth.session.uid,
    actorRole: auth.session.role,
    action: parsed.data.status === "published" ? "publish" : "create",
    collection,
    documentId: docRef.id,
    summary: `Created ${collection} '${String(record.slug ?? docRef.id)}' (${parsed.data.status})`,
  });

  revalidateContentCache(collection, String(record.slug ?? ""));

  return NextResponse.json({ ok: true, item: record }, { status: 201 });
}
