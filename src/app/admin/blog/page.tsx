import { getAdminDb } from "@/lib/firebase/admin";
import { requireAdminPage } from "@/lib/firebase/session";
import { serializeFirestoreData } from "@/lib/repositories/helpers";
import { AdminShell } from "@/components/admin/AdminShell";
import {
  ContentCrudManager,
  type CrudRecord,
} from "@/components/admin/ContentCrudManager";

export const dynamic = "force-dynamic";

export default async function AdminBlogPage() {
  const session = await requireAdminPage(["super_admin", "editor"]);
  const snap = await getAdminDb().collection("blogPosts").get();
  const items = snap.docs.map((d) =>
    serializeFirestoreData<CrudRecord>({ id: d.id, ...d.data() })
  );

  return (
    <AdminShell
      session={session}
      title="Blog Posts Management"
      subtitle="Write, review, and publish Class 12 career and admission guides."
    >
      <ContentCrudManager
        collection="blogPosts"
        entityLabel="Blog Post"
        initialItems={items}
      />
    </AdminShell>
  );
}
