import { getAdminDb } from "@/lib/firebase/admin";
import { requireAdminPage } from "@/lib/firebase/session";
import { serializeFirestoreData } from "@/lib/repositories/helpers";
import type { Lead } from "@/types";
import { AdminShell } from "@/components/admin/AdminShell";
import { LeadsManagerClient } from "@/components/admin/LeadsManagerClient";

export const dynamic = "force-dynamic";

export default async function AdminLeadsPage() {
  const session = await requireAdminPage(["super_admin", "counsellor"]);
  const snap = await getAdminDb()
    .collection("leads")
    .orderBy("createdAt", "desc")
    .limit(500)
    .get();

  const leads = snap.docs.map((d) =>
    serializeFirestoreData<Lead>({ id: d.id, ...d.data() })
  );

  return (
    <AdminShell
      session={session}
      title="Student Leads CRM"
      subtitle="Search, filter, update callback status, add notes, and export CSV safely."
    >
      <LeadsManagerClient initialLeads={leads} />
    </AdminShell>
  );
}
