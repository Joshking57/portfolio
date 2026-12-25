"use client";

import { useEffect, useState } from "react";

const TABS = [
  { id: "hero", label: "Hero" },
  { id: "about", label: "About" },
  { id: "skills", label: "Skills" },
  { id: "experience", label: "Experience" },
  { id: "testimonials", label: "Testimonials" },
  { id: "contact", label: "Contact & Social" },
  { id: "resume", label: "Resume/CV" },
];

function Input({ label, value, onChange, type = "text", placeholder = "", textarea = false }) {
  const C = textarea ? "textarea" : "input";
  return (
    <div className="admin-field">
      <label>{label}</label>
      <C className={textarea ? "admin-textarea" : "admin-input"} type={textarea ? undefined : type} value={value || ""} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}

export default function AdminContentPage() {
  const [tab, setTab] = useState("hero");
  const [content, setContent] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  // Collections
  const [skills, setSkills] = useState([]);
  const [experience, setExperience] = useState([]);
  const [testimonials, setTestimonials] = useState([]);

  async function loadAll() {
    setLoading(true); setError("");
    try {
      const [cRes, sRes, eRes, tRes] = await Promise.all([
        fetch("/api/admin/content", { cache: "no-store" }),
        fetch("/api/admin/collection/skills", { cache: "no-store" }),
        fetch("/api/admin/collection/experience", { cache: "no-store" }),
        fetch("/api/admin/collection/testimonials", { cache: "no-store" }),
      ]);
      const [cBody, sBody, eBody, tBody] = await Promise.all([cRes.json(), sRes.json(), eRes.json(), tRes.json()]);
      if (!cRes.ok) throw new Error(cBody.error || "Failed to load content");
      setContent(cBody.content || {});
      setSkills(sBody.items || []);
      setExperience(eBody.items || []);
      setTestimonials(tBody.items || []);
    } catch (e) { setError(e.message); } finally { setLoading(false); }
  }

  useEffect(() => { loadAll(); }, []);

  async function saveSection(key, value) {
    setSaving(true); setError(""); setNotice("");
    try {
      const res = await fetch("/api/admin/content", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ key, value }) });
      const body = await res.json();
      if (!res.ok) throw new Error(body.error || "Save failed");
      setContent((prev) => ({ ...prev, [key]: body.item.value }));
      setNotice(`${key.charAt(0).toUpperCase() + key.slice(1)} saved.`);
    } catch (e) { setError(e.message); } finally { setSaving(false); }
  }

  function setSection(key, patch) {
    setContent((prev) => ({ ...prev, [key]: { ...(prev[key] || {}), ...patch } }));
  }

  // Generic collection helpers
  async function saveCollectionItem(name, item, setList) {
    setSaving(true); setError(""); setNotice("");
    try {
      const isNew = !item.id;
      const url = isNew ? `/api/admin/collection/${name}` : `/api/admin/collection/${name}/${item.id}`;
      const method = isNew ? "POST" : "PUT";
      const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(item) });
      const body = await res.json();
      if (!res.ok) throw new Error(body.error || "Save failed");
      setList((prev) => {
        const exists = prev.find((x) => x.id === body.item.id);
        return exists ? prev.map((x) => x.id === body.item.id ? body.item : x) : [body.item, ...prev];
      });
      setNotice("Saved.");
    } catch (e) { setError(e.message); } finally { setSaving(false); }
  }

  async function deleteCollectionItem(name, id, setList) {
    if (!confirm("Delete this item?")) return;
    setError(""); setNotice("");
    const res = await fetch(`/api/admin/collection/${name}/${id}`, { method: "DELETE" });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) { setError(body.error || "Delete failed"); return; }
    setList((prev) => prev.filter((x) => x.id !== id));
    setNotice("Deleted.");
  }

  const hero = content.hero || {};
  const about = content.about || {};
  const contact = content.contact || {};
  const socials = content.socials || {};
  const resume = content.resume || {};

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <p className="admin-eyebrow">Management</p>
          <h1>Website Content</h1>
          <p>Edit your public website content. Changes are saved to the database and appear on the live site.</p>
        </div>
      </div>

      {error && <div className="admin-alert admin-alert-error">{error}</div>}
      {notice && <div className="admin-alert admin-alert-success">{notice}</div>}

      <div className="admin-toolbar" style={{ marginBottom: "1rem" }}>
        {TABS.map((t) => (
          <button key={t.id} className={`admin-btn admin-btn-sm ${tab === t.id ? "admin-btn-primary" : "admin-btn-ghost"}`} onClick={() => setTab(t.id)}>{t.label}</button>
        ))}
      </div>

      {loading ? <div className="admin-card"><p className="admin-muted">Loading content...</p></div> : (
        <>
          {tab === "hero" && (
            <div className="admin-card">
              <div className="admin-card-header"><div><h3>Hero section</h3><p>The main headline and intro on your homepage.</p></div></div>
              <div className="admin-form-grid">
                <Input label="Eyebrow" value={hero.eyebrow} onChange={(v) => setSection("hero", { eyebrow: v })} />
                <Input label="Eyebrow (Amharic)" value={hero.eyebrowAm} onChange={(v) => setSection("hero", { eyebrowAm: v })} />
                <div className="admin-field full"><label>Headline</label><textarea className="admin-textarea" value={hero.headline || ""} onChange={(e) => setSection("hero", { headline: e.target.value })} /></div>
                <div className="admin-field full"><label>Headline (Amharic)</label><textarea className="admin-textarea" value={hero.headlineAm || ""} onChange={(e) => setSection("hero", { headlineAm: e.target.value })} /></div>
                <div className="admin-field full"><label>Intro</label><textarea className="admin-textarea" value={hero.intro || ""} onChange={(e) => setSection("hero", { intro: e.target.value })} /></div>
                <div className="admin-field full"><label>Intro (Amharic)</label><textarea className="admin-textarea" value={hero.introAm || ""} onChange={(e) => setSection("hero", { introAm: e.target.value })} /></div>
                <Input label="Primary CTA label" value={hero.primaryCtaLabel} onChange={(v) => setSection("hero", { primaryCtaLabel: v })} />
                <Input label="Secondary CTA label" value={hero.secondaryCtaLabel} onChange={(v) => setSection("hero", { secondaryCtaLabel: v })} />
                <Input label="Panel label" value={hero.panelLabel} onChange={(v) => setSection("hero", { panelLabel: v })} />
                <Input label="Panel footer title" value={hero.panelFooterTitle} onChange={(v) => setSection("hero", { panelFooterTitle: v })} />
                <Input label="Panel footer subtitle" value={hero.panelFooterSub} onChange={(v) => setSection("hero", { panelFooterSub: v })} />
              </div>
              <div className="admin-form-actions">
                <button className="admin-btn admin-btn-primary" disabled={saving} onClick={() => saveSection("hero", content.hero || {})}>{saving ? "Saving..." : "Save hero section"}</button>
              </div>
            </div>
          )}

          {tab === "about" && (
            <div className="admin-card">
              <div className="admin-card-header"><div><h3>About section</h3><p>Your bio and tools. Use a blank line to separate paragraphs.</p></div></div>
              <div className="admin-form-grid">
                <Input label="Section title" value={about.title} onChange={(v) => setSection("about", { title: v })} />
                <Input label="Section title (Amharic)" value={about.titleAm} onChange={(v) => setSection("about", { titleAm: v })} />
                <div className="admin-field full"><label>Bio</label><textarea className="admin-textarea" style={{ minHeight: 220 }} value={about.bio || ""} onChange={(e) => setSection("about", { bio: e.target.value })} /></div>
                <div className="admin-field full"><label>Bio (Amharic)</label><textarea className="admin-textarea" style={{ minHeight: 220 }} value={about.bioAm || ""} onChange={(e) => setSection("about", { bioAm: e.target.value })} /></div>
                <Input label="Tools / software" value={about.tools} onChange={(v) => setSection("about", { tools: v })} placeholder="Premiere Pro, Photoshop, Figma, Flutter..." />
              </div>
              <div className="admin-form-actions">
                <button className="admin-btn admin-btn-primary" disabled={saving} onClick={() => saveSection("about", content.about || {})}>{saving ? "Saving..." : "Save about section"}</button>
              </div>
            </div>
          )}

          {tab === "contact" && (
            <div className="admin-card">
              <div className="admin-card-header"><div><h3>Contact & social links</h3><p>Contact details and social media profiles shown on your website.</p></div></div>
              <div className="admin-form-grid">
                <Input label="Contact section title" value={contact.title} onChange={(v) => setSection("contact", { title: v })} />
                <Input label="Contact section title (Amharic)" value={contact.titleAm} onChange={(v) => setSection("contact", { titleAm: v })} />
                <div className="admin-field full"><label>Contact text</label><textarea className="admin-textarea" value={contact.text || ""} onChange={(e) => setSection("contact", { text: e.target.value })} /></div>
                <div className="admin-field full"><label>Contact text (Amharic)</label><textarea className="admin-textarea" value={contact.textAm || ""} onChange={(e) => setSection("contact", { textAm: e.target.value })} /></div>
                <Input label="Email" value={contact.email} onChange={(v) => setSection("contact", { email: v })} type="email" />
                <Input label="Telegram URL" value={contact.telegram} onChange={(v) => { setSection("contact", { telegram: v }); setSection("socials", { ...(content.socials||{}), telegram: v }); }} />
                <Input label="Instagram URL" value={contact.instagram} onChange={(v) => { setSection("contact", { instagram: v }); setSection("socials", { ...(content.socials||{}), instagram: v }); }} />
                <Input label="Instagram username" value={contact.instagramUsername} onChange={(v) => setSection("contact", { instagramUsername: v })} />
                <Input label="TikTok URL" value={socials.tiktok} onChange={(v) => setSection("socials", { tiktok: v })} />
                <Input label="Facebook URL" value={socials.facebook} onChange={(v) => setSection("socials", { facebook: v })} />
                <Input label="LinkedIn URL" value={socials.linkedin} onChange={(v) => setSection("socials", { linkedin: v })} />
                <div className="admin-field full">
                  <label>YouTube channels (one per line: Label | URL)</label>
                  <textarea className="admin-textarea" value={(contact.youtube || []).map((y) => `${y.label} | ${y.url}`).join("\n")} onChange={(e) => {
                    const youtube = e.target.value.split("\n").map((line) => line.trim()).filter(Boolean).map((line) => {
                      const [label, url] = line.split("|").map((s) => s.trim());
                      return { label: label || "YouTube", url: url || label || "" };
                    }).filter((y) => y.url);
                    setSection("contact", { youtube });
                    setSection("socials", { youtube });
                  }} placeholder={"YouTube (JO TECH) | https://youtube.com/@jotech1234"} />
                </div>
              </div>
              <div className="admin-form-actions">
                <button className="admin-btn admin-btn-primary" disabled={saving} onClick={async () => { await saveSection("contact", content.contact || {}); await saveSection("socials", content.socials || {}); }}>{saving ? "Saving..." : "Save contact & socials"}</button>
              </div>
            </div>
          )}

          {tab === "resume" && (
            <div className="admin-card">
              <div className="admin-card-header"><div><h3>Resume / CV</h3><p>Add a link to your CV or resume file. You can upload the file to Supabase Storage and paste the URL here.</p></div></div>
              <div className="admin-form-grid">
                <Input label="Label" value={resume.label} onChange={(v) => setSection("resume", { label: v })} placeholder="Resume / CV" />
                <Input label="Resume URL" value={resume.url} onChange={(v) => setSection("resume", { url: v })} placeholder="https://..." />
                <div className="admin-field full"><label>Short summary (optional)</label><textarea className="admin-textarea" value={resume.summary || ""} onChange={(e) => setSection("resume", { summary: e.target.value })} /></div>
              </div>
              <div className="admin-form-actions">
                <button className="admin-btn admin-btn-primary" disabled={saving} onClick={() => saveSection("resume", content.resume || {})}>{saving ? "Saving..." : "Save resume settings"}</button>
              </div>
            </div>
          )}

          {tab === "skills" && (
            <CollectionManager
              title="Skills"
              description="Add your skills and tools. These appear in the Skills section on your website."
              items={skills}
              setItems={setSkills}
              emptyItem={{ name: "", category: "", level: "Advanced", proficiency: 85, sort_order: 0, is_visible: true }}
              fields={[
                { key: "name", label: "Skill name *", placeholder: "Video Editing" },
                { key: "category", label: "Category", placeholder: "Creative" },
                { key: "level", label: "Level label", placeholder: "Advanced" },
                { key: "proficiency", label: "Proficiency (0-100)", type: "number" },
                { key: "sort_order", label: "Sort order", type: "number" },
              ]}
              onSave={(item) => saveCollectionItem("skills", item, setSkills)}
              onDelete={(id) => deleteCollectionItem("skills", id, setSkills)}
              saving={saving}
            />
          )}

          {tab === "experience" && (
            <CollectionManager
              title="Experience"
              description="Add work experience or key roles."
              items={experience}
              setItems={setExperience}
              emptyItem={{ role: "", company: "", period: "", description: "", sort_order: 0, is_visible: true }}
              fields={[
                { key: "role", label: "Role *", placeholder: "Video Editor" },
                { key: "company", label: "Company / client", placeholder: "Freelance" },
                { key: "period", label: "Period", placeholder: "2022 - Present" },
                { key: "sort_order", label: "Sort order", type: "number" },
                { key: "description", label: "Description", textarea: true, full: true },
              ]}
              onSave={(item) => saveCollectionItem("experience", item, setExperience)}
              onDelete={(id) => deleteCollectionItem("experience", id, setExperience)}
              saving={saving}
            />
          )}

          {tab === "testimonials" && (
            <CollectionManager
              title="Testimonials"
              description="Add client testimonials to build trust."
              items={testimonials}
              setItems={setTestimonials}
              emptyItem={{ name: "", role: "", company: "", quote: "", avatar_url: "", sort_order: 0, is_visible: true }}
              fields={[
                { key: "name", label: "Client name *", placeholder: "Client name" },
                { key: "role", label: "Role", placeholder: "Founder" },
                { key: "company", label: "Company", placeholder: "Company name" },
                { key: "avatar_url", label: "Avatar image URL", placeholder: "https://..." },
                { key: "sort_order", label: "Sort order", type: "number" },
                { key: "quote", label: "Quote *", textarea: true, full: true },
              ]}
              onSave={(item) => saveCollectionItem("testimonials", item, setTestimonials)}
              onDelete={(id) => deleteCollectionItem("testimonials", id, setTestimonials)}
              saving={saving}
            />
          )}
        </>
      )}
    </div>
  );
}

