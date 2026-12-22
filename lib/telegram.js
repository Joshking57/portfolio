import { normalizeDateValue, questionSets, serviceName, tt } from "../data/inquiry";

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

export function isWebhookSecretConfigured() {
  return Boolean(process.env.TELEGRAM_WEBHOOK_SECRET);
}

// Shared server-only Bot API caller. Never logs or returns the token/request URL.
export async function callTelegramApi(method, payload = {}) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) throw new Error("TELEGRAM_NOT_CONFIGURED");

  let response;
  try {
    response = await fetch(`${API_BASE}/bot${token}/${method}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      cache: "no-store",
      signal: AbortSignal.timeout(10000),
    });
  } catch {
    throw new Error("TELEGRAM_NETWORK_ERROR");
  }

  const data = await response.json().catch(() => null);
  if (!response.ok || !data?.ok) {
    const description = String(data?.description || `HTTP ${response.status}`).slice(0, 200);
    throw new Error(`TELEGRAM_API_ERROR: ${description}`);
  }
  return data.result;
}

export async function sendBotMessage({ chatId, text, replyMarkup }) {
  const safeText = clip(text, 4000);
  if (!safeText) throw new Error("TELEGRAM_EMPTY_MESSAGE");
  return callTelegramApi("sendMessage", {
    chat_id: chatId,
    text: safeText,
    parse_mode: "HTML",
    disable_web_page_preview: true,
    ...(replyMarkup ? { reply_markup: replyMarkup } : {}),
  });
}

export async function answerBotCallback(callbackQueryId, options = {}) {
  return callTelegramApi("answerCallbackQuery", {
    callback_query_id: String(callbackQueryId || "").slice(0, 64),
    ...options,
  });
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

// Submission timestamp in the CLIENT's timezone, always YYYY-MM-DD HH:mm.
// Falls back to UTC if the browser sends an unknown/invalid timezone.
export function formatSubmittedAt(iso, timeZone = "UTC") {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  let zone = "UTC";
  try {
    if (timeZone && new Intl.DateTimeFormat("en", { timeZone }).resolvedOptions().timeZone) {
      zone = timeZone;
    }
  } catch {
    // Unknown zone -> UTC.
  }
  try {
    const parts = new Intl.DateTimeFormat("en-CA", {
      timeZone: zone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    }).formatToParts(date);
    const part = (type) => parts.find((p) => p.type === type)?.value || "";
    return `${part("year")}-${part("month")}-${part("day")} ${part("hour")}:${part("minute")} ${zone}`;
  } catch {
    return `${date.toISOString().slice(0, 10)} ${date.toISOString().slice(11, 16)} UTC`;
  }
}

function handle(value) {
  const clean = String(value || "").trim().replace(/^@/, "");
  return clean ? `@${clean}` : "—";
}

// Professional Telegram notification built from validated, server-side data.
export function buildTelegramMessage(record) {
  const c = record.client;
  const p = record.project;
  const lines = [
    "✨ <b>NEW PROJECT REQUEST</b>",
    "",
    `<b>Request ID:</b> <code>#${esc(record.reference)}</code>`,
    `<b>Submitted:</b> ${esc(record.submittedAt)}`,
    "",
    "<b>CLIENT</b>",
    `<b>Name:</b> ${esc(c.name)}`,
    `<b>Email:</b> ${esc(c.email || "—")}`,
    `<b>Phone / WhatsApp:</b> ${esc(c.phone || c.whatsapp || "—")}`,
    `<b>Telegram:</b> ${esc(handle(c.telegram))}`,
    `<b>Instagram:</b> ${esc(handle(c.instagram))}`,
    `<b>Country:</b> ${esc(c.country || "—")}`,
    "",
    "<b>SELECTED SERVICES</b>",
    ...(record.services || []).map((name) => `• ${esc(name)}`),
    "",
    "<b>PROJECT DETAILS</b>",
  ];

  if (p.description) lines.push(`<b>Project description:</b> ${esc(p.description)}`);
  if (p.goal) lines.push(`<b>Main goal:</b> ${esc(p.goal)}`);
  if (p.budget) lines.push(`<b>Budget:</b> ${esc(p.budget)}`);
  if (p.reference) lines.push(`<b>Reference:</b> ${esc(p.reference)}`);
  lines.push(`<b>Preferred start:</b> ${esc(normalizeDateValue(p.start) || "—")}`);
  if (p.deadline) lines.push(`<b>Deadline:</b> ${esc(normalizeDateValue(p.deadline))}`);

  // Every answer for every selected service, clearly grouped.
  for (const id of record.serviceIds || []) {
    const questions = questionSets[id];
    if (!questions) continue;
    lines.push("", `<b>${esc(serviceName(id, "en"))}</b>`);
    for (const field of questions) {
      const value = record.details?.[id]?.[field.id];
      lines.push(`${esc(tt(field.label, "en"))}: ${esc(value || "—")}`);
    }
  }

  lines.push("", "— YOSEF KEBEDE · Creative Studio");
  return lines.join("\n");
}

// Resolves only after Telegram confirms successful delivery.
export async function sendTelegramNotification(record) {
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!process.env.TELEGRAM_BOT_TOKEN || !chatId) throw new Error("TELEGRAM_NOT_CONFIGURED");

  const text = buildTelegramMessage(record);
  if (text.length > 4000) throw new Error("TELEGRAM_MESSAGE_TOO_LONG");

  const result = await sendBotMessage({ chatId, text });
  return { sent: true, messageId: result?.message_id ?? null };
}
