"use client";

import Link from "next/link";
import { useLanguage } from "../LanguageProvider";
import { Field, StepHeading } from "./fields";
import { tt, wizardText, serviceOptions, countries, normalizeDateValue } from "../../data/inquiry";
import { site } from "../../data/site";

// YYYY-MM-DD using the visitor's local date (not UTC, which can be a day off).
function localDateValue(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function ServiceIcon({ name }) {
  const common = { viewBox: "0 0 24 24", "aria-hidden": true, fill: "none", stroke: "currentColor", strokeWidth: 1.7, strokeLinecap: "round", strokeLinejoin: "round" };
  if (name === "video") return <svg {...common}><rect x="3" y="5" width="18" height="14" rx="3" /><path d="m10 9 5 3-5 3z" fill="currentColor" stroke="none" /></svg>;
  if (name === "design") return <svg {...common}><circle cx="9" cy="9" r="4.5" /><rect x="11" y="11" width="9" height="9" rx="2" /><path d="M4 20h5" /></svg>;
  if (name === "app") return <svg {...common}><rect x="7" y="2.5" width="10" height="19" rx="3" /><path d="M11 18.5h2" /></svg>;
  if (name === "web") return <svg {...common}><rect x="3" y="4.5" width="18" height="15" rx="3" /><path d="M3 9h18M8 6.5h.01M11 6.5h.01" /></svg>;
  if (name === "social") return <svg {...common}><circle cx="6" cy="12" r="2.5" /><circle cx="18" cy="6" r="2.5" /><circle cx="18" cy="18" r="2.5" /><path d="m8.3 10.8 7.4-3.6M8.3 13.2l7.4 3.6" /></svg>;
  return <svg {...common}><rect x="3" y="3" width="7" height="7" rx="2" /><rect x="14" y="3" width="7" height="7" rx="2" /><rect x="3" y="14" width="7" height="7" rx="2" /><path d="M17.5 14v7M14 17.5h7" /></svg>;
}

/* ---------- 1. Services ---------- */
export function ServiceStep({ data, setData, errors }) {
  const { lang } = useLanguage();

  function toggle(id) {
    setData((prev) => ({
      ...prev,
      services: prev.services.includes(id)
        ? prev.services.filter((x) => x !== id)
        : [...prev.services, id],
    }));
  }

  return (
    <div>
      <StepHeading
        eyebrow={wizardText.stepService}
        title={wizardText.serviceHeading}
        description={wizardText.serviceDesc}
      />
      <div className="inq-service-grid">
        {serviceOptions.map((service) => {
          const active = data.services.includes(service.id);
          return (
            <button
              type="button"
              key={service.id}
              className={`inq-service-card${active ? " is-selected" : ""}`}
              aria-pressed={active}
              onClick={() => toggle(service.id)}
            >
              <span className="inq-service-icon"><ServiceIcon name={service.icon} /></span>
              <span className="inq-service-check" aria-hidden="true">{active ? "✓" : "+"}</span>
              <span className="inq-service-title">{tt(service.name, lang)}</span>
              <span className="inq-service-desc">{tt(service.description, lang)}</span>
            </button>
          );
        })}
      </div>
      {data.services.length > 0 && (
        <p className="inq-selected-note">
          {tt(wizardText.selectedCount, lang).replace("{count}", data.services.length)}
        </p>
      )}
      {errors.services && <p className="inq-error inq-block-error" role="alert">{errors.services}</p>}
    </div>
  );
}

/* ---------- 2. Project details ---------- */
export function DetailsStep({ data, setData, errors }) {
  const { lang } = useLanguage();
  const p = data.project;
  const set = (patch) => setData({ ...data, project: { ...p, ...patch } });

  return (
    <div>
      <StepHeading
        eyebrow={wizardText.stepDetails}
        title={wizardText.detailHeading}
        description={wizardText.detailDesc}
      />
      <div className="inq-fields-stack">
        <Field label={wizardText.description} required error={errors.description}>
          <textarea
            id="inq-description"
            className="inq-input"
            rows="4"
            maxLength="1600"
            placeholder={tt(wizardText.descriptionPlaceholder, lang)}
            value={p.description}
            aria-invalid={Boolean(errors.description)}
            onChange={(e) => set({ description: e.target.value })}
          />
        </Field>
        <Field label={wizardText.goal}>
          <input
            id="inq-goal"
            className="inq-input"
            type="text"
            maxLength="500"
            placeholder={tt(wizardText.goalPlaceholder, lang)}
            value={p.goal}
            onChange={(e) => set({ goal: e.target.value })}
          />
        </Field>
        <Field label={wizardText.reference}>
          <input
            id="inq-reference"
            className="inq-input"
            type="url"
            maxLength="500"
            placeholder={tt(wizardText.referencePlaceholder, lang)}
            value={p.reference}
            onChange={(e) => set({ reference: e.target.value })}
          />
        </Field>
        <Field label={wizardText.start} error={errors.start}>
          <input
            id="inq-start"
            className="inq-input"
            type="date"
            min={localDateValue()}
            max={`${new Date().getFullYear() + 10}-12-31`}
            value={normalizeDateValue(p.start)}
            aria-invalid={Boolean(errors.start)}
            onChange={(e) => set({ start: normalizeDateValue(e.target.value) })}
          />
        </Field>
      </div>
    </div>
  );
}

/* ---------- 3. Contact + summary ---------- */
export function ContactStep({ data, setData, errors }) {
  const { lang } = useLanguage();
  const c = data.contact;
  const set = (patch) => setData({ ...data, contact: { ...c, ...patch } });

  return (
    <div>
      <StepHeading
        eyebrow={wizardText.stepContact}
        title={wizardText.contactHeading}
        description={wizardText.contactDesc}
      />
      <p className="inq-hint inq-hint-lead">{tt(wizardText.emailOrWhatsapp, lang)}</p>
      <div className="inq-grid-2">
        <Field label={wizardText.fullName} required error={errors.name}>
          <input
            id="inq-name"
            className="inq-input"
            type="text"
            autoComplete="name"
            maxLength="100"
            value={c.name}
            aria-invalid={Boolean(errors.name)}
            onChange={(e) => set({ name: e.target.value })}
          />
        </Field>
        <Field label={wizardText.country}>
          <select
            id="inq-country"
            className="inq-input"
            value={c.country}
            onChange={(e) => set({ country: e.target.value })}
          >
            <option value="">—</option>
            {countries.map((country) => (
              <option key={tt(country, "en")} value={tt(country, lang)}>{tt(country, lang)}</option>
            ))}
          </select>
        </Field>
        <Field label={wizardText.email} error={errors.email}>
          <input
            id="inq-email"
            className="inq-input"
            type="email"
            autoComplete="email"
            maxLength="160"
            value={c.email}
            aria-invalid={Boolean(errors.email)}
            onChange={(e) => set({ email: e.target.value })}
          />
        </Field>
        <Field label={wizardText.whatsapp} error={errors.whatsapp}>
          <input
            id="inq-whatsapp"
            className="inq-input"
            type="tel"
            autoComplete="tel"
            maxLength="60"
            placeholder="+251…"
            value={c.whatsapp}
            aria-invalid={Boolean(errors.whatsapp)}
            onChange={(e) => set({ whatsapp: e.target.value })}
          />
        </Field>
      </div>
      {errors.contact && <p className="inq-error inq-block-error" role="alert">{errors.contact}</p>}
      <Summary data={data} />
    </div>
  );
}

/* ---------- Final summary ---------- */
function Row({ label, value }) {
  const { lang } = useLanguage();
  return (
    <div className="inq-summary-row">
      <span>{label}</span>
      <strong>{value || tt(wizardText.notProvided, lang)}</strong>
    </div>
  );
}

export function Summary({ data, onEdit }) {
  const { lang } = useLanguage();
  const p = data.project;
  const c = data.contact;
  const names = data.services.map((id) => tt(serviceOptions.find((s) => s.id === id)?.name, lang));
  const contact = [c.email, c.whatsapp].filter(Boolean).join(" · ");

  return (
    <section className="inq-summary inq-summary-final" aria-label={tt(wizardText.summaryTitle, lang)}>
      <header className="inq-summary-final-head">
        <h3>{tt(wizardText.summaryTitle, lang)}</h3>
      </header>
      <div className="inq-tags">
        {names.map((name) => <span key={name}>{name}</span>)}
      </div>
      <Row label={tt(wizardText.summaryDescription, lang)} value={p.description} />
      <Row label={tt(wizardText.summaryGoal, lang)} value={p.goal} />
      <Row label={tt(wizardText.summaryReference, lang)} value={p.reference} />
      <Row label={tt(wizardText.summaryStart, lang)} value={normalizeDateValue(p.start)} />
      <Row label={tt(wizardText.summaryClient, lang)} value={`${c.name}${contact ? ` · ${contact}` : ""}${c.country ? ` · ${c.country}` : ""}`} />
    </section>
  );
}

/* ---------- Success ---------- */
export function SuccessScreen({ reference }) {
  const { lang } = useLanguage();
  return (
    <div className="inq-success">
      <span className="inq-success-mark" aria-hidden="true">✓</span>
      <h1>{tt(wizardText.successTitle, lang)}</h1>
      <p>{tt(wizardText.successText, lang)}</p>

      <div className="inq-reference">
        <span>{tt(wizardText.reference, lang)}</span>
        <strong>#{reference}</strong>
      </div>

      <div className="inq-contact-actions">
        <a className="inq-contact-btn" href={site.instagram} target="_blank" rel="noopener noreferrer" title={`@${site.instagramUsername}`}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" strokeWidth="1.8" /><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" strokeWidth="1.8" /><circle cx="17.4" cy="6.6" r="1.2" fill="currentColor" /></svg>
          {tt(wizardText.contactInstagram, lang)}
        </a>
        <a className="inq-contact-btn inq-contact-btn-primary" href={site.telegram} target="_blank" rel="noopener noreferrer">
          <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M21.8 3.3 18.9 20.1c-.2 1-.8 1.3-1.6.8l-4.5-3.3-2.2 2.1c-.2.2-.5.5-.9.5l.3-4.5 8.2-7.4c.4-.3-.1-.5-.6-.2L6.4 14.3 2.5 13c-1-.3-1-1 .2-1.5l17.6-6.8c.8-.3 1.5.2 1.5 1.6Z" /></svg>
          {tt(wizardText.contactTelegram, lang)}
        </a>
      </div>

      <Link className="inq-ghost-btn" href="/">{tt(wizardText.backHome, lang)}</Link>
    </div>
  );
}
