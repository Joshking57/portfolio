"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { createClient } from "../../lib/supabase/browser";

const NAV = [
  { href: "/admin", label: "Overview", icon: "grid" },
  { href: "/admin/projects", label: "Projects", icon: "folder" },
  { href: "/admin/services", label: "Services", icon: "briefcase" },
  { href: "/admin/inquiries", label: "Inquiries", icon: "mail" },
  { href: "/admin/content", label: "Content", icon: "edit" },
];

function Icon({ name }) {
  const common = { width: 18, height: 18, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true };
  switch (name) {
    case "grid": return <svg {...common}><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>;
    case "folder": return <svg {...common}><path d="M3 7.5A2.5 2.5 0 0 1 5.5 5H10l2 2h6.5A2.5 2.5 0 0 1 21 9.5v7a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 16.5z"/></svg>;
    case "briefcase": return <svg {...common}><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5h8v2M3 12h18"/></svg>;
    case "mail": return <svg {...common}><path d="M4 6h16v12H4z"/><path d="m22 7-8.97 6.73a1.7 1.7 0 0 1-2.06 0L2 7"/></svg>;
    case "edit": return <svg {...common}><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 1 1 3 3L7 19l-4 1 1-4Z"/></svg>;
    case "logout": return <svg {...common}><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5"/><path d="M21 12H9"/></svg>;
    case "menu": return <svg {...common}><path d="M4 7h16M4 12h16M4 17h16"/></svg>;
    case "x": return <svg {...common}><path d="M6 6l12 12M18 6 6 18"/></svg>;
    case "external": return <svg {...common}><path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M21 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5"/></svg>;
    default: return null;
  }
}

export default function AdminShell({ user, admin, children }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  async function logout() {
    setBusy(true);
    try {
      const supabase = createClient();
      await supabase.auth.signOut();
      router.push("/admin/login");
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  const nav = (
    <nav className="admin-nav" aria-label="Admin navigation">
      {NAV.map((item) => {
        const active = item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`admin-nav-item${active ? " is-active" : ""}`}
            onClick={() => setOpen(false)}
          >
            <Icon name={item.icon} />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="admin-shell">
      <aside className={`admin-sidebar${open ? " is-open" : ""}`}>
        <div className="admin-sidebar-top">
          <Link href="/admin" className="admin-brand">
            <span className="admin-brand-mark">YK</span>
            <span className="admin-brand-text">
              <strong>Yosef Kebede</strong>
              <small>Admin Dashboard</small>
            </span>
          </Link>
          <button type="button" className="admin-icon-btn admin-mobile-close" onClick={() => setOpen(false)} aria-label="Close menu">
            <Icon name="x" />
          </button>
        </div>

        <div className="admin-sidebar-section">
          <p className="admin-sidebar-label">Management</p>
          {nav}
        </div>

        <div className="admin-sidebar-bottom">
          <a className="admin-nav-item" href="/" target="_blank" rel="noopener noreferrer">
            <Icon name="external" />
            <span>View website</span>
          </a>
          <button type="button" className="admin-nav-item admin-logout" onClick={logout} disabled={busy}>
            <Icon name="logout" />
            <span>{busy ? "Signing out..." : "Sign out"}</span>
          </button>
          <div className="admin-user-card">
            <div className="admin-user-avatar">{(admin?.email || user?.email || "A").slice(0, 1).toUpperCase()}</div>
            <div className="admin-user-meta">
              <strong>{admin?.email || user?.email}</strong>
              <small>Administrator</small>
            </div>
          </div>
        </div>
      </aside>

      {open && <button type="button" className="admin-overlay" aria-label="Close menu" onClick={() => setOpen(false)} />}

      <div className="admin-main-wrap">
        <header className="admin-topbar">
          <button type="button" className="admin-icon-btn admin-mobile-menu" onClick={() => setOpen(true)} aria-label="Open menu">
            <Icon name="menu" />
          </button>
          <div className="admin-topbar-title">
            <p className="admin-eyebrow">Yosef Kebede Portfolio</p>
            <h2>Control Center</h2>
          </div>
          <div className="admin-topbar-actions">
            <a className="admin-btn admin-btn-ghost" href="/" target="_blank" rel="noopener noreferrer">Open site</a>
          </div>
        </header>
        <main className="admin-main">{children}</main>
      </div>
    </div>
  );
}
