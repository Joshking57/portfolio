"use client";

import { useEffect, useState } from "react";

const EMPTY = {
  title: "", slug: "", category: "web", description: "", title_am: "", description_am: "",
  image_url: "", video_url: "", project_url: "", github_url: "", technologies: "",
  is_concept: false, is_featured: false, is_published: true, sort_order: 0,
};

export default function AdminProjectsPage() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [form, setForm] = useState(EMPTY);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  async function load() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/projects", { cache: "no-store" });
      const body = await res.json();
      if (!res.ok) throw new Error(body.error || "Failed to load projects");
      setProjects(body.projects || []);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  function startEdit(project) {
    setEditingId(project.id);
    setForm({
      ...EMPTY,
      ...project,
      technologies: Array.isArray(project.technologies) ? project.technologies.join(", ") : (project.technologies || ""),
    });
    setNotice("");
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function reset() {
    setEditingId(null);
    setForm(EMPTY);
  }

  async function uploadImage(file) {
    setUploading(true);
    setError("");
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("folder", "projects");
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const body = await res.json();
      if (!res.ok) throw new Error(body.error || "Upload failed");
      setForm((f) => ({ ...f, image_url: body.url }));
      setNotice("Image uploaded.");
    } catch (e) {
      setError(e.message);
    } finally {
      setUploading(false);
    }
  }

  async function save(e) {
    e.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const payload = { ...form, sort_order: Number(form.sort_order) || 0 };
      const url = editingId ? `/api/admin/projects/${editingId}` : "/api/admin/projects";
      const method = editingId ? "PUT" : "POST";
      const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const body = await res.json();
      if (!res.ok) throw new Error(body.error || "Save failed");
      setNotice(editingId ? "Project updated." : "Project created.");
      reset();
      await load();
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  }

  async function remove(project) {
    if (!confirm(`Delete "${project.title}"? This cannot be undone.`)) return;
    setError(""); setNotice("");
    const res = await fetch(`/api/admin/projects/${project.id}`, { method: "DELETE" });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) { setError(body.error || "Delete failed"); return; }
    setNotice("Project deleted.");
    if (editingId === project.id) reset();
    load();
  }

  async function togglePublish(project) {
    const res = await fetch(`/api/admin/projects/${project.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...project, is_published: !project.is_published }),
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) { setError(body.error || "Update failed"); return; }
    load();
  }

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <p className="admin-eyebrow">Management</p>
          <h1>Projects</h1>
          <p>Add, edit, publish, and remove portfolio projects. Changes appear on the public site.</p>
        </div>
        <button className="admin-btn admin-btn-primary" onClick={() => { reset(); setNotice(""); setError(""); }}>+ New project</button>
      </div>

      {error && <div className="admin-alert admin-alert-error">{error}</div>}
      {notice && <div className="admin-alert admin-alert-success">{notice}</div>}

      <div className="admin-card" style={{ marginBottom: "1rem" }}>
        <div className="admin-card-header">
          <div>
            <h3>{editingId ? "Edit project" : "Add new project"}</h3>
            <p>Fill in the details below. Image uploads are stored in Supabase Storage.</p>
          </div>
        </div>
        <form className="admin-form" onSubmit={save}>
          <div className="admin-form-grid">
            <div className="admin-field">
              <label>Title *</label>
              <input className="admin-input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
            </div>
            <div className="admin-field">
              <label>Slug</label>
              <input className="admin-input" value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} placeholder="auto-from-title" />
            </div>
            <div className="admin-field">
              <label>Category</label>
              <select className="admin-select" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                <option value="video">Video</option>
                <option value="design">Design</option>
                <option value="app">App</option>
                <option value="web">Website</option>
                <option value="social">Social media</option>
              </select>
            </div>
            <div className="admin-field">
              <label>Sort order</label>
              <input className="admin-input" type="number" value={form.sort_order} onChange={(e) => setForm({ ...form, sort_order: e.target.value })} />
            </div>
            <div className="admin-field full">
              <label>Description</label>
              <textarea className="admin-textarea" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </div>
            <div className="admin-field">
              <label>Project image</label>
              <input className="admin-input" type="file" accept="image/*" onChange={(e) => e.target.files?.[0] && uploadImage(e.target.files[0])} />
              <p className="hint">{uploading ? "Uploading..." : "Or paste an image URL below."}</p>
            </div>
            <div className="admin-field">
              <label>Image URL</label>
              <input className="admin-input" value={form.image_url || ""} onChange={(e) => setForm({ ...form, image_url: e.target.value })} placeholder="https://..." />
            </div>
            <div className="admin-field">
              <label>Video URL (YouTube/Vimeo)</label>
              <input className="admin-input" value={form.video_url || ""} onChange={(e) => setForm({ ...form, video_url: e.target.value })} placeholder="https://youtu.be/..." />
            </div>
            <div className="admin-field">
              <label>Live demo / project URL</label>
              <input className="admin-input" value={form.project_url || ""} onChange={(e) => setForm({ ...form, project_url: e.target.value })} placeholder="https://..." />
            </div>
            <div className="admin-field">
              <label>GitHub URL</label>
              <input className="admin-input" value={form.github_url || ""} onChange={(e) => setForm({ ...form, github_url: e.target.value })} placeholder="https://github.com/..." />
            </div>
            <div className="admin-field">
              <label>Technologies (comma separated)</label>
              <input className="admin-input" value={form.technologies} onChange={(e) => setForm({ ...form, technologies: e.target.value })} placeholder="Next.js, Supabase, Flutter" />
            </div>
            <div className="admin-field">
              <label>Title (Amharic, optional)</label>
              <input className="admin-input" value={form.title_am || ""} onChange={(e) => setForm({ ...form, title_am: e.target.value })} />
            </div>
            <div className="admin-field">
              <label>Description (Amharic, optional)</label>
              <input className="admin-input" value={form.description_am || ""} onChange={(e) => setForm({ ...form, description_am: e.target.value })} />
            </div>
          </div>
          <div className="admin-actions-row">
            <label className="admin-check"><input type="checkbox" checked={!!form.is_published} onChange={(e) => setForm({ ...form, is_published: e.target.checked })} /> Published</label>
            <label className="admin-check"><input type="checkbox" checked={!!form.is_concept} onChange={(e) => setForm({ ...form, is_concept: e.target.checked })} /> Concept project</label>
            <label className="admin-check"><input type="checkbox" checked={!!form.is_featured} onChange={(e) => setForm({ ...form, is_featured: e.target.checked })} /> Featured</label>
          </div>
          <div className="admin-form-actions">
            <button className="admin-btn admin-btn-primary" type="submit" disabled={saving || uploading}>{saving ? "Saving..." : editingId ? "Update project" : "Create project"}</button>
            {editingId && <button type="button" className="admin-btn admin-btn-ghost" onClick={reset}>Cancel</button>}
          </div>
        </form>
      </div>

      <div className="admin-card">
        <div className="admin-card-header">
          <div>
            <h3>All projects</h3>
            <p>{projects.length} total</p>
          </div>
        </div>
        {loading ? <p className="admin-muted">Loading projects...</p> : projects.length === 0 ? (
          <div className="admin-empty">No projects found in the database yet. Create one above, or run the seed migration to import existing projects.</div>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Category</th>
                  <th>Status</th>
                  <th>Order</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {projects.map((p) => (
                  <tr key={p.id}>
                    <td>
                      <div style={{ fontWeight: 600 }}>{p.title}</div>
                      <div className="admin-muted" style={{ fontSize: ".78rem" }}>/{p.slug}</div>
                    </td>
                    <td className="muted">{p.category}</td>
                    <td>
                      <span className={`admin-badge ${p.is_published ? "admin-badge-published" : "admin-badge-draft"}`}>
                        {p.is_published ? "Published" : "Draft"}
                      </span>
                    </td>
                    <td className="muted">{p.sort_order ?? 0}</td>
                    <td>
                      <div className="admin-actions-row">
                        <button className="admin-btn admin-btn-sm admin-btn-ghost" onClick={() => startEdit(p)}>Edit</button>
                        <button className="admin-btn admin-btn-sm admin-btn-ghost" onClick={() => togglePublish(p)}>{p.is_published ? "Unpublish" : "Publish"}</button>
                        <button className="admin-btn admin-btn-sm admin-btn-danger" onClick={() => remove(p)}>Delete</button>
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
