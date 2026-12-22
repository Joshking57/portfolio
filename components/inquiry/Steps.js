"use client";

import Link from "next/link";
import { useLanguage } from "../LanguageProvider";
import { Field, StepHeading } from "./fields";
import {
  tt,
  wizardText,
  serviceOptions,
  SERVICE_IDS,
  countries,
  normalizeDateValue,
  questionSets,
  getEffectiveServices,
  serviceName,
} from "../../data/inquiry";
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
    setData((prev) => {
      const has = prev.services.includes(id);
      const services = has ? prev.services.filter((x) => x !== id) : [...prev.services, id];
      return {
        ...prev,
        services,
        // Turning "Multiple Services" off also clears its sub-selection.
        multipleServices: id === "multiple" && has ? [] : prev.multipleServices,
      };
    });
  }

  function toggleMulti(id) {
    setData((prev) => {
      const list = Array.isArray(prev.multipleServices) ? prev.multipleServices : [];
      return {
        ...prev,
        multipleServices: list.includes(id) ? list.filter((x) => x !== id) : [...list, id],
      };
    });
  }

  const multiSelected = data.services.includes("multiple");
  const effective = getEffectiveServices(data);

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

      {multiSelected && (
        <div className="inq-subservices">
          <p className="inq-hint">{tt(wizardText.multiHint, lang)}</p>
          <div className="inq-choice-row">
            {SERVICE_IDS.map((id) => {
              const on = (data.multipleServices || []).includes(id);
              return (
                <button
                  type="button"
                  key={id}
                  className={on ? "is-on" : ""}
                  aria-pressed={on}
                  onClick={() => toggleMulti(id)}
                >
                  {serviceName(id, lang)}
                </button>
              );
            })}
          </div>
          {errors.multipleServices && <p className="inq-error" role="alert">{errors.multipleServices}</p>}
        </div>
      )}

      {effective.length > 0 && (
        <p className="inq-selected-note">
          {tt(wizardText.selectedCount, lang).replace("{count}", effective.length)}
        </p>
      )}
      {errors.services && <p className="inq-error inq-block-error" role="alert">{errors.services}</p>}
    </div>
  );
}

/* ---------- Dynamic field renderer ---------- */
function DynamicField({ serviceId, field, data, setData, errors }) {
  const { lang } = useLanguage();
  const value = (data.details?.[serviceId]?.[field.id]) || "";
  const error = errors[`${serviceId}.${field.id}`];
  const id = `inq-${serviceId}-${field.id}`;

  function setValue(next) {
    setData((prev) => ({
      ...prev,
      details: {
        ...prev.details,
        [serviceId]: { ...(prev.details?.[serviceId] || {}), [field.id]: next },
      },
    }));
  }

  const describedBy = error ? `${id}-error` : undefined;

  let control;
  if (field.type === "select") {
    control = (
      <select
        id={id}
        className="inq-input"
        value={value}
        aria-invalid={Boolean(error)}
        aria-describedby={describedBy}
        onChange={(e) => setValue(e.target.value)}
      >
        <option value="">—</option>
        {(field.options || []).map((option) => (
          // Canonical English value on the wire, translated label on screen.
          <option key={tt(option, "en")} value={tt(option, "en")}>{tt(option, lang)}</option>
        ))}
      </select>
    );
  } else if (field.type === "textarea") {
    control = (
      <textarea
        id={id}
        className="inq-input"
        rows="3"
        maxLength="1600"
        placeholder={tt(field.placeholder, lang)}
        value={value}
        aria-invalid={Boolean(error)}
        aria-describedby={describedBy}
        onChange={(e) => setValue(e.target.value)}
      />
    );
  } else {
    control = (
      <input
        id={id}
        className="inq-input"
        type={field.type === "url" ? "url" : "text"}
        maxLength="500"
        placeholder={tt(field.placeholder, lang)}
        value={value}
        aria-invalid={Boolean(error)}
        aria-describedby={describedBy}
        onChange={(e) => setValue(e.target.value)}
      />
    );
  }

  return <Field id={id} label={field.label} required={field.required} error={error}>{control}</Field>;
}

