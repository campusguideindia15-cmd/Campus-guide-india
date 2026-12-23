import { getAdminDb } from "@/lib/firebase/admin";
import { requireAdminPage } from "@/lib/firebase/session";
import { serializeFirestoreData } from "@/lib/repositories/helpers";
import { AdminShell } from "@/components/admin/AdminShell";
import {
  ContentCrudManager,
  type CrudRecord,
} from "@/components/admin/ContentCrudManager";

export const dynamic = "force-dynamic";

export default async function AdminExamsPage() {
  const session = await requireAdminPage(["super_admin", "editor"]);
  const snap = await getAdminDb().collection("exams").get();
  const items = snap.docs.map((d) =>
    serializeFirestoreData<CrudRecord>({ id: d.id, ...d.data() })
  );

  return (
    <AdminShell
      session={session}
      title="Entrance Exams Management"
      subtitle="Manage exam schedules, official portals, and linked colleges."
    >
      <ContentCrudManager
        collection="exams"
        entityLabel="Exam"
        initialItems={items}
      />
    </AdminShell>
  );
}
