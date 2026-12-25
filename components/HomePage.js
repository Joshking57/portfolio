"use client";

import Link from "next/link";
import Portfolio from "./Portfolio";
import SocialLinks from "./SocialLinks";
import { useLanguage } from "./LanguageProvider";
import { localize } from "../data/i18n";
import { site as defaultSite } from "../data/site";

function pick(value, fallback = "") {
  return value === undefined || value === null || value === "" ? fallback : value;
}

export default function HomePage({ bundle }) {
  const { lang, t } = useLanguage();
  const content = bundle?.content || {};
  const hero = content.hero || {};
  const about = content.about || {};
  const contact = content.contact || {};
  const settings = content.settings || {};
  const services = bundle?.services || [];
  const skills = bundle?.skills || [];
  const experience = bundle?.experience || [];
  const testimonials = bundle?.testimonials || [];
  const resume = content.resume || {};

  const site = {
    ...defaultSite,
    name: pick(settings.siteName, defaultSite.name),
    logoText: pick(settings.logoText, defaultSite.logoText),
    location: pick(settings.location, defaultSite.location),
    locationAm: pick(settings.locationAm, defaultSite.locationAm),
    email: pick(contact.email, defaultSite.email),
    telegram: pick(contact.telegram, defaultSite.telegram),
    instagram: pick(contact.instagram, defaultSite.instagram),
    instagramUsername: pick(contact.instagramUsername, defaultSite.instagramUsername),
    youtube: Array.isArray(contact.youtube) && contact.youtube.length ? contact.youtube : defaultSite.youtube,
    headline: pick(hero.headline, defaultSite.headline),
    headlineAm: pick(hero.headlineAm, defaultSite.headlineAm),
    intro: pick(hero.intro, defaultSite.intro),
    introAm: pick(hero.introAm, defaultSite.introAm),
    bio: pick(about.bio, defaultSite.bio),
    bioAm: pick(about.bioAm, defaultSite.bioAm),
    tools: pick(about.tools, defaultSite.tools),
  };

  const panelItems = Array.isArray(hero.panelItems) && hero.panelItems.length
    ? hero.panelItems
    : [
        { en: t("service1"), am: t("service1") },
        { en: t("service2"), am: t("service2") },
        { en: t("service3"), am: t("service3") },
        { en: t("service4"), am: t("service4") },
      ];

  const aboutTitle = lang === "am" ? pick(about.titleAm, t("aboutMe")) : pick(about.title, t("aboutMe"));
  const contactTitle = lang === "am" ? pick(contact.titleAm, t("contactTitle")) : pick(contact.title, t("contactTitle"));
  const contactText = lang === "am" ? pick(contact.textAm, t("contactText")) : pick(contact.text, t("contactText"));
  const eyebrow = lang === "am" ? pick(hero.eyebrowAm, t("eyebrow")) : pick(hero.eyebrow, t("eyebrow"));
  const primaryCta = lang === "am" ? pick(hero.primaryCtaLabelAm, t("exploreWork")) : pick(hero.primaryCtaLabel, t("exploreWork"));
  const secondaryCta = lang === "am" ? pick(hero.secondaryCtaLabelAm, t("startProject")) : pick(hero.secondaryCtaLabel, t("startProject"));
  const panelLabel = lang === "am" ? pick(hero.panelLabelAm, t("whatICreate")) : pick(hero.panelLabel, t("whatICreate"));
  const panelFooterTitle = lang === "am" ? pick(hero.panelFooterTitleAm, t("oneVision")) : pick(hero.panelFooterTitle, t("oneVision"));
  const panelFooterSub = lang === "am" ? pick(hero.panelFooterSubAm, t("conceptToLaunch")) : pick(hero.panelFooterSub, t("conceptToLaunch"));

  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow"><span></span>{eyebrow}</p>
          <h1>{localize(site, lang, "headline")}</h1>
          <p className="lede">{localize(site, lang, "intro")}</p>
          <div className="hero-actions">
            <a className="hero-primary" href="/#portfolio">{primaryCta} <span aria-hidden="true">→</span></a>
            <Link className="hero-secondary" href="/inquiry">{secondaryCta}</Link>
          </div>
        </div>
        <aside className="hero-panel" aria-label={panelLabel}>
          <p className="panel-label">{panelLabel}</p>
          <ul>
            {panelItems.slice(0, 4).map((item, index) => (
              <li key={index}><span>{String(index + 1).padStart(2, "0")}</span> {lang === "am" ? pick(item.am, item.en) : pick(item.en, item.am)}</li>
            ))}
          </ul>
          <div className="panel-footer">
            <div>
              <strong>{panelFooterTitle}</strong>
              <small>{panelFooterSub}</small>
            </div>
            <img src="/logo.webp" alt="" className="panel-mark" />
          </div>
        </aside>
      </section>

      <Portfolio projects={bundle?.projects} />

      <section className="about" id="about">
        <h2>{aboutTitle}</h2>
        <div>
          {localize(site, lang, "bio").split("\n\n").filter(Boolean).map((paragraph, index) => (
            <p key={index}>{paragraph}</p>
          ))}
          {site.tools && <p>{t("tools")} {site.tools}</p>}
          {resume?.url && (
            <p><a className="mail" href={resume.url} target="_blank" rel="noopener noreferrer">{pick(resume.label, "Resume / CV")}</a></p>
          )}
        </div>
      </section>

      {services.length > 0 && (
        <section className="services" id="services">
          <div className="section-head">
            <p className="eyebrow"><span></span>{lang === "am" ? "አገልግሎቶች" : "Services"}</p>
            <h2>{lang === "am" ? "የምሰጣቸው አገልግሎቶች" : "What I can do for you"}</h2>
          </div>
          <div className="service-grid">
            {services.map((service) => (
              <article className="service-card" key={service.id || service.slug}>
                {service.image_url ? (
                  <img className="service-image" src={service.image_url} alt={service.name} loading="lazy" />
                ) : (
                  <div className="service-icon" aria-hidden="true">
                    <span>{(service.name || "S").slice(0, 1)}</span>
                  </div>
                )}
                <h3>{service.name}</h3>
                <p>{service.description}</p>
                {service.price_label && <p className="service-price">{service.price_label}</p>}
              </article>
            ))}
          </div>
        </section>
      )}

      {skills.length > 0 && (
        <section className="skills" id="skills">
          <div className="section-head">
            <p className="eyebrow"><span></span>{lang === "am" ? "ክህሎቶች" : "Skills"}</p>
            <h2>{lang === "am" ? "መሳሪያዎች እና ክህሎቶች" : "Tools & skills"}</h2>
          </div>
          <div className="skills-grid">
            {skills.map((skill) => (
              <div className="skill-card" key={skill.id}>
                <div className="skill-top">
                  <strong>{skill.name}</strong>
                  <span>{skill.level || ""}</span>
                </div>
                {skill.category && <p className="skill-cat">{skill.category}</p>}
                <div className="skill-bar"><span style={{ width: `${Math.max(0, Math.min(100, Number(skill.proficiency || 0)))}%` }} /></div>
              </div>
            ))}
          </div>
        </section>
      )}

      {experience.length > 0 && (
        <section className="experience" id="experience">
          <div className="section-head">
            <p className="eyebrow"><span></span>{lang === "am" ? "ልምድ" : "Experience"}</p>
            <h2>{lang === "am" ? "የሥራ ልምድ" : "Experience"}</h2>
          </div>
          <div className="experience-list">
            {experience.map((item) => (
              <article className="experience-card" key={item.id}>
                <div className="experience-meta">
                  <span className="experience-period">{item.period || ""}</span>
                  {item.company && <span className="experience-company">{item.company}</span>}
                </div>
                <h3>{item.role}</h3>
                {item.description && <p>{item.description}</p>}
              </article>
            ))}
          </div>
        </section>
      )}

      {testimonials.length > 0 && (
        <section className="testimonials" id="testimonials">
          <div className="section-head">
            <p className="eyebrow"><span></span>{lang === "am" ? "አስተያየቶች" : "Testimonials"}</p>
            <h2>{lang === "am" ? "ደንበኞች ምን ይላሉ" : "What clients say"}</h2>
          </div>
          <div className="testimonial-grid">
            {testimonials.map((item) => (
              <article className="testimonial-card" key={item.id}>
                <p className="testimonial-quote">“{item.quote}”</p>
                <div className="testimonial-person">
                  {item.avatar_url ? <img src={item.avatar_url} alt="" className="testimonial-avatar" /> : <div className="testimonial-avatar placeholder">{(item.name || "C").slice(0, 1)}</div>}
                  <div>
                    <strong>{item.name}</strong>
                    <span>{[item.role, item.company].filter(Boolean).join(", ")}</span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      <section className="pricing" id="pricing">
        <div className="pricing-card">
          <p className="eyebrow"><span></span>{t("pricingEyebrow")}</p>
          <h2>{t("pricingTitle")}</h2>
          <p>{t("pricingLine1")}</p>
          <p>{t("pricingLine2")}</p>
          <p className="pricing-close">{t("pricingLine3")}</p>
          <Link className="btn" href="/inquiry">{t("pricingCta")} <span aria-hidden="true">→</span></Link>
        </div>
      </section>

      <section className="contact" id="contact">
        <h2>{contactTitle}</h2>
        <p>{contactText}</p>
        <a className="btn" href={site.telegram} target="_blank" rel="noopener noreferrer">{t("messageTelegram")}</a>
        <a className="mail alt" href={`mailto:${site.email}`}>{t("orEmail", { email: site.email })}</a>
        <SocialLinks links={site} />
      </section>
    </>
  );
}
