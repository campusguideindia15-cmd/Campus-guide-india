import { getAdminDb } from "@/lib/firebase/admin";
import { requireAdminPage } from "@/lib/firebase/session";
import { serializeFirestoreData } from "@/lib/repositories/helpers";
import { AdminShell } from "@/components/admin/AdminShell";
import type { CrudRecord } from "@/components/admin/ContentCrudManager";
import { AdminEntityWithAiClient } from "@/components/admin/AdminEntityWithAiClient";

export const dynamic = "force-dynamic";

export default async function AdminCollegesPage() {
  const session = await requireAdminPage(["super_admin", "editor"]);
  const snap = await getAdminDb().collection("colleges").get();
  const items = snap.docs.map((d) =>
    serializeFirestoreData<CrudRecord>({ id: d.id, ...d.data() })
  );

  return (
    <AdminShell
      session={session}
      title="Colleges Management"
      subtitle="Structured CRUD, workflow approvals, and AI Draft generation (human review required)."
    >
      <AdminEntityWithAiClient
        collection="colleges"
        entityLabel="College"
        initialItems={items}
      />
    </AdminShell>
  );
}
