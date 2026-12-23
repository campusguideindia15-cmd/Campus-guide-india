import { NextResponse } from "next/server";
import { getAdminDb } from "@/lib/firebase/admin";
import { requireAdminApi } from "@/lib/firebase/session";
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

async function recomputeLinkedColleges(
  db: FirebaseFirestore.Firestore,
  collection: "courses" | "exams",
  id: string,
  updatedData: Record<string, unknown>
): Promise<void> {
  const field = collection === "courses" ? "courseIds" : "examIds";
  const linkedSnap = await db
    .collection("colleges")
    .where(field, "array-contains", id)
    .get();
  if (linkedSnap.empty) return;

  const examsSnap = await db.collection("exams").get();
  const examsMap = new Map<string, Exam>(
    examsSnap.docs.map((d) => [d.id, d.data() as Exam])
  );

  const batch = db.batch();
  for (const doc of linkedSnap.docs) {
    const college = doc.data() as College;
    let nextOfferings = college.courseOfferings ?? [];
    if (collection === "courses") {
      const courseName = String(updatedData.name ?? "");
      const courseSlug = String(updatedData.slug ?? "");
      nextOfferings = nextOfferings.map((o) =>
        o.courseId === id
          ? {
              ...o,
              courseName: courseName || o.courseName,
              courseSlug: courseSlug || o.courseSlug,
            }
          : o
      );
    }

    const recomputed = recomputeCollegeDenormalizedFields(
      { ...college, courseOfferings: nextOfferings },
      examsMap
    );
    batch.set(doc.ref, recomputed, { merge: true });
  }
  await batch.commit();
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ collection: string; id: string }> }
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

  const { collection, id } = await context.params;
  if (!isValidCollection(collection)) {
    return NextResponse.json({ error: "Invalid collection." }, { status: 400 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const db = getAdminDb();
  const docRef = db.collection(collection).doc(id);
  const existingSnap = await docRef.get();
  if (!existingSnap.exists) {
    return NextResponse.json({ error: "Record not found." }, { status: 404 });
  }
  const existing = existingSnap.data() as Record<string, unknown>;

  const mergedCandidate = {
    ...existing,
    ...(body as Record<string, unknown>),
  };
  const schema = collectionSchemas[collection];
  const parsed = schema.safeParse(mergedCandidate);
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

  const nowIso = new Date().toISOString();
  let updated: Record<string, unknown> = {
    ...existing,
    ...parsed.data,
    id,
    isSample: false,
    updatedAt: nowIso,
    lastUpdatedAt: nowIso,
  };

  if (
    parsed.data.status === "published" &&
    !existing.publishedAt &&
    (collection === "colleges" || collection === "blogPosts")
  ) {
    updated.publishedAt = nowIso;
  }

  if (collection === "colleges") {
    const examsSnap = await db.collection("exams").get();
    const examsMap = new Map<string, Exam>(
      examsSnap.docs.map((d) => [d.id, d.data() as Exam])
    );
    updated = recomputeCollegeDenormalizedFields(
      updated as unknown as College,
      examsMap
    ) as unknown as Record<string, unknown>;
  }

  await docRef.set(updated, { merge: true });

  if (collection === "courses" || collection === "exams") {
    await recomputeLinkedColleges(db, collection, id, updated);
  }

  const becamePublished =
    existing.status !== "published" && parsed.data.status === "published";

  await recordAuditLog({
    actorUid: auth.session.uid,
    actorRole: auth.session.role,
    action: becamePublished
      ? "publish"
      : existing.status !== parsed.data.status
        ? "status_change"
        : "update",
    collection,
    documentId: id,
    summary: `Updated ${collection} '${String(updated.slug ?? id)}' (${parsed.data.status})`,
  });

  revalidateContentCache(collection, String(updated.slug ?? ""));

  return NextResponse.json({ ok: true, item: updated });
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ collection: string; id: string }> }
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

  const { collection, id } = await context.params;
  if (!isValidCollection(collection)) {
    return NextResponse.json({ error: "Invalid collection." }, { status: 400 });
  }

  const db = getAdminDb();
  const docRef = db.collection(collection).doc(id);
  const existing = await docRef.get();
  if (!existing.exists) {
    return NextResponse.json({ error: "Record not found." }, { status: 404 });
  }

  const existingSlug = String(existing.data()?.slug ?? "");
  await docRef.delete();

  await recordAuditLog({
    actorUid: auth.session.uid,
    actorRole: auth.session.role,
    action: "delete",
    collection,
    documentId: id,
    summary: `Deleted ${collection} '${existingSlug || id}'`,
  });

  revalidateContentCache(collection, existingSlug);

  return NextResponse.json({ ok: true });
}
