"use client";

import { useEffect, useState } from "react";
import { useLanguage } from "./LanguageProvider";

export default function ThemeToggle() {
  const [theme, setTheme] = useState("dark");
  const { t } = useLanguage();

  useEffect(() => {
    setTheme(document.documentElement.dataset.theme || "dark");
  }, []);

  function chooseTheme(nextTheme) {
    document.documentElement.dataset.theme = nextTheme;
    localStorage.setItem("theme", nextTheme);
    setTheme(nextTheme);
  }

  return (
    <div className="theme-switch" role="group" aria-label={t("theme")}>
      <button
        type="button"
        className={`theme-option${theme === "light" ? " is-active" : ""}`}
        aria-pressed={theme === "light"}
        aria-label={t("light")}
        title={t("light")}
        onClick={() => chooseTheme("light")}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.93 4.93l1.42 1.42M17.65 17.65l1.42 1.42M2 12h2M20 12h2M4.93 19.07l1.42-1.42M17.65 6.35l1.42-1.42" />
        </svg>
        <span>{t("light")}</span>
      </button>
      <button
        type="button"
        className={`theme-option${theme === "dark" ? " is-active" : ""}`}
        aria-pressed={theme === "dark"}
        aria-label={t("dark")}
        title={t("dark")}
        onClick={() => chooseTheme("dark")}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <path d="M20.1 15.2A8.5 8.5 0 0 1 8.8 3.9 8.5 8.5 0 1 0 20.1 15.2Z" />
        </svg>
        <span>{t("dark")}</span>
      </button>
    </div>
  );
}
