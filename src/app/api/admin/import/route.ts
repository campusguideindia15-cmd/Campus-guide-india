import { NextResponse } from "next/server";
import { z } from "zod";
import { getAdminDb } from "@/lib/firebase/admin";
import { requireAdminApi } from "@/lib/firebase/session";
import {
  validateImportRows,
  type ImportEntityType,
  type ImportRowError,
} from "@/lib/admin/bulkImport";
import { MAX_CSV_ROWS, MAX_CSV_UPLOAD_BYTES } from "@/lib/admin/csvParser";
import { recomputeCollegeDenormalizedFields } from "@/lib/repositories/denormalize";
import { recordAuditLog } from "@/lib/admin/audit";
import { revalidateContentCache } from "@/lib/admin/revalidate";
import { checkAdminWriteRateLimit } from "@/lib/rate-limit";
import { verifySameOrigin } from "@/lib/security/origin";
import type { College, Exam } from "@/types";

const importBodySchema = z.object({
  entityType: z.enum(["colleges", "courses", "exams"]),
  rows: z.array(z.record(z.string(), z.unknown())).min(1).max(MAX_CSV_ROWS),
});

export async function POST(request: Request) {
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

  const rawText = await request.text();
  if (Buffer.byteLength(rawText, "utf8") > MAX_CSV_UPLOAD_BYTES) {
    return NextResponse.json(
      { error: "Upload exceeds maximum 1 MB payload size limit." },
      { status: 413 }
    );
  }

  let rawBody: unknown;
  try {
    rawBody = JSON.parse(rawText);
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = importBodySchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { error: `Provide entityType and 1–${MAX_CSV_ROWS} rows.` },
      { status: 400 }
    );
  }

  const entityType: ImportEntityType = parsed.data.entityType;
  const { validRows, errors } = validateImportRows(
    entityType,
    parsed.data.rows
  );

  // Check slug conflicts both inside CSV and against existing Firestore records (never overwrite!)
  const db = getAdminDb();
  const existingSnap = await db.collection(entityType).select("slug", "status").get();
  const existingSlugStatus = new Map<string, string>();
  for (const doc of existingSnap.docs) {
    const slugVal = String(doc.data().slug ?? "");
    if (slugVal) {
      existingSlugStatus.set(slugVal, String(doc.data().status ?? "draft"));
    }
  }

  const seenInCsv = new Set<string>();
  const conflictErrors: ImportRowError[] = [];

  parsed.data.rows.forEach((raw, idx) => {
    const rowNumber = idx + 2;
    const slugVal = String(raw.slug ?? "").trim();
    if (!slugVal) return;

    if (seenInCsv.has(slugVal)) {
      conflictErrors.push({
        rowNumber,
        identifier: slugVal,
        field: "slug",
        message: "Duplicate slug inside CSV upload.",
      });
    } else {
      seenInCsv.add(slugVal);
    }

    if (existingSlugStatus.has(slugVal)) {
      const existingStatus = existingSlugStatus.get(slugVal);
      conflictErrors.push({
        rowNumber,
        identifier: slugVal,
        field: "slug",
        message: `Slug already exists (${existingStatus}) — bulk import never overwrites existing records.`,
      });
    }
  });

  const allErrors = [...errors, ...conflictErrors];
  if (allErrors.length > 0) {
    return NextResponse.json(
      {
        error: "Validation or slug conflict errors found. Fix CSV rows before importing.",
        errors: allErrors,
      },
      { status: 400 }
    );
  }

  const nowIso = new Date().toISOString();
  let examsMap: Map<string, Exam> | undefined;
  if (entityType === "colleges") {
    const examsSnap = await db.collection("exams").get();
    examsMap = new Map<string, Exam>(
      examsSnap.docs.map((d) => [d.id, d.data() as Exam])
    );
  }

  const batch = db.batch();
  for (const row of validRows) {
    const ref = db.collection(entityType).doc();
    let payload: Record<string, unknown> = {
      ...row,
      id: ref.id,
      status: "draft",
      isSample: false,
      createdAt: nowIso,
      updatedAt: nowIso,
      lastUpdatedAt: nowIso,
    };

    if (entityType === "colleges") {
      payload = recomputeCollegeDenormalizedFields(
        {
          ...(payload as unknown as College),
          verified: false,
          viewCount: 0,
          publishedAt: null,
        },
        examsMap
      ) as unknown as Record<string, unknown>;
    }

    batch.set(ref, payload);
  }

  await batch.commit();

  await recordAuditLog({
    actorUid: auth.session.uid,
    actorRole: auth.session.role,
    action: "bulk_import",
    collection: entityType,
    documentId: `batch-${validRows.length}`,
    summary: `Imported ${validRows.length} ${entityType} rows from CSV as draft`,
  });

  revalidateContentCache(entityType);

  return NextResponse.json(
    { ok: true, importedCount: validRows.length },
    { status: 201 }
  );
}
