"use client";

import Link from "next/link";
import { site } from "../data/site";
import { useLanguage } from "./LanguageProvider";
import ThemeToggle from "./ThemeToggle";
import LanguageSwitcher from "./LanguageSwitcher";

export default function Header() {
  const { t } = useLanguage();

  return (
    <header>
      <Link className="logo" href="/" aria-label={t("homeAria", { name: site.logoText })}>
        <img src="/images/icon.webp" alt="" className="logo-mark" aria-hidden="true" />
        <span className="logo-name">{site.logoText}</span>
      </Link>
      <nav className="nav" aria-label={t("mainNav")}>
        <a href="/#portfolio">{t("navWork")}</a>
        <a href="/#about">{t("navAbout")}</a>
        <a href="/#contact">{t("navContact")}</a>
      </nav>
      <div className="header-actions">
        <LanguageSwitcher />
        <ThemeToggle />
        <a
          className="header-cta"
          href={site.telegram}
          target="_blank"
          rel="noopener noreferrer"
        >
          <span className="availability-dot" aria-hidden="true"></span>
          {t("letsTalk")}
          <span aria-hidden="true">↗</span>
        </a>
      </div>
    </header>
  );
}
