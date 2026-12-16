"use client";
import Link from "next/link";
import Icon from "./Icon";
import { useLanguage } from "./LanguageProvider";
import { localize } from "../data/i18n";
import { categories } from "../data/projects";
import { thumbUrl } from "../lib/youtube";

export default function ProjectCard({ project }) {
  const k = categories[project.cat];
  const { lang, t } = useLanguage();
  const img = project.image || thumbUrl(project.video);
  const kindLabel = t(`kind${project.cat[0].toUpperCase()}${project.cat.slice(1)}`);

  return (
    <Link href={`/projects/${project.slug}`} className="card" style={{ "--c": k.color }}>
      <div className="thumb">
        {img ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={img} alt="" loading="lazy" onError={(e) => (e.currentTarget.style.display = "none")} />
        ) : (
          <Icon cat={project.cat} />
        )}
        {project.video && <span className="watch">{t("watchVideo")}</span>}
      </div>
      <div className="body">
        <p className="kind">{kindLabel}</p>
        <h3>{localize(project, lang, "title")}</h3>
        <p>{localize(project, lang, "desc")}</p>
      </div>
    </Link>
  );
}