function CollectionManager({ title, description, items, setItems, emptyItem, fields, onSave, onDelete, saving }) {
  const [draft, setDraft] = useState(emptyItem);
  const [editingId, setEditingId] = useState(null);

  function edit(item) { setEditingId(item.id); setDraft({ ...emptyItem, ...item }); window.scrollTo({ top: 0, behavior: "smooth" }); }
  function reset() { setEditingId(null); setDraft(emptyItem); }

  return (
    <div className="admin-card">
      <div className="admin-card-header">
        <div><h3>{title}</h3><p>{description}</p></div>
        <button className="admin-btn admin-btn-ghost admin-btn-sm" onClick={reset}>+ New</button>
      </div>
      <div className="admin-form" style={{ marginBottom: "1.25rem" }}>
        <div className="admin-form-grid">
          {fields.map((f) => (
            <div className={`admin-field ${f.full ? "full" : ""}`} key={f.key}>
              <label>{f.label}</label>
              {f.textarea ? (
                <textarea className="admin-textarea" value={draft[f.key] ?? ""} onChange={(e) => setDraft({ ...draft, [f.key]: e.target.value })} placeholder={f.placeholder || ""} />
              ) : (
                <input className="admin-input" type={f.type || "text"} value={draft[f.key] ?? ""} onChange={(e) => setDraft({ ...draft, [f.key]: f.type === "number" ? e.target.value : e.target.value })} placeholder={f.placeholder || ""} />
              )}
            </div>
          ))}
        </div>
        <label className="admin-check"><input type="checkbox" checked={draft.is_visible !== false} onChange={(e) => setDraft({ ...draft, is_visible: e.target.checked })} /> Visible on website</label>
        <div className="admin-form-actions">
          <button className="admin-btn admin-btn-primary" disabled={saving} onClick={async () => { await onSave(draft); if (!editingId) reset(); }}>{saving ? "Saving..." : editingId ? "Update item" : "Add item"}</button>
          {editingId && <button className="admin-btn admin-btn-ghost" onClick={reset}>Cancel</button>}
        </div>
      </div>

      {items.length === 0 ? <div className="admin-empty">No items yet.</div> : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead><tr><th>Name / Role</th><th>Details</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id}>
                  <td style={{ fontWeight: 600 }}>{item.name || item.role || "—"}</td>
                  <td className="muted">{item.category || item.company || item.period || (item.quote ? String(item.quote).slice(0, 60) + "..." : "—")}</td>
                  <td><span className={`admin-badge ${item.is_visible !== false ? "admin-badge-published" : "admin-badge-draft"}`}>{item.is_visible !== false ? "Visible" : "Hidden"}</span></td>
                  <td>
                    <div className="admin-actions-row">
                      <button className="admin-btn admin-btn-sm admin-btn-ghost" onClick={() => edit(item)}>Edit</button>
                      <button className="admin-btn admin-btn-sm admin-btn-danger" onClick={() => onDelete(item.id)}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
