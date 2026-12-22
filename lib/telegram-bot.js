import crypto from "node:crypto";
import { answerBotCallback, sendBotMessage } from "./telegram";
import { rateLimit } from "./rate-limit";
import { site } from "../data/site";

// Server-only Telegram bot update handler for the webhook route.
const PORTFOLIO_URL = "https://yosef-editor.vercel.app";
const INQUIRY_URL = `${PORTFOLIO_URL}/inquiry`;

const CALLBACK_START_PROJECT = "start_project";
const CALLBACK_VISIT_PORTFOLIO = "visit_portfolio";

// De-duplicates retries delivered by Telegram to the same warm instance.
const MAX_SEEN_UPDATES = 1000;
const seenUpdates = new Set();

function hasProcessed(updateId) {
  if (seenUpdates.has(updateId)) return true;
  seenUpdates.add(updateId);
  if (seenUpdates.size > MAX_SEEN_UPDATES) {
    const oldest = seenUpdates.values().next().value;
    seenUpdates.delete(oldest);
  }
  return false;
}

export function verifyWebhookSecret(request) {
  const expected = process.env.TELEGRAM_WEBHOOK_SECRET;
  const received = request.headers.get("x-telegram-bot-api-secret-token");
  if (!expected || !received) return false;
  const a = Buffer.from(expected);
  const b = Buffer.from(received);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

function welcomeMessage() {
  return [
    "✨ <b>Welcome to Yosef Projects</b>",
    "",
    `Hi! I'm ${site.name}, an independent creative partner based in ${site.location}, available worldwide.`,
    "",
    "You can contact me here for creative and development projects:",
    "• Video editing & motion",
    "• Brand & graphic design",
    "• Android & iOS apps",
    "• Websites & social media",
    "",
    "Use <b>Start a Project</b> below to tell me about your idea, or explore my selected work first.",
    "",
    "<i>Every project is unique — pricing is prepared based on your requirements and goals.</i>",
  ].join("\n");
}

function welcomeKeyboard() {
  return {
    inline_keyboard: [
      [
        { text: "Start a Project", callback_data: CALLBACK_START_PROJECT },
        { text: "Visit My Portfolio", url: PORTFOLIO_URL },
      ],
    ],
  };
}

function startProjectMessage() {
  return [
    "🚀 <b>Start a Project</b>",
    "",
    "Share a few details about what you need — service, timeline and any references — and I'll review your request.",
    "",
    `<a href="${INQUIRY_URL}">Open the project inquiry form ↗</a>`,
  ].join("\n");
}

function startProjectKeyboard() {
  return {
    inline_keyboard: [
      [{ text: "Open Project Form ↗", url: INQUIRY_URL }],
      [{ text: "Visit My Portfolio", url: PORTFOLIO_URL }],
    ],
  };
}

function helpMessage() {
  return [
    "Use the buttons below to get started:",
    "• <b>Start a Project</b> — open the project inquiry form",
    "• <b>Visit My Portfolio</b> — browse selected work",
    "",
    `You can also email <a href="mailto:${site.email}">${site.email}</a>.`,
  ].join("\n");
}

function privateChatId(message) {
  if (message?.chat?.type !== "private") return null;
  const id = message?.chat?.id;
  return Number.isInteger(id) ? id : null;
}

export async function handleUpdate(update) {
  const updateId = update.update_id;
  if (hasProcessed(updateId)) return { status: "duplicate" };

  // Telegram always delivers some service updates (e.g. my_chat_member) even
  // when allowed_updates is set. Acknowledge them with 200 so the queue never
  // gets stuck retrying a 400.
  if (!update.callback_query && !update.message) {
    return { status: "ignored", reason: "unsupported_update" };
  }

  // ---- Inline button callbacks ----
  if (update.callback_query && typeof update.callback_query === "object") {
    const cq = update.callback_query;
    const actorId = cq.from?.id || cq.message?.chat?.id;
    if (!Number.isInteger(actorId)) return { status: "ignored", reason: "unknown_sender" };

    const limit = rateLimit(`tg:${actorId}`, { limit: 12, windowMs: 60 * 1000 });
    if (!limit.allowed) return { status: "rate_limited" };

    const data = String(cq.data || "").slice(0, 64);
    const chatId = Number.isInteger(cq.message?.chat?.id) ? cq.message.chat.id : actorId;

    if (data === CALLBACK_START_PROJECT) {
      try {
        await answerBotCallback(cq.id, { text: "Opening the project form…" });
      } catch (error) {
        // An expired/invalid callback id must not block sending the reply.
        console.warn("Callback answer failed:", String(error?.message || "unknown").slice(0, 160));
      }
      await sendBotMessage({
        chatId,
        text: startProjectMessage(),
        replyMarkup: startProjectKeyboard(),
      });
      return { status: "handled", action: CALLBACK_START_PROJECT };
    }

    if (data === CALLBACK_VISIT_PORTFOLIO) {
      try {
        await answerBotCallback(cq.id, { text: PORTFOLIO_URL });
      } catch (error) {
        console.warn("Callback answer failed:", String(error?.message || "unknown").slice(0, 160));
      }
      await sendBotMessage({
        chatId,
        text: `<a href="${PORTFOLIO_URL}">Visit my portfolio ↗</a>`,
        replyMarkup: welcomeKeyboard(),
      });
      return { status: "handled", action: CALLBACK_VISIT_PORTFOLIO };
    }

    try {
      await answerBotCallback(cq.id, { text: "This button is no longer available." });
    } catch {
      // Ignore invalid callback ids.
    }
    return { status: "ignored", reason: "unknown_callback" };
  }

  // ---- Incoming messages ----
  const msg = update.message;
  if (!msg || typeof msg !== "object" || msg.from?.is_bot) {
    return { status: "ignored", reason: "bot_or_no_message" };
  }

  const chatId = privateChatId(msg);
  if (!chatId) return { status: "ignored", reason: "non_private_chat" };

  const senderId = Number.isInteger(msg.from?.id) ? msg.from.id : chatId;
  const limit = rateLimit(`tg:${senderId}`, { limit: 12, windowMs: 60 * 1000 });
  if (!limit.allowed) return { status: "rate_limited" };

  const text = String(msg.text || "").trim().slice(0, 256);

  if (/^\/start(?:@[\w]+)?(?:\s|$)/i.test(text)) {
    const payload = text.replace(/^\/start(?:@[\w]+)?\s*/i, "").slice(0, 32);
    if (payload === CALLBACK_START_PROJECT) {
      await sendBotMessage({
        chatId,
        text: startProjectMessage(),
        replyMarkup: startProjectKeyboard(),
      });
      return { status: "handled", action: "start_deeplink_project" };
    }
    await sendBotMessage({ chatId, text: welcomeMessage(), replyMarkup: welcomeKeyboard() });
    return { status: "handled", action: "start" };
  }

  if (/^\/help(?:@[\w]+)?(?:\s|$)/i.test(text)) {
    await sendBotMessage({ chatId, text: helpMessage(), replyMarkup: welcomeKeyboard() });
    return { status: "handled", action: "help" };
  }

  // Any other private message gets a concise, helpful response.
  await sendBotMessage({ chatId, text: helpMessage(), replyMarkup: welcomeKeyboard() });
  return { status: "handled", action: "fallback" };
}
