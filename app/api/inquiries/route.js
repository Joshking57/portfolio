import { NextResponse } from "next/server";
import { createProjectRequest, generateReference } from "../../../lib/inquiry-db";
import { notifyOwner } from "../../../lib/inquiry-email";
import {
  isTelegramConfigured,
  setupHint,
  sendTelegramNotification,
  formatSubmittedAt,
  clip,
} from "../../../lib/telegram";
import { serviceOptions, tt, normalizeDateValue } from "../../../data/inquiry";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const validIds = new Set(serviceOptions.map((s) => s.id));

function fail(message, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return fail("Invalid request body");
  }

  const { services: selected, project, contact } = body || {};

  // --- Essential validation only ---
  const selectedIds = Array.isArray(selected)
    ? [...new Set(selected.filter((id) => validIds.has(id)))]
    : [];
  if (!selectedIds.length) return fail("Select at least one service");

  const description = clip(project?.description, 1600);
  if (!description) return fail("A short project description is required");

  if (!contact || typeof contact !== "object") return fail("Contact information is required");
  const name = clip(contact.name, 100);
  if (!name) return fail("Full name is required");

  const email = clip(contact.email, 160);
  const whatsapp = clip(contact.whatsapp, 60);
  if (!email && !whatsapp) return fail("An email address or WhatsApp number is required");
  if (email && !EMAIL_RE.test(email)) return fail("Invalid email address");

  const country = clip(contact.country, 80);
  const goal = clip(project?.goal, 500);
  const reference = clip(project?.reference, 500);

  // Reject anything that is not a real YYYY-MM-DD date (e.g. 153673-04-04).
  const rawStart = clip(project?.start, 80);
  const start = normalizeDateValue(rawStart);
  if (rawStart && !start) {
    return fail("Invalid preferred start date. Please use YYYY-MM-DD (for example 2026-03-15).", 400);
  }

  // --- Telegram must be configured. Never fake a successful delivery. ---
  if (!isTelegramConfigured()) {
    return fail(setupHint(), 503);
  }

  const referenceId = generateReference();
  const createdAt = new Date().toISOString();
  const serviceNames = selectedIds.map(
    (id) => tt(serviceOptions.find((s) => s.id === id)?.name, "en")
  );

  const record = {
    reference: referenceId,
    createdAt,
    submittedAt: formatSubmittedAt(createdAt),
    services: serviceNames,
    project: { description, goal, reference, start },
    client: { name, email, whatsapp, country },
  };

  // Success is reported only after Telegram confirms delivery.
  let telegram;
  try {
    telegram = await sendTelegramNotification(record);
  } catch (error) {
    console.error("Telegram delivery failed:", error?.message || error);
    const reason = String(error?.message || "");
    if (reason === "TELEGRAM_NOT_CONFIGURED") return fail(setupHint(), 503);
    if (reason.includes("TELEGRAM_API_ERROR")) {
      // Telegram's description is safe to show (it never contains the token).
      const detail = reason.replace(/^TELEGRAM_API_ERROR:\s*/, "").slice(0, 240);
      return fail(
        `Telegram couldn't deliver your request${detail ? `: ${detail}` : ""}. Nothing was recorded as sent — please try again or contact me directly.`,
        502
      );
    }
    if (reason.includes("TELEGRAM_NETWORK_ERROR")) {
      return fail("Couldn't reach Telegram to deliver your request. Please try again shortly.", 502);
    }
    if (reason.includes("TELEGRAM_MESSAGE_TOO_LONG")) {
      return fail("Your request is too long to send. Please shorten the description and try again.", 400);
    }
    return fail("Your request could not be sent right now. Please try again.", 502);
  }

  try {
    await createProjectRequest({
      ...record,
      telegramStatus: "sent",
      telegramMessageId: telegram.messageId,
    });
  } catch (error) {
    console.error("Saving project request failed:", error?.message || error);
    // Telegram already confirmed delivery — never turn a delivered request
    // into a failure because local bookkeeping had a problem.
  }

  // Existing optional email notification stays best-effort.
  try {
    await notifyOwner(record);
  } catch (error) {
    console.error("Owner email notification failed:", error?.message || error);
  }

  return NextResponse.json({
    ok: true,
    reference: referenceId,
    submittedAt: record.submittedAt,
    telegram: { sent: true, messageId: telegram.messageId },
  });
}
