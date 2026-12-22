"use client";

import Image from "next/image";
import Link from "next/link";
import Icon from "./Icon";
import { useLanguage } from "./LanguageProvider";
import { localize } from "../data/i18n";
import { categories } from "../data/projects";
import { thumbUrl } from "../lib/youtube";

const CARD_SIZES = "(max-width: 600px) 100vw, (max-width: 1000px) 50vw, 350px";

export default function ProjectCard({ project }) {
  const k = categories[project.cat];
  const { lang, t } = useLanguage();
  const img = project.image || thumbUrl(project.video);
  const kindLabel = t(`kind${project.cat[0].toUpperCase()}${project.cat.slice(1)}`);

  return (
    <Link href={`/projects/${project.slug}`} className="card" style={{ "--c": k.color }}>
      <div className="thumb">
        {img ? (
          <Image
            src={img}
            alt=""
            fill
            sizes={CARD_SIZES}
            loading="lazy"
            quality={80}
            onError={(e) => { e.currentTarget.style.display = "none"; }}
          />
        ) : (
          <Icon cat={project.cat} />
        )}
        {project.video && <span className="watch">{t("watchVideo")}</span>}
      </div>
      <div className="body">
        <p className="kind">
          {kindLabel}
          {project.concept && <span className="kind-concept"> · {t("kindConcept")}</span>}
        </p>
        <h3>{localize(project, lang, "title")}</h3>
        <p>{localize(project, lang, "desc")}</p>
      </div>
    </Link>
  );
}
