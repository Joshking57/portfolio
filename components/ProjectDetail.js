"use client";

import Link from "next/link";
import Icon from "./Icon";
import { useLanguage } from "./LanguageProvider";
import { localize } from "../data/i18n";
import { categories } from "../data/projects";
import { embedUrl } from "../lib/youtube";

export default function ProjectDetail({ project }) {
  const { lang, t } = useLanguage();
  const k = categories[project.cat];
  const embed = embedUrl(project.video);
  const title = localize(project, lang, "title");
  const desc = localize(project, lang, "desc");
  const kindLabel = t(`kind${project.cat[0].toUpperCase()}${project.cat.slice(1)}`);

  return (
    <article className="detail" style={{ "--c": k.color }}>
      <Link className="back" href="/#portfolio">← {t("allWork")}</Link>
      <p className="kind">{kindLabel}</p>
      <h1 className="detail-title">{title}</h1>
      <p className="lede">{desc}</p>

      <div className="player">
        {embed ? (
          <iframe src={embed} title={title} allow="fullscreen; picture-in-picture" allowFullScreen loading="lazy" />
        ) : project.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={project.image} alt={title} />
        ) : (
          <div className="thumb big"><Icon cat={project.cat} /></div>
        )}
      </div>

      {project.url && (
        <a className="btn" href={project.url} target="_blank" rel="noopener noreferrer">{t("viewProject")}</a>
      )}
    </article>
  );
}
