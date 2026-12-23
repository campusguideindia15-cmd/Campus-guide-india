import { getAdminDb } from "@/lib/firebase/admin";
import { requireAdminPage } from "@/lib/firebase/session";
import { serializeFirestoreData } from "@/lib/repositories/helpers";
import { AdminShell } from "@/components/admin/AdminShell";
import type { CrudRecord } from "@/components/admin/ContentCrudManager";
import { AdminEntityWithAiClient } from "@/components/admin/AdminEntityWithAiClient";

export const dynamic = "force-dynamic";

export default async function AdminCoursesPage() {
  const session = await requireAdminPage(["super_admin", "editor"]);
  const snap = await getAdminDb().collection("courses").get();
  const items = snap.docs.map((d) =>
    serializeFirestoreData<CrudRecord>({ id: d.id, ...d.data() })
  );

  return (
    <AdminShell
      session={session}
      title="Courses Management"
      subtitle="Manage Class 12 degree guides, salary ranges, subjects, and AI Draft assistance."
    >
      <AdminEntityWithAiClient
        collection="courses"
        entityLabel="Course"
        initialItems={items}
      />
    </AdminShell>
  );
}
