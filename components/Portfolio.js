"use client";
import { useState } from "react";
import ProjectCard from "./ProjectCard";
import { useLanguage } from "./LanguageProvider";
import { categories, projects } from "../data/projects";

export default function Portfolio() {
  const [current, setCurrent] = useState("all");
  const { lang, t } = useLanguage();
  const list = projects.filter((p) => current === "all" || p.cat === current);
  const catLabel = (key) =>
    key === "all" ? t("catAll") : t(`cat${key[0].toUpperCase()}${key.slice(1)}`);
  const countText =
    current === "all"
      ? t("showingAll", { count: list.length })
      : t("showingCat", { count: list.length, label: catLabel(current) });

  return (
    <section id="portfolio">
      <p className="ask" id="ask">{t("ask")}</p>
      <ul className="chips" aria-labelledby="ask">
        {Object.entries(categories).map(([key, c]) => (
          <li key={key}>
            <button
              type="button"
              className="chip"
              aria-pressed={key === current}
              style={{ "--c": c.color || "var(--ink)" }}
              onClick={() => setCurrent(key)}
            >
              {key !== "all" && <i />}
              {catLabel(key)}
            </button>
          </li>
        ))}
      </ul>
      <p className="count" aria-live="polite">{countText}</p>
      <div className="grid">
        {list.map((p) => (
          <ProjectCard key={p.slug} project={p} />
        ))}
      </div>
    </section>
  );
}
