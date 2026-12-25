"use client";

import { useEffect, useState } from "react";

const EMPTY = { name: "", slug: "", description: "", price_label: "Custom quote", image_url: "", is_visible: true, sort_order: 0 };

export default function AdminServicesPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [form, setForm] = useState(EMPTY);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  async function load() {
    setLoading(true); setError("");
    try {
      const res = await fetch("/api/admin/services", { cache: "no-store" });
      const body = await res.json();
      if (!res.ok) throw new Error(body.error || "Failed to load services");
      setItems(body.services || []);
    } catch (e) { setError(e.message); } finally { setLoading(false); }
  }
  useEffect(() => { load(); }, []);

  function startEdit(item) { setEditingId(item.id); setForm({ ...EMPTY, ...item }); setNotice(""); setError(""); window.scrollTo({ top: 0, behavior: "smooth" }); }
  function reset() { setEditingId(null); setForm(EMPTY); }

  async function uploadImage(file) {
    setUploading(true); setError("");
    try {
      const fd = new FormData(); fd.append("file", file); fd.append("folder", "services");
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const body = await res.json();
      if (!res.ok) throw new Error(body.error || "Upload failed");
      setForm((f) => ({ ...f, image_url: body.url })); setNotice("Image uploaded.");
    } catch (e) { setError(e.message); } finally { setUploading(false); }
  }

  async function save(e) {
    e.preventDefault(); setSaving(true); setError(""); setNotice("");
    try {
      const payload = { ...form, sort_order: Number(form.sort_order) || 0 };
      const url = editingId ? `/api/admin/services/${editingId}` : "/api/admin/services";
      const method = editingId ? "PUT" : "POST";
      const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const body = await res.json();
      if (!res.ok) throw new Error(body.error || "Save failed");
      setNotice(editingId ? "Service updated." : "Service created."); reset(); await load();
    } catch (e) { setError(e.message); } finally { setSaving(false); }
  }

  async function remove(item) {
    if (!confirm(`Delete "${item.name}"?`)) return;
    const res = await fetch(`/api/admin/services/${item.id}`, { method: "DELETE" });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) { setError(body.error || "Delete failed"); return; }
    setNotice("Service deleted."); if (editingId === item.id) reset(); load();
  }

  async function toggleVisibility(item) {
    const res = await fetch(`/api/admin/services/${item.id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...item, is_visible: !item.is_visible }) });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) { setError(body.error || "Update failed"); return; }
    load();
  }

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <p className="admin-eyebrow">Management</p>
          <h1>Services</h1>
          <p>Manage the services shown on your portfolio. Update descriptions, prices, images, and visibility.</p>
        </div>
        <button className="admin-btn admin-btn-primary" onClick={() => { reset(); setNotice(""); setError(""); }}>+ New service</button>
      </div>

      {error && <div className="admin-alert admin-alert-error">{error}</div>}
      {notice && <div className="admin-alert admin-alert-success">{notice}</div>}

      <div className="admin-card" style={{ marginBottom: "1rem" }}>
        <div className="admin-card-header">
          <div>
            <h3>{editingId ? "Edit service" : "Add service"}</h3>
            <p>Services appear in the public "Services" section when visible.</p>
          </div>
        </div>
        <form className="admin-form" onSubmit={save}>
          <div className="admin-form-grid">
            <div className="admin-field">
              <label>Name *</label>
              <input className="admin-input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            </div>
            <div className="admin-field">
              <label>Slug</label>
              <input className="admin-input" value={form.slug || ""} onChange={(e) => setForm({ ...form, slug: e.target.value })} placeholder="auto-from-name" />
            </div>
            <div className="admin-field full">
              <label>Description</label>
              <textarea className="admin-textarea" value={form.description || ""} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </div>
            <div className="admin-field">
              <label>Price / label</label>
              <input className="admin-input" value={form.price_label || ""} onChange={(e) => setForm({ ...form, price_label: e.target.value })} placeholder="Custom quote" />
            </div>
            <div className="admin-field">
              <label>Sort order</label>
              <input className="admin-input" type="number" value={form.sort_order} onChange={(e) => setForm({ ...form, sort_order: e.target.value })} />
            </div>
            <div className="admin-field">
              <label>Service image</label>
              <input className="admin-input" type="file" accept="image/*" onChange={(e) => e.target.files?.[0] && uploadImage(e.target.files[0])} />
              <p className="hint">{uploading ? "Uploading..." : "Or paste an image URL below."}</p>
            </div>
            <div className="admin-field">
              <label>Image URL</label>
              <input className="admin-input" value={form.image_url || ""} onChange={(e) => setForm({ ...form, image_url: e.target.value })} placeholder="https://..." />
            </div>
          </div>
          <label className="admin-check"><input type="checkbox" checked={!!form.is_visible} onChange={(e) => setForm({ ...form, is_visible: e.target.checked })} /> Visible on website</label>
          <div className="admin-form-actions">
            <button className="admin-btn admin-btn-primary" type="submit" disabled={saving || uploading}>{saving ? "Saving..." : editingId ? "Update service" : "Create service"}</button>
            {editingId && <button type="button" className="admin-btn admin-btn-ghost" onClick={reset}>Cancel</button>}
          </div>
        </form>
      </div>

      <div className="admin-card">
        <div className="admin-card-header">
          <div>
            <h3>All services</h3>
            <p>{items.length} total</p>
          </div>
        </div>
        {loading ? <p className="admin-muted">Loading services...</p> : items.length === 0 ? (
          <div className="admin-empty">No services in the database yet. Add the default services or create your own.</div>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead><tr><th>Name</th><th>Price</th><th>Status</th><th>Order</th><th>Actions</th></tr></thead>
              <tbody>
                {items.map((s) => (
                  <tr key={s.id}>
                    <td>
                      <div style={{ fontWeight: 600 }}>{s.name}</div>
                      <div className="admin-muted" style={{ fontSize: ".78rem" }}>{s.description ? String(s.description).slice(0, 70) : "—"}</div>
                    </td>
                    <td className="muted">{s.price_label || "—"}</td>
                    <td><span className={`admin-badge ${s.is_visible ? "admin-badge-published" : "admin-badge-draft"}`}>{s.is_visible ? "Visible" : "Hidden"}</span></td>
                    <td className="muted">{s.sort_order ?? 0}</td>
                    <td>
                      <div className="admin-actions-row">
                        <button className="admin-btn admin-btn-sm admin-btn-ghost" onClick={() => startEdit(s)}>Edit</button>
                        <button className="admin-btn admin-btn-sm admin-btn-ghost" onClick={() => toggleVisibility(s)}>{s.is_visible ? "Hide" : "Show"}</button>
                        <button className="admin-btn admin-btn-sm admin-btn-danger" onClick={() => remove(s)}>Delete</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
