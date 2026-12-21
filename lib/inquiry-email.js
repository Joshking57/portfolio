// Optional best-effort owner email notification for new 3-step requests.
// Configure with environment variables:
//   INQUIRY_EMAIL_API_KEY  – Resend API key
//   INQUIRY_EMAIL_TO       – recipient (defaults to the portfolio owner)
//   INQUIRY_EMAIL_FROM     – verified sender address
// Telegram delivery is the source of truth; email failures never block success.
import { questionSets, serviceName, tt } from "../data/inquiry";

const API = "https://api.resend.com/emails";

function escapeHtml(value = "") {
  return String(value).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

export async function notifyOwner(record) {
  const key = process.env.INQUIRY_EMAIL_API_KEY;
  if (!key) return { sent: false, reason: "not_configured" };

  const to = process.env.INQUIRY_EMAIL_TO || "yosefkebedecheto@gmail.com";
  const from = process.env.INQUIRY_EMAIL_FROM || "Yosef Portfolio <onboarding@resend.dev>";

  const c = record.client;
  const p = record.project;
  const handle = (value) => {
    const clean = String(value || "").replace(/^@/, "");
    return clean ? `@${clean}` : "—";
  };
  const rows = [
    ["Reference", `#${record.reference}`],
    ["Submitted", record.submittedAt],
    ["Name", c.name],
    ["Email", c.email || "—"],
    ["Phone / WhatsApp", c.phone || c.whatsapp || "—"],
    ["Telegram", handle(c.telegram)],
    ["Instagram", handle(c.instagram)],
    ["Country", c.country || "—"],
    ["Services", (record.services || []).join(", ")],
    ["Description", p.description || "—"],
    ["Goal", p.goal || "—"],
    ["Reference", p.reference || "—"],
    ["Preferred start", p.start || "—"],
  ];

  for (const id of record.serviceIds || []) {
    rows.push([serviceName(id, "en"), ""]);
    for (const field of questionSets[id] || []) {
      rows.push([`  ${tt(field.label, "en")}`, record.details?.[id]?.[field.id] || "—"]);
    }
  }
  const html = `<h2>New project request — #${escapeHtml(record.reference)}</h2>
    <table cellpadding="8" cellspacing="0" border="1">
      ${rows.map(([k, v]) => `<tr><th align="left">${escapeHtml(k)}</th><td>${escapeHtml(v)}</td></tr>`).join("")}
    </table>`;

  const response = await fetch(API, {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from,
      to: [to],
      subject: `New project request #${record.reference}`,
      html,
    }),
  });

  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    throw new Error(`Email provider responded ${response.status}: ${detail.slice(0, 200)}`);
  }
  return { sent: true };
}
