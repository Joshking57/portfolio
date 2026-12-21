import { normalizeDateValue } from "../data/inquiry";

// Server-only Telegram Bot notification.
// Credentials live in environment variables and are never sent to the browser:
//   TELEGRAM_BOT_TOKEN  – token from @BotFather
//   TELEGRAM_CHAT_ID    – your personal chat / group chat id
// Server-only. The override exists solely for local testing with a mock
// endpoint; production always uses Telegram's official API.
const API_BASE = process.env.TELEGRAM_API_BASE || "https://api.telegram.org";

export function isTelegramConfigured() {
  return Boolean(process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID);
}

export function setupHint() {
  return "Telegram delivery is not configured. Add TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID to your server environment (see .env.example) and restart the app. Nothing was sent.";
}

function esc(value = "") {
  return String(value).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[c]);
}

export function clip(value, max) {
  const text = String(value ?? "").trim();
  return text.length > max ? `${text.slice(0, max - 1)}…` : text;
}

export function formatSubmittedAt(iso) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return `${date.toISOString().slice(0, 10)} ${date.toISOString().slice(11, 16)} UTC`;
}

// Professional Telegram notification built from validated, server-side data.
export function buildTelegramMessage(record) {
  const c = record.client;
  const p = record.project;
  const contact = [c.email && `Email: ${c.email}`, c.whatsapp && `WhatsApp: ${c.whatsapp}`]
    .filter(Boolean)
    .join("  ·  ") || "—";

  const lines = [
    "✨ <b>NEW PROJECT REQUEST</b>",
    "",
    `<b>Request ID:</b> <code>#${esc(record.reference)}</code>`,
    `<b>Submitted:</b> ${esc(record.submittedAt)}`,
    "",
    `<b>Client:</b> ${esc(c.name)}`,
    `<b>Contact:</b> ${esc(contact)}`,
    `<b>Country:</b> ${esc(c.country || "—")}`,
    "",
    "<b>Services:</b>",
    ...record.services.map((name) => `• ${esc(name)}`),
    "",
    "<b>Project description:</b>",
    esc(p.description || "—"),
    "",
    "<b>Main goal:</b>",
    esc(p.goal || "—"),
    "",
    "<b>Reference / inspiration:</b>",
    esc(p.reference || "—"),
    "",
    "<b>Preferred start:</b>",
    esc(normalizeDateValue(p.start) || "—"),
    "",
    "— YOSEF KEBEDE · Creative Studio",
  ];

  return lines.join("\n");
}

// Resolves only after Telegram confirms successful delivery.
export async function sendTelegramNotification(record) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) throw new Error("TELEGRAM_NOT_CONFIGURED");

  const text = buildTelegramMessage(record);
  if (text.length > 4000) throw new Error("TELEGRAM_MESSAGE_TOO_LONG");

  let response;
  try {
    response = await fetch(`${API_BASE}/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text,
        parse_mode: "HTML",
        disable_web_page_preview: true,
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(10000),
    });
  } catch {
    throw new Error("TELEGRAM_NETWORK_ERROR");
  }

  const data = await response.json().catch(() => null);
  if (!response.ok || !data?.ok) {
    // Never include the token or request URL in the error.
    const description = data?.description || `HTTP ${response.status}`;
    throw new Error(`TELEGRAM_API_ERROR: ${description}`);
  }

  return { sent: true, messageId: data.result?.message_id ?? null };
}
