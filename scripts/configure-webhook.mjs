// Configure the Telegram webhook for Yosef Projects using the official Bot API.
// Usage:
//   npm run webhook:set       # register / update the webhook
//   npm run webhook:info      # inspect current webhook status
//   npm run webhook:delete    # remove the webhook
//   node scripts/configure-webhook.mjs --drop-pending
//
// Reads TELEGRAM_BOT_TOKEN, TELEGRAM_WEBHOOK_SECRET and optional
// TELEGRAM_WEBHOOK_URL from the environment or .env.local / .env.
// Never prints credentials.

import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();

function loadEnv(file) {
  const full = path.join(ROOT, file);
  if (!fs.existsSync(full)) return;
  for (const line of fs.readFileSync(full, "utf8").split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq < 1) continue;
    const key = trimmed.slice(0, eq).trim();
    let value = trimmed.slice(eq + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (process.env[key] === undefined) process.env[key] = value;
  }
}

loadEnv(".env.local");
loadEnv(".env");

const TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const SECRET = process.env.TELEGRAM_WEBHOOK_SECRET;
const URL = process.env.TELEGRAM_WEBHOOK_URL || "https://yosef-editor.vercel.app/api/telegram/webhook";
const API = process.env.TELEGRAM_API_BASE || "https://api.telegram.org";

if (!TOKEN) {
  console.error("Missing TELEGRAM_BOT_TOKEN in environment / .env.local / .env");
  process.exit(1);
}

const args = new Set(process.argv.slice(2));
const action = args.has("--info") ? "info" : args.has("--delete") ? "delete" : "set";

async function api(method, payload = {}) {
  const response = await fetch(`${API}/bot${TOKEN}/${method}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
    cache: "no-store",
    signal: AbortSignal.timeout(15000),
  });
  const data = await response.json().catch(() => null);
  if (!response.ok || !data?.ok) {
    throw new Error(`${method} failed: ${String(data?.description || `HTTP ${response.status}`).slice(0, 200)}`);
  }
  return data.result;
}

function report(info) {
  console.log("Webhook URL:", info.url || "(none)");
  if (typeof info.secret_token_set === "boolean") {
    console.log("Secret configured on Telegram:", info.secret_token_set);
  } else {
    console.log("Secret token: sent via setWebhook (getWebhookInfo does not disclose it)");
  }
  console.log("Allowed updates:", (info.allowed_updates || []).join(", ") || "(all)");
  console.log("Pending updates:", info.pending_update_count ?? 0);
  if (info.last_error_message) console.log("Last error:", info.last_error_message);
}

try {
  const me = await api("getMe");
  console.log("Bot:", me.username ? `@${me.username}` : me.first_name);

  if (action === "info") {
    report(await api("getWebhookInfo"));
  } else if (action === "delete") {
    const ok = await api("deleteWebhook", { drop_pending_updates: false });
    console.log("Webhook deleted:", Boolean(ok));
    report(await api("getWebhookInfo"));
  } else {
    if (!SECRET) {
      console.error("Missing TELEGRAM_WEBHOOK_SECRET — set it in .env / Vercel before registering the webhook.");
      process.exit(1);
    }
    const ok = await api("setWebhook", {
      url: URL,
      secret_token: SECRET,
      allowed_updates: ["message", "callback_query"],
      drop_pending_updates: args.has("--drop-pending"),
    });
    console.log("Webhook set:", Boolean(ok));
    report(await api("getWebhookInfo"));
  }
} catch (error) {
  console.error(error.message);
  process.exit(1);
}
