import Link from "next/link";
import { requireAdminUser } from "../../../lib/admin-auth";

export const dynamic = "force-dynamic";

async function getStats() {
  const { supabaseAdmin: admin } = await requireAdminUser();

  const [projectsRes, servicesRes, inquiriesRes, unreadRes, recentInquiriesRes, recentProjectsRes] = await Promise.all([
    admin.from("projects").select("id, is_published", { count: "exact" }),
    admin.from("services").select("id, is_visible", { count: "exact" }),
    admin.from("inquiries").select("id, status, is_read, created_at", { count: "exact" }),
    admin.from("inquiries").select("id", { count: "exact", head: true }).eq("is_read", false),
    admin.from("inquiries").select("id, reference, name, email, status, is_read, created_at, services").order("created_at", { ascending: false }).limit(6),
    admin.from("projects").select("id, title, category, is_published, updated_at, created_at").order("updated_at", { ascending: false }).limit(5),
  ]);

  const projects = projectsRes.data || [];
  const services = servicesRes.data || [];
  const inquiries = inquiriesRes.data || [];

  const publishedProjects = projects.filter((p) => p.is_published).length;
  const visibleServices = services.filter((s) => s.is_visible).length;
  const newInquiries = inquiries.filter((i) => i.status === "new").length;
  const unread = unreadRes.count ?? inquiries.filter((i) => !i.is_read).length;

  // Simple 7-day trend from inquiries.
  const days = [];
  for (let i = 6; i >= 0; i -= 1) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    const label = d.toLocaleDateString("en-US", { weekday: "short" });
    const count = inquiries.filter((x) => String(x.created_at || "").slice(0, 10) === key).length;
    days.push({ key, label, count });
  }

  const statusCounts = {
    new: inquiries.filter((i) => i.status === "new").length,
    reviewing: inquiries.filter((i) => i.status === "reviewing").length,
    in_progress: inquiries.filter((i) => i.status === "in_progress").length,
    resolved: inquiries.filter((i) => i.status === "resolved").length,
  };

  return {
    totals: {
      projects: projectsRes.count ?? projects.length,
      publishedProjects,
      services: servicesRes.count ?? services.length,
      visibleServices,
      inquiries: inquiriesRes.count ?? inquiries.length,
      newInquiries,
      unread,
    },
    days,
    statusCounts,
    recentInquiries: recentInquiriesRes.data || [],
    recentProjects: recentProjectsRes.data || [],
  };
}