/* ---------- 2. Project details (dynamic per service) ---------- */
export function DetailsStep({ data, setData, errors }) {
  const { lang } = useLanguage();
  const p = data.project;
  const services = getEffectiveServices(data);
  const set = (patch) => setData((prev) => ({ ...prev, project: { ...prev.project, ...patch } }));

  return (
    <div>
      <StepHeading
        eyebrow={wizardText.stepDetails}
        title={wizardText.detailHeading}
        description={wizardText.detailDesc}
      />

      <div className="inq-fields-stack">
        <Field id="inq-description" label={wizardText.description} error={errors.description}>
          <textarea
            id="inq-description"
            className="inq-input"
            rows="3"
            maxLength="1600"
            placeholder={tt(wizardText.descriptionPlaceholder, lang)}
            value={p.description}
            aria-invalid={Boolean(errors.description)}
            aria-describedby={errors.description ? "inq-description-error" : undefined}
            onChange={(e) => set({ description: e.target.value })}
          />
        </Field>
        <Field id="inq-goal" label={wizardText.goal}>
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
        <Field id="inq-reference" label={wizardText.reference}>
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
        <Field id="inq-start" label={wizardText.start} error={errors.start}>
          <input
            id="inq-start"
            className="inq-input"
            type="date"
            min={localDateValue()}
            max={`${new Date().getFullYear() + 10}-12-31`}
            value={normalizeDateValue(p.start)}
            aria-invalid={Boolean(errors.start)}
            aria-describedby={errors.start ? "inq-start-error" : undefined}
            onChange={(e) => set({ start: normalizeDateValue(e.target.value) })}
          />
        </Field>
        <Field id="inq-budget" label={wizardText.budget}>
          <input
            id="inq-budget"
            className="inq-input"
            type="text"
            maxLength="120"
            placeholder={tt(wizardText.budgetPlaceholder, lang)}
            value={p.budget || ""}
            onChange={(e) => set({ budget: e.target.value })}
          />
        </Field>
        <Field id="inq-deadline" label={wizardText.deadline} error={errors.deadline}>
          <input
            id="inq-deadline"
            className="inq-input"
            type="date"
            min={localDateValue()}
            max={`${new Date().getFullYear() + 10}-12-31`}
            value={normalizeDateValue(p.deadline)}
            aria-invalid={Boolean(errors.deadline)}
            aria-describedby={errors.deadline ? "inq-deadline-error" : undefined}
            onChange={(e) => set({ deadline: normalizeDateValue(e.target.value) })}
          />
        </Field>
      </div>

      {services.length > 0 && (
        <div className="inq-question-group">
          <h3>{tt(wizardText.serviceQuestionsTitle, lang)}</h3>
          {services.map((id, index) => (
            <details key={id} className="inq-dynamic-service" open={services.length === 1 || index === 0}>
              <summary>
                <span className="inq-dynamic-title">{serviceName(id, lang)}</span>
              </summary>
              <div className="inq-dynamic-body inq-fields-stack">
                {(questionSets[id] || []).map((field) => (
                  <DynamicField
                    key={field.id}
                    serviceId={id}
                    field={field}
                    data={data}
                    setData={setData}
                    errors={errors}
                  />
                ))}
              </div>
            </details>
          ))}
        </div>
      )}
    </div>
  );
}

