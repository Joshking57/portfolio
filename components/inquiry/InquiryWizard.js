"use client";

import { useEffect, useState } from "react";
import { useLanguage } from "../LanguageProvider";
import { Progress } from "./fields";
import { ServiceStep, DetailsStep, ContactStep, SuccessScreen } from "./Steps";
import { tt, wizardText } from "../../data/inquiry";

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

  useEffect(() => {
    try {
      const saved = localStorage.getItem(DRAFT_KEY);
      if (saved) setData({ ...INITIAL, ...JSON.parse(saved) });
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

  function validate(index) {
    const found = {};
    if (index === 0 && !data.services.length) {
      found.services = tt(wizardText.selectAtLeastOne, lang);
    }
    if (index === 1 && !data.project.description.trim()) {
      found.description = tt(wizardText.fillRequired, lang);
    }
    if (index === 2) {
      if (!data.contact.name.trim()) found.name = tt(wizardText.nameRequired, lang);
      const email = data.contact.email.trim();
      const whatsapp = data.contact.whatsapp.trim();
      if (!email && !whatsapp) found.contact = tt(wizardText.contactRequired, lang);
      else if (email && !EMAIL_RE.test(email)) found.email = tt(wizardText.invalidEmail, lang);
    }
    setErrors(found);
    return Object.keys(found).length === 0;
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
    if (!validate(2)) return;
    setStatus("submitting");
    setErrors({});
    try {
      const response = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          services: data.services,
          project: data.project,
          contact: data.contact,
        }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || !result.ok) throw new Error(result.error || "Submission failed");
      localStorage.removeItem(DRAFT_KEY);
      setReference(result.reference);
      setSubmittedAt(result.submittedAt || "");
      setStatus("success");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (error) {
      setStatus("error");
      setErrors({ submit: error?.message || tt(wizardText.errorSubmit, lang) });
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
