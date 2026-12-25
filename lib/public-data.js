import { projects as defaultProjects, categories } from "../data/projects";
import { site as defaultSite } from "../data/site";
import { isSupabaseAdminConfigured } from "./supabase/env";
import { createAdminClient } from "./supabase/admin";
import { createPublicClient } from "./supabase/public";

export { categories };

export const defaultServices = [
  {
    id: "service-video-editing",
    slug: "video-editing",
    name: "Video Editing",
    description: "Short-form and long-form editing, cinematic storytelling, subtitles, color, and delivery-ready exports.",
    price_label: "Custom quote",
    image_url: "",
    sort_order: 1,
    is_visible: true,
  },
  {
    id: "service-graphic-design",
    slug: "graphic-design",
    name: "Graphic Design",
    description: "Brand visuals, posters, thumbnails, packaging, and polished marketing materials.",
    price_label: "Custom quote",
    image_url: "",
    sort_order: 2,
    is_visible: true,
  },
  {
    id: "service-mobile-app-development",
    slug: "mobile-app-development",
    name: "Mobile App Development",
    description: "Android and iOS app experiences built with clean UI and practical functionality.",
    price_label: "Custom quote",
    image_url: "",
    sort_order: 3,
    is_visible: true,
  },
  {
    id: "service-website-development",
    slug: "website-development",
    name: "Website Development",
    description: "Fast, responsive websites and web apps that represent your brand professionally.",
    price_label: "Custom quote",
    image_url: "",
    sort_order: 4,
    is_visible: true,
  },
  {
    id: "service-social-media-management",
    slug: "social-media-management",
    name: "Social Media Management",
    description: "Content planning, channel growth support, and consistent social presence.",
    price_label: "Custom quote",
    image_url: "",
    sort_order: 5,
    is_visible: true,
  },
];

export const defaultSiteSettings = {
  hero: {
    eyebrow: "Video, Design, Apps, Web & Social",
    eyebrowAm: "ቪዲዮ፣ ዲዛይን፣ መተግበሪያ፣ ድር እና ማህበራዊ ሚዲያ",
    headline: defaultSite.headline,
    headlineAm: defaultSite.headlineAm,
    intro: defaultSite.intro,
    introAm: defaultSite.introAm,
    primaryCtaLabel: "Explore my work",
    primaryCtaLabelAm: "ስራዎቼን ይመልከቱ",
    secondaryCtaLabel: "Start a project",
    secondaryCtaLabelAm: "ፕሮጀክት ይጀምሩ",
    panelLabel: "What I create",
    panelLabelAm: "የማዘጋጃቸው",
    panelItems: [
      { en: "Video editing", am: "የቪዲዮ ኤዲቲንግ" },
      { en: "Graphic design & branding", am: "ግራፊክ ዲዛይን እና ብራንዲንግ" },
      { en: "iOS & Android apps", am: "iOS እና Android መተግበሪያዎች" },
      { en: "Websites & web apps", am: "ድር ጣቢያዎች እና ድር መተግበሪያዎች" },
    ],
    panelFooterTitle: "One vision. Complete delivery.",
    panelFooterTitleAm: "አንድ ራዕይ። ሙሉ አቅርቦት።",
    panelFooterSub: "From concept to launch",
    panelFooterSubAm: "ከሃሳብ እስከ ማስጀመር",
  },
  about: {
    title: "About me",
    titleAm: "ስለ እኔ",
    bio: defaultSite.bio,
    bioAm: defaultSite.bioAm,
    tools: defaultSite.tools || "",
    toolsAm: "",
  },
  contact: {
    title: "Let's work together",
    titleAm: "አብረን እንስራ",
    text: "Have a project in mind, or just want to say hi? I'd love to hear from you.",
    textAm: "ፕሮጀክት አለዎት ወይስ ሰላም ማለት ይፈልጋሉ? መስማት ደስ ይለኛል።",
    email: defaultSite.email,
    telegram: defaultSite.telegram,
    instagram: defaultSite.instagram,
    instagramUsername: defaultSite.instagramUsername || "jooohits",
    youtube: defaultSite.youtube || [],
  },
  socials: {
    telegram: defaultSite.telegram,
    instagram: defaultSite.instagram,
    youtube: defaultSite.youtube || [],
    tiktok: "",
    facebook: "",
    linkedin: "",
  },
  resume: {
    label: "Resume / CV",
    url: "",
    summary: "",
  },
  settings: {
    siteName: defaultSite.name,
    logoText: defaultSite.logoText,
    location: defaultSite.location,
    locationAm: defaultSite.locationAm,
  },
};

