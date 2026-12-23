import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/firebase/session";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";

export default async function AdminLoginPage() {
  const session = await getAdminSession();
  if (session) {
    redirect(session.role === "counsellor" ? "/admin/leads" : "/admin");
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <AdminLoginForm />
    </div>
  );
}
