import { NextResponse } from "next/server";
import { z } from "zod";
import { getAdminDb } from "@/lib/firebase/admin";
import { requireAdminApi } from "@/lib/firebase/session";
import { recordAuditLog } from "@/lib/admin/audit";
import { checkAdminWriteRateLimit } from "@/lib/rate-limit";
import { verifySameOrigin } from "@/lib/security/origin";

const patchLeadSchema = z.object({
  status: z.enum(["new", "contacted", "converted"]).optional(),
  notes: z.string().trim().max(2000).optional(),
  assignedTo: z.string().trim().max(120).nullable().optional(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Forbidden origin." }, { status: 403 });
  }

  const auth = await requireAdminApi(["super_admin", "counsellor"]);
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

  const { id } = await context.params;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = patchLeadSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid lead update payload." },
      { status: 400 }
    );
  }

  const db = getAdminDb();
  const ref = db.collection("leads").doc(id);
  const existing = await ref.get();
  if (!existing.exists) {
    return NextResponse.json({ error: "Lead not found." }, { status: 404 });
  }

  const updates: Record<string, unknown> = {
    updatedAt: new Date().toISOString(),
  };
  if (parsed.data.status !== undefined) updates.status = parsed.data.status;
  if (parsed.data.notes !== undefined) updates.notes = parsed.data.notes;
  if (parsed.data.assignedTo !== undefined) {
    updates.assignedTo = parsed.data.assignedTo;
  }

  await ref.update(updates);

  await recordAuditLog({
    actorUid: auth.session.uid,
    actorRole: auth.session.role,
    action: "lead_update",
    collection: "leads",
    documentId: id,
    summary: `Updated lead ${id}${parsed.data.status ? ` status -> ${parsed.data.status}` : " notes"}`,
  });

  return NextResponse.json({ ok: true, id, updates });
}