/* ---------- 3. Contact + review ---------- */
export function ContactStep({ data, setData, errors }) {
  const { lang } = useLanguage();
  const c = data.contact;
  const set = (patch) => setData((prev) => ({ ...prev, contact: { ...prev.contact, ...patch } }));
  const phone = c.phone || c.whatsapp || "";

  return (
    <div>
      <StepHeading
        eyebrow={wizardText.stepContact}
        title={wizardText.contactHeading}
        description={wizardText.contactDesc}
      />
      <p className="inq-hint inq-hint-lead">{tt(wizardText.emailOrWhatsapp, lang)}</p>
      <div className="inq-grid-2">
        <Field id="inq-name" label={wizardText.fullName} required error={errors.name}>
          <input
            id="inq-name"
            className="inq-input"
            type="text"
            autoComplete="name"
            maxLength="100"
            value={c.name}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? "inq-name-error" : undefined}
            onChange={(e) => set({ name: e.target.value })}
          />
        </Field>
        <Field id="inq-country" label={wizardText.country}>
          <select
            id="inq-country"
            className="inq-input"
            value={c.country}
            onChange={(e) => set({ country: e.target.value })}
          >
            <option value="">—</option>
            {countries.map((country) => (
              <option key={tt(country, "en")} value={tt(country, "en")}>{tt(country, lang)}</option>
            ))}
          </select>
        </Field>
        <Field id="inq-email" label={wizardText.email} required error={errors.email}>
          <input
            id="inq-email"
            className="inq-input"
            type="email"
            autoComplete="email"
            maxLength="160"
            value={c.email}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "inq-email-error" : undefined}
            onChange={(e) => set({ email: e.target.value })}
          />
        </Field>
        <Field id="inq-phone" label={wizardText.phone} required error={errors.phone || errors.whatsapp}>
          <input
            id="inq-phone"
            className="inq-input"
            type="tel"
            autoComplete="tel"
            maxLength="60"
            placeholder="+251…"
            value={phone}
            aria-invalid={Boolean(errors.phone || errors.whatsapp)}
            aria-describedby={errors.phone || errors.whatsapp ? "inq-phone-error" : undefined}
            onChange={(e) => set({ phone: e.target.value, whatsapp: e.target.value })}
          />
        </Field>
        <Field id="inq-telegram" label={wizardText.telegramUsername} error={errors.telegram}>
          <input
            id="inq-telegram"
            className="inq-input"
            type="text"
            maxLength="40"
            placeholder="@username"
            value={c.telegram || ""}
            aria-invalid={Boolean(errors.telegram)}
            aria-describedby={errors.telegram ? "inq-telegram-error" : undefined}
            onChange={(e) => set({ telegram: e.target.value })}
          />
        </Field>
        <Field id="inq-instagram" label={wizardText.instagramUsername} error={errors.instagram}>
          <input
            id="inq-instagram"
            className="inq-input"
            type="text"
            maxLength="40"
            placeholder="@username"
            value={c.instagram || ""}
            aria-invalid={Boolean(errors.instagram)}
            aria-describedby={errors.instagram ? "inq-instagram-error" : undefined}
            onChange={(e) => set({ instagram: e.target.value })}
          />
        </Field>
      </div>
      {errors.contact && <p className="inq-error inq-block-error" role="alert">{errors.contact}</p>}
      <Summary data={data} />
    </div>
  );
}

/* ---------- Final review ---------- */
function Row({ label, value }) {
  const { lang } = useLanguage();
  return (
    <div className="inq-summary-row">
      <span>{label}</span>
      <strong>{value || tt(wizardText.notProvided, lang)}</strong>
    </div>
  );
}

function at(value) {
  const clean = String(value || "").trim().replace(/^@/, "");
  return clean ? `@${clean}` : "";
}

export function Summary({ data }) {
  const { lang } = useLanguage();
  const p = data.project;
  const c = data.contact;
  const services = getEffectiveServices(data);

  return (
    <section className="inq-summary inq-summary-final" aria-label={tt(wizardText.summaryTitle, lang)}>
      <header className="inq-summary-final-head">
        <h3>{tt(wizardText.summaryTitle, lang)}</h3>
      </header>

      <div className="inq-tags">
        {services.map((id) => <span key={id}>{serviceName(id, lang)}</span>)}
      </div>

      <Row label={tt(wizardText.fullName, lang)} value={c.name} />
      <Row label={tt(wizardText.email, lang)} value={c.email} />
      <Row label={tt(wizardText.phone, lang)} value={c.phone || c.whatsapp} />
      <Row label={tt(wizardText.telegramUsername, lang)} value={at(c.telegram)} />
      <Row label={tt(wizardText.instagramUsername, lang)} value={at(c.instagram)} />
      <Row label={tt(wizardText.country, lang)} value={c.country} />
      <Row label={tt(wizardText.summaryStart, lang)} value={normalizeDateValue(p.start)} />
      <Row label={tt(wizardText.deadline, lang)} value={normalizeDateValue(p.deadline)} />
      <Row label={tt(wizardText.budget, lang)} value={p.budget} />

      {services.map((id) => (
        <div className="inq-summary-group" key={id}>
          <h4>{serviceName(id, lang)}</h4>
          {(questionSets[id] || []).map((field) => (
            <Row key={field.id} label={tt(field.label, lang)} value={data.details?.[id]?.[field.id]} />
          ))}
        </div>
      ))}

      <div className="inq-summary-group">
        <h4>{tt(wizardText.summaryDescription, lang)}</h4>
        <Row label={tt(wizardText.summaryGoal, lang)} value={p.goal} />
        <Row label={tt(wizardText.summaryReference, lang)} value={p.reference} />
        <Row label={tt(wizardText.description, lang)} value={p.description} />
      </div>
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
