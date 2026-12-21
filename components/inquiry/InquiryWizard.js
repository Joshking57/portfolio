"use client";

import { useEffect, useRef, useState } from "react";
import { useLanguage } from "../LanguageProvider";
import { Progress } from "./fields";
import { ServiceStep, DetailsStep, ContactStep, SuccessScreen } from "./Steps";
import { tt, wizardText, normalizeDateValue } from "../../data/inquiry";

const DRAFT_KEY = "yk-inquiry-draft-simple";
const INITIAL = {
  services: [],
  project: { description: "", goal: "", reference: "", start: "" },
  contact: { name: "", email: "", whatsapp: "", country: "" },
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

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
        setData({
          ...INITIAL,
          ...parsed,
          // Discard bad dates restored from an old/corrupted draft.
          project: {
            ...INITIAL.project,
            ...(parsed.project || {}),
            start: normalizeDateValue(parsed.project?.start),
          },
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
    if (index === 0 && !data.services.length) {
      found.services = tt(wizardText.selectAtLeastOne, lang);
    }
    if (index === 1) {
      if (!data.project.description.trim()) found.description = tt(wizardText.fillRequired, lang);
      if (data.project.start && !normalizeDateValue(data.project.start)) {
        found.start = tt(wizardText.invalidDate, lang);
      }
    }
    if (index === 2) {
      if (!data.contact.name.trim()) found.name = tt(wizardText.nameRequired, lang);
      const email = data.contact.email.trim();
      const whatsapp = data.contact.whatsapp.trim();
      if (!email && !whatsapp) found.contact = tt(wizardText.contactRequired, lang);
      else if (email && !EMAIL_RE.test(email)) found.email = tt(wizardText.invalidEmail, lang);
    }
    return found;
  }

  function validate(index) {
    const found = getStepErrors(index);
    setErrors(found);
    return Object.keys(found).length === 0;
  }

  // Final check across all steps. A restored draft with stale/invalid data
  // must never be sent to the server.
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
      const response = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          services: data.services,
          project: { ...data.project, start: normalizeDateValue(data.project.start) },
          contact: data.contact,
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
      <main className="inq-shell">
        <div className="inq-card inq-card-success">
          <SuccessScreen reference={reference} submittedAt={submittedAt} />
        </div>
      </main>
    );
  }

  const steps = [
    <ServiceStep key="service" data={data} setData={setData} errors={errors} />,
    <DetailsStep key="details" data={data} setData={setData} errors={errors} />,
    <ContactStep key="contact" data={data} setData={setData} errors={errors} />,
  ];

  return (
    <main className="inq-shell">
      <div className="inq-intro">
        <p className="inq-eyebrow">{tt(wizardText.eyebrow, lang)}</p>
        <h1>{tt(wizardText.title, lang)}</h1>
        <p>{tt(wizardText.subtitle, lang)}</p>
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
    </main>
  );
}