function formatDate(value) {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString("en-US", { month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" });
}

function Badge({ status, isRead }) {
  const label = !isRead ? "Unread" : (status || "new").replace("_", " ");
  const cls = !isRead ? "admin-badge-blue" : `admin-badge-${status || "new"}`;
  return <span className={`admin-badge ${cls}`}><span className="admin-dot" />{label}</span>;
}

export default async function AdminOverviewPage() {
  let stats;
  let error = "";
  try {
    stats = await getStats();
  } catch (e) {
    error = e?.message || "Failed to load dashboard data.";
  }

  if (error) {
    return (
      <div>
        <div className="admin-page-header">
          <div>
            <p className="admin-eyebrow">Overview</p>
            <h1>Dashboard</h1>
            <p>Welcome back, Yosef. Here’s what’s happening with your portfolio.</p>
          </div>
        </div>
        <div className="admin-alert admin-alert-error">{error}</div>
        <div className="admin-alert admin-alert-info">
          If this is a new setup, run the Supabase migration in <code>supabase/migrations/001_admin_dashboard.sql</code>, add your environment variables, and make sure your user exists in <code>admin_users</code>.
        </div>
      </div>
    );
  }

  const max = Math.max(1, ...stats.days.map((d) => d.count));

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <p className="admin-eyebrow">Overview</p>
          <h1>Dashboard</h1>
          <p>Welcome back, Yosef. Manage your portfolio, track inquiries, and keep your website up to date.</p>
        </div>
        <div className="admin-actions-row">
          <Link className="admin-btn admin-btn-ghost" href="/admin/inquiries">View inquiries</Link>
          <Link className="admin-btn admin-btn-primary" href="/admin/projects">Manage projects</Link>
        </div>
      </div>

      <div className="admin-stats">
        <div className="admin-stat-card">
          <p className="admin-stat-label">Total Projects</p>
          <p className="admin-stat-value">{stats.totals.projects}</p>
          <p className="admin-stat-meta good">{stats.totals.publishedProjects} published</p>
        </div>
        <div className="admin-stat-card">
          <p className="admin-stat-label">Total Services</p>
          <p className="admin-stat-value">{stats.totals.services}</p>
          <p className="admin-stat-meta good">{stats.totals.visibleServices} visible</p>
        </div>
        <div className="admin-stat-card">
          <p className="admin-stat-label">Client Inquiries</p>
          <p className="admin-stat-value">{stats.totals.inquiries}</p>
          <p className="admin-stat-meta">{stats.totals.newInquiries} new</p>
        </div>
        <div className="admin-stat-card">
          <p className="admin-stat-label">Unread Messages</p>
          <p className="admin-stat-value">{stats.totals.unread}</p>
          <p className={`admin-stat-meta ${stats.totals.unread > 0 ? "warn" : "good"}`}>{stats.totals.unread > 0 ? "Needs attention" : "All caught up"}</p>
        </div>
      </div>

      <div className="admin-grid-2">
        <div className="admin-card">
          <div className="admin-card-header">
            <div>
              <h3>Inquiry activity</h3>
              <p>New client inquiries received in the last 7 days.</p>
            </div>
          </div>
          <div className="admin-chart" aria-label="Inquiry activity chart">
            {stats.days.map((day) => (
              <div className="admin-chart-col" key={day.key}>
                <div className="admin-chart-value">{day.count}</div>
                <div className="admin-chart-bar-wrap">
                  <div className="admin-chart-bar" style={{ height: `${Math.max(6, (day.count / max) * 100)}%` }} />
                </div>
                <div className="admin-chart-label">{day.label}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="admin-card">
          <div className="admin-card-header">
            <div>
              <h3>Inquiry status</h3>
              <p>Current pipeline at a glance.</p>
            </div>
          </div>
          <div className="admin-list">
            {[
              ["New", stats.statusCounts.new, "admin-badge-new"],
              ["Reviewing", stats.statusCounts.reviewing, "admin-badge-reviewing"],
              ["In progress", stats.statusCounts.in_progress, "admin-badge-in_progress"],
              ["Resolved", stats.statusCounts.resolved, "admin-badge-resolved"],
            ].map(([label, count, cls]) => (
              <div className="admin-list-item" key={label}>
                <div>
                  <p className="admin-list-title">{label}</p>
                  <p className="admin-list-sub">Inquiry status</p>
                </div>
                <span className={`admin-badge ${cls}`}>{count}</span>
              </div>
            ))}
          </div>
          <div className="admin-divider" style={{ marginTop: "1rem" }} />
          <p className="admin-muted" style={{ fontSize: ".82rem", marginTop: ".9rem" }}>
            Website performance analytics: connect Vercel Analytics or another provider to display live traffic metrics here. Core portfolio and inquiry stats above are live from your database.
          </p>
        </div>
      </div>

      <div className="admin-grid-2-equal">
        <div className="admin-card">
          <div className="admin-card-header">
            <div>
              <h3>Recent inquiries</h3>
              <p>Latest messages from your contact form.</p>
            </div>
            <Link className="admin-link" href="/admin/inquiries">See all</Link>
          </div>
          {stats.recentInquiries.length ? (
            <div className="admin-list">
              {stats.recentInquiries.map((inq) => (
                <div className="admin-list-item" key={inq.id}>
                  <div>
                    <p className="admin-list-title">{inq.name || "Unknown"} <span className="admin-muted" style={{ fontWeight: 400 }}>· {inq.reference || "—"}</span></p>
                    <p className="admin-list-sub">{(inq.services || []).slice(0, 2).join(", ") || "No service"} · {formatDate(inq.created_at)}</p>
                  </div>
                  <Badge status={inq.status} isRead={inq.is_read} />
                </div>
              ))}
            </div>
          ) : <div className="admin-empty">No inquiries yet. New contact form submissions will appear here.</div>}
        </div>

        <div className="admin-card">
          <div className="admin-card-header">
            <div>
              <h3>Recent project updates</h3>
              <p>Latest changes to your portfolio projects.</p>
            </div>
            <Link className="admin-link" href="/admin/projects">Manage</Link>
          </div>
          {stats.recentProjects.length ? (
            <div className="admin-list">
              {stats.recentProjects.map((p) => (
                <div className="admin-list-item" key={p.id}>
                  <div>
                    <p className="admin-list-title">{p.title}</p>
                    <p className="admin-list-sub">{p.category} · {formatDate(p.updated_at || p.created_at)}</p>
                  </div>
                  <span className={`admin-badge ${p.is_published ? "admin-badge-published" : "admin-badge-draft"}`}>{p.is_published ? "Published" : "Draft"}</span>
                </div>
              ))}
            </div>
          ) : <div className="admin-empty">No projects in the database yet. Add your first project.</div>}
        </div>
      </div>
    </div>
  );
}