function normalizeProject(row) {
  return {
    id: row.id,
    slug: row.slug,
    cat: row.category,
    title: row.title,
    titleAm: row.title_am || "",
    desc: row.description || "",
    descAm: row.description_am || "",
    video: row.video_url || "",
    image: row.image_url || "",
    url: row.project_url || "",
    github: row.github_url || "",
    technologies: row.technologies || [],
    concept: Boolean(row.is_concept),
    featured: Boolean(row.is_featured),
    published: row.is_published !== false,
    sortOrder: row.sort_order ?? 0,
  };
}

async function getAdmin() {
  // Prefer the publishable-key RLS client for public reads; use the secret
  // key only when configured. RLS returns published/visible rows to anon.
  try {
    if (isSupabaseAdminConfigured()) return createAdminClient();
    return createPublicClient();
  } catch {
    try {
      return createPublicClient();
    } catch {
      return null;
    }
  }
}

export async function getPublicProjects() {
  const admin = await getAdmin();
  if (!admin) return defaultProjects.map((p) => ({ ...p, published: true }));
  const { data, error } = await admin
    .from("projects")
    .select("*")
    .eq("is_published", true)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });
  if (error || !data) return defaultProjects.map((p) => ({ ...p, published: true }));
  return data.map(normalizeProject);
}

export async function getProjectBySlug(slug) {
  const admin = await getAdmin();
  if (!admin) return defaultProjects.find((p) => p.slug === slug) || null;
  const { data, error } = await admin
    .from("projects")
    .select("*")
    .eq("slug", slug)
    .eq("is_published", true)
    .maybeSingle();
  if (error || !data) return defaultProjects.find((p) => p.slug === slug) || null;
  return normalizeProject(data);
}

export async function getPublicServices() {
  const admin = await getAdmin();
  if (!admin) return defaultServices;
  const { data, error } = await admin
    .from("services")
    .select("*")
    .eq("is_visible", true)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });
  if (error || !data?.length) return defaultServices;
  return data;
}

export async function getSiteContent() {
  const admin = await getAdmin();
  if (!admin) return defaultSiteSettings;
  const { data, error } = await admin.from("site_content").select("key, value");
  if (error || !data) return defaultSiteSettings;
  const merged = structuredClone(defaultSiteSettings);
  for (const row of data) {
    if (row?.key && row.value && typeof row.value === "object") {
      merged[row.key] = { ...(merged[row.key] || {}), ...row.value };
    }
  }
  return merged;
}

export async function getPublicSkills() {
  const admin = await getAdmin();
  if (!admin) return [];
  const { data } = await admin.from("skills").select("*").eq("is_visible", true).order("sort_order", { ascending: true });
  return data || [];
}

export async function getPublicExperience() {
  const admin = await getAdmin();
  if (!admin) return [];
  const { data } = await admin.from("experience").select("*").eq("is_visible", true).order("sort_order", { ascending: true });
  return data || [];
}

export async function getPublicTestimonials() {
  const admin = await getAdmin();
  if (!admin) return [];
  const { data } = await admin.from("testimonials").select("*").eq("is_visible", true).order("sort_order", { ascending: true });
  return data || [];
}

export async function getPublicSiteBundle() {
  const [projects, services, content, skills, experience, testimonials] = await Promise.all([
    getPublicProjects(),
    getPublicServices(),
    getSiteContent(),
    getPublicSkills(),
    getPublicExperience(),
    getPublicTestimonials(),
  ]);
  return { projects, services, content, skills, experience, testimonials };
}
