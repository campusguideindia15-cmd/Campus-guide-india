import { getAdminDb } from "@/lib/firebase/admin";
import { requireAdminPage } from "@/lib/firebase/session";
import { serializeFirestoreData } from "@/lib/repositories/helpers";
import { formatDisplayDate } from "@/lib/utils";
import { AdminShell } from "@/components/admin/AdminShell";
import { Badge } from "@/components/ui/Badge";

export const dynamic = "force-dynamic";

interface AuditRecord {
  id: string;
  actorUid: string;
  actorRole: string;
  action: string;
  collection: string;
  documentId: string;
  summary: string;
  createdAt: string;
}

export default async function AdminAuditPage() {
  const session = await requireAdminPage(["super_admin", "editor"]);
  const snap = await getAdminDb()
    .collection("auditLogs")
    .orderBy("createdAt", "desc")
    .limit(100)
    .get();

  const logs = snap.docs.map((d) =>
    serializeFirestoreData<AuditRecord>({ id: d.id, ...d.data() })
  );

  return (
    <AdminShell
      session={session}
      title="Admin Audit Logs"
      subtitle="Tracks admin actions by UID and role without storing personal contact details."
    >
      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-xs">
        <table className="w-full min-w-[700px] border-collapse text-left text-xs sm:text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
              <th className="p-3.5">Timestamp</th>
              <th className="p-3.5">Actor UID &amp; Role</th>
              <th className="p-3.5">Action</th>
              <th className="p-3.5">Collection</th>
              <th className="p-3.5">Summary</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {logs.length === 0 ? (
              <tr>
                <td colSpan={5} className="p-8 text-center text-slate-500">
                  No audit events recorded yet.
                </td>
              </tr>
            ) : (
              logs.map((log) => (
                <tr key={log.id}>
                  <td className="p-3.5 whitespace-nowrap text-xs text-slate-600">
                    {formatDisplayDate(log.createdAt)}
                  </td>
                  <td className="p-3.5">
                    <p className="font-mono text-xs font-semibold text-slate-900">
                      {log.actorUid}
                    </p>
                    <p className="text-[11px] capitalize text-slate-500">
                      {log.actorRole.replace("_", " ")}
                    </p>
                  </td>
                  <td className="p-3.5">
                    <Badge
                      variant={
                        log.action === "publish"
                          ? "emerald"
                          : log.action === "delete"
                            ? "rose"
                            : "blue"
                      }
                    >
                      {log.action}
                    </Badge>
                  </td>
                  <td className="p-3.5 font-mono text-xs text-slate-700">
                    {log.collection}
                  </td>
                  <td className="p-3.5 text-slate-700">{log.summary}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </AdminShell>
  );
}
