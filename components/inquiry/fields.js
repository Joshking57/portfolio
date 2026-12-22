"use client";

import { useLanguage } from "../LanguageProvider";
import { tt, wizardText } from "../../data/inquiry";

export function Field({ label, required, error, children, hint, id }) {
  const { lang } = useLanguage();
  return (
    <label className={`inq-field${error ? " is-error" : ""}`}>
      <span className="inq-label">
        {tt(label, lang)}
        {required && <em aria-label={tt(wizardText.required, lang)}>*</em>}
      </span>
      {children}
      {hint && <span className="inq-hint" id={id ? `${id}-hint` : undefined}>{tt(hint, lang)}</span>}
      {error && <span className="inq-error" id={id ? `${id}-error` : undefined} role="alert">{error}</span>}
    </label>
  );
}

export function StepHeading({ eyebrow, title, description }) {
  const { lang } = useLanguage();
  return (
    <div className="inq-step-heading">
      {eyebrow && <p className="inq-eyebrow">{tt(eyebrow, lang)}</p>}
      <h2>{tt(title, lang)}</h2>
      {description && <p className="inq-step-desc">{tt(description, lang)}</p>}
    </div>
  );
}

export function Progress({ step, onJump }) {
  const { lang } = useLanguage();
  const labels = [wizardText.stepService, wizardText.stepDetails, wizardText.stepContact];
  return (
    <ol className="inq-progress" aria-label={tt(wizardText.progress, lang)}>
      {labels.map((label, index) => (
        <li key={index} className={index === step ? "is-active" : index < step ? "is-done" : ""}>
          <button
            type="button"
            disabled={index > step}
            aria-current={index === step ? "step" : undefined}
            onClick={() => index < step && onJump(index)}
          >
            <span className="inq-progress-dot">{index < step ? "✓" : index + 1}</span>
            <span className="inq-progress-label">{tt(label, lang)}</span>
          </button>
        </li>
      ))}
    </ol>
  );
}
