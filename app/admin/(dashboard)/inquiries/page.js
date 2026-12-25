"use client";

import { useEffect, useMemo, useState } from "react";

const STATUS_OPTIONS = ["all", "new", "reviewing", "in_progress", "resolved", "archived"];

function fmt(value) {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  return d.toLocaleString("en-US", { month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" });
}

export default function AdminInquiriesPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("all");
  const [readFilter, setReadFilter] = useState("all");
  const [selected, setSelected] = useState(null);
  const [saving, setSaving] = useState(false);

  async function load(selectId = null) {
    setLoading(true); setError("");
    try {
      const params = new URLSearchParams();
      if (status !== "all") params.set("status", status);
      if (readFilter !== "all") params.set("read", readFilter);
      if (q.trim()) params.set("q", q.trim());
      const res = await fetch(`/api/admin/inquiries?${params.toString()}`, { cache: "no-store" });
      const body = await res.json();
      if (!res.ok) throw new Error(body.error || "Failed to load inquiries");
      const list = body.inquiries || [];
      setItems(list);
      if (selectId) {
        const found = list.find((x) => x.id === selectId);
        if (found) setSelected(found);
      }
    } catch (e) { setError(e.message); } finally { setLoading(false); }
  }

  useEffect(() => { load(); }, [status, readFilter]); // eslint-disable-line

  async function openInquiry(item) {
    setSelected(item);
    if (!item.is_read) {
      await fetch(`/api/admin/inquiries/${item.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ is_read: true }) });
      setItems((prev) => prev.map((x) => x.id === item.id ? { ...x, is_read: true } : x));
      setSelected((prev) => prev && prev.id === item.id ? { ...prev, is_read: true } : prev);
    }
  }

  async function updateSelected(patch) {
    if (!selected) return;
    setSaving(true); setError(""); setNotice("");
    try {
      const res = await fetch(`/api/admin/inquiries/${selected.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(patch) });
      const body = await res.json();
      if (!res.ok) throw new Error(body.error || "Update failed");
      setSelected(body.inquiry);
      setItems((prev) => prev.map((x) => x.id === body.inquiry.id ? body.inquiry : x));
      setNotice("Inquiry updated.");
    } catch (e) { setError(e.message); } finally { setSaving(false); }
  }

  async function remove(item) {
    if (!confirm(`Delete inquiry from "${item.name}" (${item.reference || "no ref"})?`)) return;
    setError(""); setNotice("");
    const res = await fetch(`/api/admin/inquiries/${item.id}`, { method: "DELETE" });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) { setError(body.error || "Delete failed"); return; }
    setNotice("Inquiry deleted.");
    if (selected?.id === item.id) setSelected(null);
    setItems((prev) => prev.filter((x) => x.id !== item.id));
  }

  const filtered = useMemo(() => items, [items]);

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <p className="admin-eyebrow">Management</p>
          <h1>Client Inquiries</h1>
          <p>View messages from your contact form, track status, and follow up with clients.</p>
        </div>
      </div>

      {error && <div className="admin-alert admin-alert-error">{error}</div>}
      {notice && <div className="admin-alert admin-alert-success">{notice}</div>}

      <div className="admin-card" style={{ marginBottom: "1rem" }}>
        <div className="admin-toolbar">
          <input className="admin-input admin-toolbar-grow" placeholder="Search name, email, reference..." value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === "Enter" && load()} />
          <select className="admin-select" value={status} onChange={(e) => setStatus(e.target.value)}>
            {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s === "all" ? "All statuses" : s.replace("_", " ")}</option>)}
          </select>
          <select className="admin-select" value={readFilter} onChange={(e) => setReadFilter(e.target.value)}>
            <option value="all">All messages</option>
            <option value="unread">Unread</option>
            <option value="read">Read</option>
          </select>
          <button className="admin-btn admin-btn-ghost" onClick={() => load()}>Search</button>
        </div>

        <div className="admin-grid-2-equal" style={{ marginBottom: 0 }}>
          <div>
            <div className="admin-card-header">
              <div>
                <h3>Inbox</h3>
                <p>{filtered.length} inquiry{filtered.length === 1 ? "" : "ies"}</p>
              </div>
            </div>
            {loading ? <p className="admin-muted">Loading inquiries...</p> : filtered.length === 0 ? (
              <div className="admin-empty">No inquiries found.</div>
            ) : (
              <div className="admin-list" style={{ maxHeight: 620, overflow: "auto", paddingRight: 4 }}>
                {filtered.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => openInquiry(item)}
                    className="admin-list-item"
                    style={{ width: "100%", textAlign: "left", background: selected?.id === item.id ? "rgba(77,163,255,0.08)" : "transparent", border: "none", borderBottom: "1px solid var(--a-line)", padding: ".9rem .5rem", cursor: "pointer", borderRadius: 10 }}
                  >
                    <div style={{ minWidth: 0 }}>
                      <p className="admin-list-title" style={{ display: "flex", gap: 8, alignItems: "center" }}>
                        {!item.is_read && <span style={{ width: 8, height: 8, borderRadius: 999, background: "#55a8ff", flex: "0 0 auto" }} />}
                        <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{item.name || "Unknown"}</span>
                      </p>
                      <p className="admin-list-sub" style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {(item.services || []).slice(0, 2).join(", ") || "Inquiry"} · {fmt(item.created_at)}
                      </p>
                    </div>
                    <span className={`admin-badge admin-badge-${item.status || "new"}`}>{(item.status || "new").replace("_", " ")}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div style={{ minWidth: 0 }}>
            <div className="admin-card-header">
              <div>
                <h3>Inquiry details</h3>
                <p>{selected ? selected.reference || "Selected inquiry" : "Select an inquiry to view details."}</p>
              </div>
            </div>
            {!selected ? (
              <div className="admin-empty">Select a message from the inbox.</div>
            ) : (
              <div className="admin-section-stack">
                <div className="admin-actions-row">
                  <select className="admin-select" value={selected.status || "new"} onChange={(e) => updateSelected({ status: e.target.value })} disabled={saving}>
                    {STATUS_OPTIONS.filter((s) => s !== "all").map((s) => <option key={s} value={s}>{s.replace("_", " ")}</option>)}
                  </select>
                  <button className="admin-btn admin-btn-sm admin-btn-ghost" onClick={() => updateSelected({ is_read: !selected.is_read })} disabled={saving}>
                    {selected.is_read ? "Mark unread" : "Mark read"}
                  </button>
                  <button className="admin-btn admin-btn-sm admin-btn-danger" onClick={() => remove(selected)}>Delete</button>
                </div>

                <dl className="admin-kv">
                  <dt>Name</dt><dd>{selected.name || "—"}</dd>
                  <dt>Email</dt><dd>{selected.email ? <a className="admin-link" href={`mailto:${selected.email}`}>{selected.email}</a> : "—"}</dd>
                  <dt>Phone</dt><dd>{selected.phone || "—"}</dd>
                  <dt>Telegram</dt><dd>{selected.telegram || "—"}</dd>
                  <dt>Instagram</dt><dd>{selected.instagram || "—"}</dd>
                  <dt>Country</dt><dd>{selected.country || "—"}</dd>
                  <dt>Submitted</dt><dd>{fmt(selected.created_at)}</dd>
                  <dt>Reference</dt><dd>{selected.reference || "—"}</dd>
                  <dt>Status</dt><dd>{(selected.status || "new").replace("_", " ")}</dd>
                </dl>

                <div>
                  <p className="admin-label" style={{ marginBottom: 8 }}>Services</p>
                  <div className="admin-pill-list">
                    {(selected.services || []).length ? selected.services.map((s, i) => <span className="admin-pill" key={i}>{s}</span>) : <span className="admin-muted">—</span>}
                  </div>
                </div>

                <div>
                  <p className="admin-label" style={{ marginBottom: 8 }}>Project details</p>
                  <dl className="admin-kv">
                    <dt>Description</dt><dd>{selected.description || "—"}</dd>
                    <dt>Goal</dt><dd>{selected.goal || "—"}</dd>
                    <dt>Budget</dt><dd>{selected.budget || "—"}</dd>
                    <dt>Reference link</dt><dd>{selected.reference_link ? <a className="admin-link" href={selected.reference_link} target="_blank" rel="noreferrer">{selected.reference_link}</a> : "—"}</dd>
                    <dt>Preferred start</dt><dd>{selected.preferred_start || "—"}</dd>
                    <dt>Deadline</dt><dd>{selected.deadline || "—"}</dd>
                  </dl>
                </div>

                {selected.details && Object.keys(selected.details).length > 0 && (
                  <div>
                    <p className="admin-label" style={{ marginBottom: 8 }}>Service-specific answers</p>
                    <pre style={{ margin: 0, whiteSpace: "pre-wrap", wordBreak: "break-word", fontSize: ".8rem", color: "#c9d8ea", background: "rgba(0,0,0,0.2)", padding: "1rem", borderRadius: 12, border: "1px solid var(--a-line)" }}>
                      {JSON.stringify(selected.details, null, 2)}
                    </pre>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
