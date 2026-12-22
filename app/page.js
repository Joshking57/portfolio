"use client";

import Link from "next/link";
import Portfolio from "../components/Portfolio";
import SocialLinks from "../components/SocialLinks";
import { useLanguage } from "../components/LanguageProvider";
import { localize } from "../data/i18n";
import { site } from "../data/site";

export default function Home() {
  const { lang, t } = useLanguage();

  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow"><span></span>{t("eyebrow")}</p>
          <h1>{localize(site, lang, "headline")}</h1>
          <p className="lede">{localize(site, lang, "intro")}</p>
          <div className="hero-actions">
            <a className="hero-primary" href="/#portfolio">{t("exploreWork")} <span aria-hidden="true">↗</span></a>
            <Link className="hero-secondary" href="/inquiry">{t("startProject")}</Link>
          </div>
        </div>
        <aside className="hero-panel" aria-label={t("whatICreate")}>
          <p className="panel-label">{t("whatICreate")}</p>
          <ul>
            <li><span>01</span> {t("service1")}</li>
            <li><span>02</span> {t("service2")}</li>
            <li><span>03</span> {t("service3")}</li>
            <li><span>04</span> {t("service4")}</li>
          </ul>
          <div className="panel-footer">
            <div>
              <strong>{t("oneVision")}</strong>
              <small>{t("conceptToLaunch")}</small>
            </div>
            <img src="/logo.webp" alt="" className="panel-mark" />
          </div>
        </aside>
      </section>

      <Portfolio />

      <section className="about" id="about">
        <h2>{t("aboutMe")}</h2>
        <div>
          {localize(site, lang, "bio").split("\n\n").map((paragraph, index) => (
            <p key={index}>{paragraph}</p>
          ))}
          {site.tools && <p>{t("tools")} {site.tools}</p>}
        </div>
      </section>

      <section className="pricing" id="pricing">
        <div className="pricing-card">
          <p className="eyebrow"><span></span>{t("pricingEyebrow")}</p>
          <h2>{t("pricingTitle")}</h2>
          <p>{t("pricingLine1")}</p>
          <p>{t("pricingLine2")}</p>
          <p className="pricing-close">{t("pricingLine3")}</p>
          <Link className="btn" href="/inquiry">{t("pricingCta")} <span aria-hidden="true">↗</span></Link>
        </div>
      </section>

      <section className="contact" id="contact">
        <h2>{t("contactTitle")}</h2>
        <p>{t("contactText")}</p>
        <a className="btn" href={site.telegram} target="_blank" rel="noopener noreferrer">{t("messageTelegram")}</a>
        <a className="mail alt" href={`mailto:${site.email}`}>{t("orEmail", { email: site.email })}</a>
        <SocialLinks />
      </section>
    </>
  );
}
