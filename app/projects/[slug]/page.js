import { notFound } from "next/navigation";
import ProjectDetail from "../../../components/ProjectDetail";
import { getProjectBySlug, getPublicProjects } from "../../../lib/public-data";
import { site } from "../../../data/site";

export const revalidate = 60;

export async function generateStaticParams() {
  const projects = await getPublicProjects();
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const p = await getProjectBySlug(slug);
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
  const p = await getProjectBySlug(slug);
  if (!p) notFound();

  return <ProjectDetail project={p} />;
}