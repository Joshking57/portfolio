"use client";

import Link from "next/link";
import { useLanguage } from "../components/LanguageProvider";

export default function NotFound() {
  const { t } = useLanguage();

  return (
    <section className="hero">
      <h1>{t("notFoundTitle")}</h1>
      <p className="lede">{t("notFoundText")}</p>
      <Link className="btn" href="/">{t("backToWork")}</Link>
    </section>
  );
}
