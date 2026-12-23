
import { NextResponse } from "next/server";
import { getAdminDb } from "@/lib/firebase/admin";
import { requireAdminApi } from "@/lib/firebase/session";
import { serializeFirestoreData } from "@/lib/repositories/helpers";
import { recordAuditLog } from "@/lib/admin/audit";
import { checkAdminExportRateLimit } from "@/lib/rate-limit";
import type { Lead } from "@/types";

function sanitizeCsvCell(raw: unknown): string {
  const str = raw === null || raw === undefined ? "" : String(raw);
  const trimmedLeading = str.replace(/^[\s]+/, "");
  const formulaPrefix = /^[=+\-@\t\r]/;

  const safe =
    formulaPrefix.test(str) || formulaPrefix.test(trimmedLeading)
      ? `'${str}`
      : str;

  return `"${safe.replace(/"/g, '""')}"`;
}

export async function GET(request: Request) {
  const auth = await requireAdminApi(["super_admin", "counsellor"]);

  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const rateLimit = await checkAdminExportRateLimit(auth.session.uid);

  if (!rateLimit.allowed) {
    return NextResponse.json(
      { error: rateLimit.reason || "Export rate limit exceeded." },
      { status: rateLimit.mode === "unconfigured_prod" ? 503 : 429 }
    );
  }

  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status") || "";
  const domain = searchParams.get("domain") || "";
  const q = (searchParams.get("q") || "").trim().toLowerCase();
  const from = searchParams.get("from") || "";
  const to = searchParams.get("to") || "";

  const EXPORT_LIMIT = 1000;
  let allLeads: Lead[] = [];
  let truncated = false;

  try {
    const db = getAdminDb();
    const snap = await db
      .collection("leads")
      .orderBy("createdAt", "desc")
      .limit(EXPORT_LIMIT)
      .get();

    truncated = snap.size === EXPORT_LIMIT;
    allLeads = snap.docs.map((doc) =>
      serializeFirestoreData<Lead>({ id: doc.id, ...doc.data() })
    );
  } catch (err) {
    console.error("Failed to fetch leads for CSV export", {
      message: err instanceof Error ? err.message : "unknown_error",
    });
    return NextResponse.json(
      { error: "Unable to export leads right now." },
      { status: 500 }
    );
  }

  const filtered = allLeads.filter((lead) => {
    if (status && lead.status !== status) return false;
    if (domain && lead.interestedDomain !== domain) return false;
    if (from && lead.createdAt.slice(0, 10) < from) return false;
    if (to && lead.createdAt.slice(0, 10) > to) return false;

    if (q) {
      const hay = [
        lead.leadType,
        lead.name,
        lead.phone,
        lead.email,
        lead.city,
        lead.state,
        lead.interestedCourse,
        lead.message,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      if (!hay.includes(q)) return false;
    }

    return true;
  });

  const headers = [
    "Lead ID",
    "Lead Type",
    "Created At",
    "Status",
    "Duplicate Phone",
    "Name",
    "Phone",
    "Email",
    "Message",
    "City",
    "State",
    "Stream",
    "Board",
    "12th %",
    "Entrance Exams",
    "Domain",
    "Course",
    "Preferred Cities",
    "Budget",
    "Callback",
    "Source Page",
    "Consent Version",
    "Consent Timestamp",
    "Notes",
  ];

  const rows = filtered.map((lead) =>
    [
      lead.id,
      lead.leadType ?? "counselling",
      lead.createdAt,
      lead.status,
      lead.isDuplicatePhone ? "Yes" : "No",
      lead.name,
      lead.phone,
      lead.email,
      lead.message,
      lead.city,
      lead.state,
      lead.stream,
      lead.board,
      lead.percentage12th ?? "",
      lead.entranceExams,
      lead.interestedDomain,
      lead.interestedCourse,
      (lead.preferredCities ?? []).join("; "),
      lead.budgetRange,
      lead.callbackPreference,
      lead.sourcePage,
      lead.consentVersion,
      lead.consentTimestamp,
      lead.notes,
    ]
      .map(sanitizeCsvCell)
      .join(",")
  );

  const csv = [headers.map(sanitizeCsvCell).join(","), ...rows].join("\r\n");

  await recordAuditLog({
    actorUid: auth.session.uid,
    actorRole: auth.session.role,
    action: "lead_export",
    collection: "leads",
    documentId: `export-${filtered.length}`,
    summary: `Exported ${filtered.length} leads to CSV`,
  });

  return new NextResponse(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="campus-guide-leads-${new Date()
        .toISOString()
        .slice(0, 10)}.csv"`,
      "Cache-Control": "no-store",
      ...(truncated ? { "X-Export-Truncated": "true" } : {}),
    },
  });
}
