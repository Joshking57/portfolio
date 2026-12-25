"use client";

import { useEffect, useRef, useState } from "react";
import { useLanguage } from "./LanguageProvider";
import { site as defaultSite } from "../data/site";

function TelegramIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M21.8 3.3 18.9 20.1c-.2 1-.8 1.3-1.6.8l-4.5-3.3-2.2 2.1c-.2.2-.5.5-.9.5l.3-4.5 8.2-7.4c.4-.3-.1-.5-.6-.2L6.4 14.3 2.5 13c-1-.3-1-1 .2-1.5l17.6-6.8c.8-.3 1.5.2 1.5 1.6Z" />
    </svg>
  );
}

function InstagramIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" fill="none" stroke="currentColor" strokeWidth="2" />
      <circle cx="12" cy="12" r="4.2" fill="none" stroke="currentColor" strokeWidth="2" />
      <circle cx="17.6" cy="6.4" r="1.2" fill="currentColor" />
    </svg>
  );
}

function YouTubeIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M23 12s0-3.4-.4-5c-.2-.9-.9-1.6-1.8-1.8C19.2 4.8 12 4.8 12 4.8s-7.2 0-8.8.4c-.9.2-1.6.9-1.8 1.8C1 8.6 1 12 1 12s0 3.4.4 5c.2.9.9 1.6 1.8 1.8 1.6.4 8.8.4 8.8.4s7.2 0 8.8-.4c.9-.2 1.6-.9 1.8-1.8.4-1.6.4-5 .4-5ZM9.8 15.5v-7l6.2 3.5-6.2 3.5Z" />
    </svg>
  );
}

export default function SocialLinks({ links }) {
  const site = { ...defaultSite, ...(links || {}) };
  const youtube = Array.isArray(site.youtube) && site.youtube.length ? site.youtube : defaultSite.youtube;
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);
  const triggerRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    function onPointerDown(event) {
      if (!menuRef.current?.contains(event.target)) setOpen(false);
    }
    function onKeyDown(event) {
      if (event.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    }
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <ul className="links social-links">
      <li>
        <a
          className="social-link"
          href={site.telegram}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Telegram"
          title="Telegram"
        >
          <TelegramIcon />
        </a>
      </li>
      <li>
        <a
          className="social-link"
          href={site.instagram}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Instagram"
          title="Instagram"
        >
          <InstagramIcon />
        </a>
      </li>
      <li className="social-dropdown" ref={menuRef}>
        <button
          ref={triggerRef}
          type="button"
          className="social-link"
          aria-haspopup="true"
          aria-expanded={open}
          aria-controls="youtube-channels-menu"
          aria-label={t("youtubeChannels")}
          title={t("youtubeChannels")}
          onClick={() => setOpen((v) => !v)}
        >
          <YouTubeIcon />
        </button>
        {open && (
          <div className="social-menu" id="youtube-channels-menu">
            {youtube.map((y) => (
              <a key={y.url} href={y.url} target="_blank" rel="noopener noreferrer" onClick={() => setOpen(false)}>
                {y.label}
              </a>
            ))}
          </div>
        )}
      </li>
    </ul>
  );
}
