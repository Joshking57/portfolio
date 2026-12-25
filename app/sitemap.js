import { getPublicProjects } from "../lib/public-data";

const BASE = "https://yosef-editor.vercel.app";

export default async function sitemap() {
  const now = new Date();
  const projects = await getPublicProjects();
  return [
    { url: BASE, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${BASE}/inquiry`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    ...projects.map((p) => ({
      url: `${BASE}/projects/${p.slug}`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.7,
    })),
  ];
}
