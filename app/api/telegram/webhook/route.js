import { NextResponse } from "next/server";
import { isTelegramConfigured, isWebhookSecretConfigured } from "../../../../lib/telegram";
import { verifyWebhookSecret, handleUpdate } from "../../../../lib/telegram-bot";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({
    ok: true,
    endpoint: "yosef-projects-webhook",
    ready: isTelegramConfigured() && isWebhookSecretConfigured(),
    config: {
      botToken: Boolean(process.env.TELEGRAM_BOT_TOKEN),
      chatId: Boolean(process.env.TELEGRAM_CHAT_ID),
      webhookSecret: isWebhookSecretConfigured(),
    },
  });
}

export async function POST(request) {
  // Fail closed if the secret or bot token is not configured on the server.
  if (!isTelegramConfigured() || !isWebhookSecretConfigured()) {
    return NextResponse.json({ ok: false, error: "Webhook not configured" }, { status: 503 });
  }

  if (!verifyWebhookSecret(request)) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  let update;
  try {
    update = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON" }, { status: 400 });
  }

  if (
    !update ||
    typeof update !== "object" ||
    Array.isArray(update) ||
    !Number.isInteger(update.update_id) ||
    update.update_id <= 0 ||
    (!update.message && !update.callback_query)
  ) {
    return NextResponse.json({ ok: false, error: "Invalid update" }, { status: 400 });
  }

  try {
    const result = await handleUpdate(update);
    return NextResponse.json({ ok: true, ...result });
  } catch (error) {
    // Never log tokens, secrets or message contents. Return 200 so Telegram
    // does not retry a malformed update indefinitely.
    console.error("Telegram webhook error:", String(error?.message || "unknown").slice(0, 160));
    return NextResponse.json({ ok: true, status: "error_logged" });
  }
}
