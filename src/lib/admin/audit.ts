import { getAdminDb, hasFirebaseAdminConfig } from "@/lib/firebase/admin";
import type { AdminRole } from "@/types";

export interface AuditLogInput {
  actorUid: string;
  actorRole: AdminRole;
  action:
    | "create"
    | "update"
    | "publish"
    | "status_change"
    | "delete"
    | "bulk_import"
    | "lead_update"
    | "lead_export"
    | "ai_draft";
  collection: string;
  documentId: string;
  summary: string;
}

/** Strips any accidental emails or 10-digit phone numbers from audit summaries. */
function scrubPIIFromSummary(text: string): string {
  return text
    .replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, "[redacted-email]")
    .replace(/\b(?:\+?91[\s-]?)?[6-9]\d{9}\b/g, "[redacted-phone]")
    .slice(0, 240);
}

/**
 * Records non-PII admin activity in `auditLogs`.
 * Never stores phone numbers, emails, or student names.
 */
export async function recordAuditLog(entry: AuditLogInput): Promise<void> {
  if (!hasFirebaseAdminConfig()) return;
  try {
    const db = getAdminDb();
    const ref = db.collection("auditLogs").doc();
    await ref.set({
      id: ref.id,
      actorUid: entry.actorUid,
      actorRole: entry.actorRole,
      action: entry.action,
      collection: entry.collection,
      documentId: entry.documentId,
      summary: scrubPIIFromSummary(entry.summary),
      createdAt: new Date().toISOString(),
    });
  } catch (err) {
    console.error("Failed to record audit log", {
      action: entry.action,
      collection: entry.collection,
      error: err instanceof Error ? err.message : "unknown",
    });
  }
}
