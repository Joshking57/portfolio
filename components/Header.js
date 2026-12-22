"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { site } from "../data/site";
import { useLanguage } from "./LanguageProvider";
import ThemeToggle from "./ThemeToggle";
import LanguageSwitcher from "./LanguageSwitcher";

const NAV_ITEMS = [
  { href: "/#portfolio", key: "navWork" },
  { href: "/#about", key: "navAbout" },
  { href: "/#pricing", key: "navPricing" },
  { href: "/#contact", key: "navContact" },
];

export default function Header() {
  const { t } = useLanguage();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);
  const toggleRef = useRef(null);
  const pathname = usePathname();

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;

    function onPointerDown(event) {
      const target = event.target;
      if (menuRef.current?.contains(target) || toggleRef.current?.contains(target)) return;
      setMenuOpen(false);
    }

    function onKeyDown(event) {
      if (event.key === "Escape") {
        setMenuOpen(false);
        toggleRef.current?.focus();
      }
    }

    function onResize() {
      if (window.innerWidth > 960) setMenuOpen(false);
    }

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    window.addEventListener("resize", onResize);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", onResize);
    };
  }, [menuOpen]);

  return (
    <header>
      <Link className="logo" href="/" aria-label={t("homeAria", { name: site.logoText })}>
        <img src="/logo.webp" alt="" className="logo-mark" aria-hidden="true" />
        <span className="logo-name">{site.logoText}</span>
      </Link>
      <nav className="nav" aria-label={t("mainNav")}>
        {NAV_ITEMS.map((item) => (
          <a key={item.href} href={item.href}>{t(item.key)}</a>
        ))}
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
        <button
          ref={toggleRef}
          type="button"
          className={`nav-toggle${menuOpen ? " is-open" : ""}`}
          aria-label={menuOpen ? t("closeMenu") : t("navMenu")}
          aria-expanded={menuOpen}
          aria-controls="mobile-nav"
          onClick={() => setMenuOpen((open) => !open)}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            {menuOpen ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
          </svg>
        </button>
      </div>
      {menuOpen && (
        <nav className="mobile-nav" id="mobile-nav" ref={menuRef} aria-label={t("mainNav")}>
          {NAV_ITEMS.map((item) => (
            <a key={item.href} href={item.href} onClick={() => setMenuOpen(false)}>
              {t(item.key)} <span aria-hidden="true">↗</span>
            </a>
          ))}
          <a
            className="mobile-nav-cta"
            href="/inquiry"
            onClick={() => setMenuOpen(false)}
          >
            {t("startProject")} <span aria-hidden="true">↗</span>
          </a>
        </nav>
      )}
    </header>
  );
}
