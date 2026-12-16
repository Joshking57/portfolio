"use client";

import { useLanguage } from "./LanguageProvider";
import { languages } from "../data/i18n";

export default function LanguageSwitcher() {
  const { lang, setLang, t } = useLanguage();

  return (
    <div className="lang-switch" role="group" aria-label={t("language")}>
      {languages.map((l) => (
        <button
          key={l.code}
          type="button"
          className={`lang-option${lang === l.code ? " is-active" : ""}`}
          aria-pressed={lang === l.code}
          aria-label={l.label}
          title={l.label}
          onClick={() => setLang(l.code)}
        >
          {l.short}
        </button>
      ))}
    </div>
  );
}
