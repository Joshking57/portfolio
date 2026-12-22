"use client";

import { useEffect, useRef, useState } from "react";
import { useLanguage } from "../LanguageProvider";
import { Progress } from "./fields";
import { ServiceStep, DetailsStep, ContactStep, SuccessScreen } from "./Steps";
import {
  tt,
  wizardText,
  normalizeDateValue,
  getEffectiveServices,
  getMissingRequired,
  questionLabel,
} from "../../data/inquiry";

const DRAFT_KEY = "yk-inquiry-draft-simple";
const INITIAL = {
  services: [],
  multipleServices: [],
  project: { description: "", goal: "", budget: "", reference: "", start: "", deadline: "" },
  contact: { name: "", email: "", phone: "", whatsapp: "", telegram: "", instagram: "", country: "" },
  details: {},
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^[+]?[\d\s\-().]{7,25}$/;
const TELEGRAM_RE = /^@?[A-Za-z0-9_]{5,32}$/;
const INSTAGRAM_RE = /^@?[A-Za-z0-9._]{1,30}$/;

function validPhone(value) {
  const text = String(value || "").trim();
  return PHONE_RE.test(text) && (text.match(/\d/g) || []).length >= 7;
}

export default function InquiryWizard({ telegramConfigured = true }) {
  const { lang } = useLanguage();
  const [step, setStep] = useState(0);
  const [data, setData] = useState(INITIAL);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("idle");
  const [reference, setReference] = useState("");
  const [submittedAt, setSubmittedAt] = useState("");
  // A ref blocks a second request immediately; state updates are not instant.
  const submittingRef = useRef(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(DRAFT_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        const contact = { ...INITIAL.contact, ...(parsed.contact || {}) };
        // Migrate old drafts that only had a "WhatsApp" field.
        contact.phone = contact.phone || contact.whatsapp || "";
        contact.whatsapp = contact.phone;
        setData({
          ...INITIAL,
          ...parsed,
          services: Array.isArray(parsed.services) ? parsed.services : [],
          multipleServices: Array.isArray(parsed.multipleServices) ? parsed.multipleServices : [],
          details: parsed.details && typeof parsed.details === "object" ? parsed.details : {},
          project: {
            ...INITIAL.project,
            ...(parsed.project || {}),
            start: normalizeDateValue(parsed.project?.start),
          },
          contact,
        });
      }
    } catch {
      // Ignore corrupted drafts.
    }
  }, []);

  useEffect(() => {
    if (status === "success") return;
    localStorage.setItem(DRAFT_KEY, JSON.stringify(data));
  }, [data, status]);

  useEffect(() => {
    function warn(event) {
      if (status === "success" || JSON.stringify(data) === JSON.stringify(INITIAL)) return;
      event.preventDefault();
      event.returnValue = "";
    }
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [data, status]);

  function getStepErrors(index) {
    const found = {};
    const effective = getEffectiveServices(data);

    if (index === 0) {
      if (!effective.length) found.services = tt(wizardText.selectAtLeastOne, lang);
      if (data.services.includes("multiple") && !(data.multipleServices || []).length) {
        found.multipleServices = tt(wizardText.selectAtLeastOne, lang);
      }
    }

    if (index === 1) {
      if (data.project.start && !normalizeDateValue(data.project.start)) {
        found.start = tt(wizardText.invalidDate, lang);
      }
      if (data.project.deadline && !normalizeDateValue(data.project.deadline)) {
        found.deadline = tt(wizardText.invalidDate, lang);
      }
      for (const id of effective) {
        for (const fieldId of getMissingRequired(id, data.details?.[id])) {
          found[`${id}.${fieldId}`] = tt(wizardText.fillRequiredField, lang)
            .replace("{field}", questionLabel(id, fieldId, lang));
        }
      }
    }

    if (index === 2) {
      const c = data.contact;
      const name = String(c.name || "").trim();
      const email = String(c.email || "").trim();
      const phone = String(c.phone || c.whatsapp || "").trim();
      const telegram = String(c.telegram || "").trim();
      const instagram = String(c.instagram || "").trim();

      if (!name) found.name = tt(wizardText.nameRequired, lang);
      if (!email) found.email = tt(wizardText.emailRequired, lang);
      else if (!EMAIL_RE.test(email)) found.email = tt(wizardText.invalidEmail, lang);
      if (!phone) found.phone = tt(wizardText.phoneRequired, lang);
      else if (!validPhone(phone)) found.phone = tt(wizardText.invalidPhone, lang);
      if (telegram && !TELEGRAM_RE.test(telegram)) found.telegram = tt(wizardText.invalidTelegram, lang);
      if (instagram && !INSTAGRAM_RE.test(instagram)) found.instagram = tt(wizardText.invalidInstagram, lang);
    }

    return found;
  }

  function validate(index) {
    const found = getStepErrors(index);
    setErrors(found);
    return Object.keys(found).length === 0;
  }

  // Final check across all steps so a restored draft with stale data cannot
  // be submitted.
  function validateAll() {
    for (const index of [0, 1, 2]) {
      const found = getStepErrors(index);
      if (Object.keys(found).length) {
        setErrors(found);
        setStep(index);
        return false;
      }
    }
    setErrors({});
    return true;
  }

  function goTo(next) {
    setErrors({});
    setStep(next);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function next() {
    if (!validate(step)) return;
    goTo(Math.min(step + 1, 2));
  }

  async function submit() {
    if (submittingRef.current) return; // ignore rapid double-clicks immediately
    if (!validateAll()) return;
    submittingRef.current = true;
    setStatus("submitting");
    setErrors({});
    try {
      const phone = String(data.contact.phone || data.contact.whatsapp || "").trim();
      const zone = typeof Intl !== "undefined" && Intl.DateTimeFormat().resolvedOptions().timeZone;
      const response = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          services: data.services,
          multipleServices: data.multipleServices,
          details: data.details,
          project: {
            ...data.project,
            start: normalizeDateValue(data.project.start),
            deadline: normalizeDateValue(data.project.deadline),
          },
          contact: { ...data.contact, phone, whatsapp: phone },
          timeZone: zone || "UTC",
        }),
      });

      // A 500 from a broken server returns HTML, not JSON. Never fall back to
      // a generic "Submission failed" — surface what actually went wrong.
      const isJson = (response.headers.get("content-type") || "").includes("application/json");
      const result = isJson ? await response.json().catch(() => ({})) : {};
      if (!response.ok || !result.ok) {
        let message = result.error;
        if (!message) {
          if (response.status >= 500 || !isJson) {
            message = `The server couldn't process the request (HTTP ${response.status}). Please try again shortly.`;
          } else if (response.status === 404) {
            message = "The submission endpoint could not be found. Please refresh the page and try again.";
          } else {
            message = `Request failed (HTTP ${response.status}). Please try again or contact me directly.`;
          }
        }
        throw new Error(message);
      }

      // Success only after the API confirms Telegram accepted the message.
      localStorage.removeItem(DRAFT_KEY);
      setReference(result.reference);
      setSubmittedAt(result.submittedAt || "");
      setStatus("success");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (error) {
      setStatus("error");
      setErrors({
        submit: error instanceof TypeError
          ? "Couldn't reach the server. Check your connection and try again."
          : error?.message || tt(wizardText.errorSubmit, lang),
      });
    } finally {
      submittingRef.current = false;
    }
  }

  if (status === "success") {
    return (
      <div className="inq-shell">
        <div className="inq-card inq-card-success">
          <SuccessScreen reference={reference} submittedAt={submittedAt} />
        </div>
      </div>
    );
  }

  const steps = [
    <ServiceStep key="service" data={data} setData={setData} errors={errors} />,
    <DetailsStep key="details" data={data} setData={setData} errors={errors} />,
    <ContactStep key="contact" data={data} setData={setData} errors={errors} />,
  ];

  return (
    <div className="inq-shell">
      <div className="inq-intro">
        <p className="inq-eyebrow">{tt(wizardText.eyebrow, lang)}</p>
        <h1>{tt(wizardText.title, lang)}</h1>
        <p>{tt(wizardText.subtitle, lang)}</p>
      </div>

      <div className="inq-pricing" role="note">
        <p className="inq-pricing-title">{tt(wizardText.pricingTitle, lang)}</p>
        <p>{tt(wizardText.pricingLine1, lang)}</p>
        <p>{tt(wizardText.pricingLine2, lang)}</p>
        <p className="inq-pricing-close">{tt(wizardText.pricingLine3, lang)}</p>
      </div>

      {!telegramConfigured && (
        <p className="inq-setup" role="note">{tt(wizardText.setupNotice, lang)}</p>
      )}

      <div className="inq-card">
        <Progress step={step} onJump={goTo} />
        <div className="inq-step" key={step}>{steps[step]}</div>

        {errors.submit && <p className="inq-error inq-block-error" role="alert">{errors.submit}</p>}

        <div className="inq-actions">
          {step > 0 && (
            <button type="button" className="inq-btn inq-btn-ghost" onClick={() => goTo(step - 1)}>
              {tt(wizardText.back, lang)}
            </button>
          )}
          {step < 2 ? (
            <button type="button" className="inq-btn inq-btn-primary" onClick={next}>
              {tt(wizardText.continue, lang)} <span aria-hidden="true">→</span>
            </button>
          ) : (
            <button
              type="button"
              className="inq-btn inq-btn-primary"
              disabled={status === "submitting"}
              onClick={submit}
            >
              {status === "submitting" ? tt(wizardText.submitting, lang) : tt(wizardText.submit, lang)}
              {status !== "submitting" && <span aria-hidden="true">↗</span>}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
