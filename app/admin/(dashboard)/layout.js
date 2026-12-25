import { redirect } from "next/navigation";
import { requireAdminUser } from "../../../lib/admin-auth";
import AdminShell from "../../../components/admin/AdminShell";

export default async function AdminLayout({ children }) {
  let auth;
  try {
    auth = await requireAdminUser();
  } catch (error) {
    // Middleware handles unauthenticated users, but this is a server-side safety net.
    if (error?.status === 401) redirect("/admin/login");
    return (
      <div className="admin-root">
        <div className="admin-setup-error">
          <div className="admin-setup-card">
            <p className="admin-eyebrow">Admin Access</p>
            <h1>Dashboard unavailable</h1>
            <p>{error?.message || "Unable to verify admin access."}</p>
            <p className="admin-muted">Make sure Supabase is configured and your account is listed in the <code>admin_users</code> table.</p>
            <a className="admin-btn admin-btn-primary" href="/admin/login">Go to login</a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-root">
      <AdminShell user={auth.user} admin={auth.admin}>
        {children}
      </AdminShell>
    </div>
  );
}
