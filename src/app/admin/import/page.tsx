import { requireAdminPage } from "@/lib/firebase/session";
import { AdminShell } from "@/components/admin/AdminShell";
import { BulkImportClient } from "@/components/admin/BulkImportClient";

export const dynamic = "force-dynamic";

export default async function AdminImportPage() {
  const session = await requireAdminPage(["super_admin", "editor"]);

  return (
    <AdminShell
      session={session}
      title="Bulk CSV / Excel Import"
      subtitle="Upload .csv or .xlsx files for colleges, courses, or exams. Validated rows import strictly as Draft."
    >
      <BulkImportClient />
    </AdminShell>
  );
}
