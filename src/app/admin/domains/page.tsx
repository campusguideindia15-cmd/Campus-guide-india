import { getAdminDb } from "@/lib/firebase/admin";
import { requireAdminPage } from "@/lib/firebase/session";
import { serializeFirestoreData } from "@/lib/repositories/helpers";
import { AdminShell } from "@/components/admin/AdminShell";
import {
  ContentCrudManager,
  type CrudRecord,
} from "@/components/admin/ContentCrudManager";

export const dynamic = "force-dynamic";

export default async function AdminDomainsPage() {
  const session = await requireAdminPage(["super_admin", "editor"]);
  const snap = await getAdminDb().collection("domains").get();
  const items = snap.docs.map((d) =>
    serializeFirestoreData<CrudRecord>({ id: d.id, ...d.data() })
  );

  return (
    <AdminShell
      session={session}
      title="Domains Management"
      subtitle="Configure career domains, display order, and eligible Class 12 streams."
    >
      <ContentCrudManager
        collection="domains"
        entityLabel="Domain"
        initialItems={items}
      />
    </AdminShell>
  );
}
