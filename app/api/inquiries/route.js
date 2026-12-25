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
import {
  questionSets,
  getEffectiveServices,
  getMissingRequired,
  questionLabel,
  serviceName,
  normalizeDateValue,
} from "../../../data/inquiry";
import { rateLimit, clientIp } from "../../../lib/rate-limit";
import { createAdminClient } from "../../../lib/supabase/admin";
import { isSupabaseAdminConfigured } from "../../../lib/supabase/env";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^[+]?[\d\s\-().]{7,25}$/;
const TELEGRAM_RE = /^@?[A-Za-z0-9_]{5,32}$/;
const INSTAGRAM_RE = /^@?[A-Za-z0-9._]{1,30}$/;

function validPhone(value) {
  const text = String(value || "").trim();
  return PHONE_RE.test(text) && (text.match(/\d/g) || []).length >= 7;
}

function fail(message, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

async function saveInquiryToSupabase(record) {
  if (!isSupabaseAdminConfigured()) return { saved: false, reason: "not_configured" };
  try {
    const admin = createAdminClient();
    const payload = {
      reference: record.reference,
      name: record.client.name,
      email: record.client.email,
      phone: record.client.phone,
      telegram: record.client.telegram || null,
      instagram: record.client.instagram || null,
      country: record.client.country || null,
      services: record.services,
      service_ids: record.serviceIds,
      description: record.project.description || null,
      goal: record.project.goal || null,
      budget: record.project.budget || null,
      reference_link: record.project.reference || null,
      preferred_start: record.project.start || null,
      deadline: record.project.deadline || null,
      details: record.details || {},
      status: "new",
      is_read: false,
      source: "website",
      telegram_message_id: record.telegramMessageId ? String(record.telegramMessageId) : null,
      submitted_at: record.createdAt,
      time_zone: record.timeZone || "UTC",
    };
    const { error } = await admin.from("inquiries").insert(payload);
    if (error) throw error;
    return { saved: true };
  } catch (error) {
    console.error("Saving inquiry to Supabase failed:", error?.message || error);
    return { saved: false, reason: error?.message || "unknown" };
  }
}

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return fail("Invalid request body");
  }

  const { services: selected, multipleServices, details, project, contact, timeZone } = body || {};
  const effective = getEffectiveServices({ services: selected, multipleServices });
  if (Array.isArray(selected) && selected.includes("multiple") && !(Array.isArray(multipleServices) && multipleServices.length)) {
    return fail("Select at least one service for Multiple Services");
  }
  if (!effective.length) return fail("Select at least one service");

  // General project context stays optional; the service questions below are
  // the required part of the request.
  const description = clip(project?.description, 1600);
  const goal = clip(project?.goal, 500);
  const budget = clip(project?.budget, 120);
  const reference = clip(project?.reference, 500);

  if (!contact || typeof contact !== "object") return fail("Contact information is required");
  const name = clip(contact.name, 100);
  if (!name) return fail("Full name is required");

  const email = clip(contact.email, 160);
  if (!email) return fail("Email address is required");
  if (!EMAIL_RE.test(email)) return fail("Invalid email address");

  const phone = clip(contact.phone || contact.whatsapp, 60);
  if (!phone) return fail("Phone / WhatsApp number is required");
  if (!validPhone(phone)) return fail("Invalid phone / WhatsApp number");

  const telegramRaw = clip(contact.telegram, 40);
  if (telegramRaw && !TELEGRAM_RE.test(telegramRaw)) return fail("Invalid Telegram username");
  const telegramUser = telegramRaw.replace(/^@/, "");

  const instagramRaw = clip(contact.instagram, 40);
  if (instagramRaw && !INSTAGRAM_RE.test(instagramRaw)) return fail("Invalid Instagram username");
  const instagram = instagramRaw.replace(/^@/, "");

  const country = clip(contact.country, 80);

  // Reject anything that is not a real YYYY-MM-DD date (e.g. 153673-04-04).
  const rawStart = clip(project?.start, 80);
  const start = normalizeDateValue(rawStart);
  if (rawStart && !start) {
    return fail("Invalid preferred start date. Please use YYYY-MM-DD (for example 2026-03-15).", 400);
  }

  const rawDeadline = clip(project?.deadline, 80);
  const deadline = normalizeDateValue(rawDeadline);
  if (rawDeadline && !deadline) {
    return fail("Invalid target deadline. Please use YYYY-MM-DD (for example 2026-06-15).", 400);
  }

  // Basic spam protection before doing any network work.
  const limit = rateLimit(`inq:${clientIp(request)}`, { limit: 5, windowMs: 10 * 60 * 1000 });
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many submissions from this connection. Please try again later or contact me directly." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfter) } }
    );
  }

  // Timezone comes from the browser so the recorded submission time matches
  // the client's actual date/time, not just the server's UTC clock.
  const zone = clip(timeZone, 64) || "UTC";

  // Sanitise every dynamic answer using the same shared field definitions the
  // browser used to render the form.
  const cleanDetails = {};
  for (const id of effective) {
    const source = details && typeof details === "object" ? details[id] : {};
    const group = {};
    for (const field of questionSets[id] || []) {
      const max = field.type === "textarea" ? 1600 : field.type === "select" ? 120 : 500;
      group[field.id] = clip(source?.[field.id], max);
    }
    cleanDetails[id] = group;
  }
  for (const id of effective) {
    const missing = getMissingRequired(id, cleanDetails[id]);
    if (missing.length) {
      return fail(`Missing required ${questionLabel(id, missing[0], "en")} for ${serviceName(id, "en")}`);
    }
  }

  // --- Telegram must be configured. Never fake a successful delivery. ---
  if (!isTelegramConfigured()) {
    return fail(setupHint(), 503);
  }

  const referenceId = generateReference();
  const createdAt = new Date().toISOString();
  const serviceNames = effective.map((id) => serviceName(id, "en"));
  if (Array.isArray(selected) && selected.includes("multiple")) serviceNames.unshift("Multiple Services");

  const record = {
    reference: referenceId,
    createdAt,
    submittedAt: formatSubmittedAt(createdAt, zone),
    timeZone: zone,
    services: serviceNames,
    serviceIds: effective,
    multiple: Array.isArray(selected) && selected.includes("multiple"),
    project: { description, goal, budget, reference, start, deadline },
    client: { name, email, phone, whatsapp: phone, telegram: telegramUser, instagram, country },
    details: cleanDetails,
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

  record.telegramMessageId = telegram.messageId;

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

  // Save to Supabase for the admin dashboard (best-effort, after confirmed delivery).
  try {
    await saveInquiryToSupabase(record);
  } catch (error) {
    console.error("Supabase inquiry save failed:", error?.message || error);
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
