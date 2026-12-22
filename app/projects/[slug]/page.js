import { notFound } from "next/navigation";
import ProjectDetail from "../../../components/ProjectDetail";
import { projects } from "../../../data/projects";
import { site } from "../../../data/site";

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const p = projects.find((x) => x.slug === slug);
  return p
    ? {
        title: p.title,
        description: p.desc,
        alternates: { canonical: `/projects/${p.slug}` },
        openGraph: {
          title: `${p.title} | ${site.name}`,
          description: p.desc,
          url: `/projects/${p.slug}`,
        },
      }
    : {};
}

export default async function ProjectPage({ params }) {
  const { slug } = await params;
  const p = projects.find((x) => x.slug === slug);
  if (!p) notFound();

  return <ProjectDetail project={p} />;
}
