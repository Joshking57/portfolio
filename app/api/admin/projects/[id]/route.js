import { NextResponse } from "next/server";
import { requireAdminUser } from "../../../../../lib/admin-auth";

export const runtime = "nodejs";

function slugify(value = "") {
  return String(value).toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80);
}
function clean(value, max = 500) {
  const text = String(value ?? "").trim();
  return text.length > max ? text.slice(0, max) : text;
}

export async function GET(_request, { params }) {
  try {
    const { id } = await params;
    const { supabaseAdmin } = await requireAdminUser();
    const { data, error } = await supabaseAdmin.from("projects").select("*").eq("id", id).single();
    if (error) throw error;
    return NextResponse.json({ project: data });
  } catch (error) {
    return NextResponse.json({ error: error?.message || "Failed to load project" }, { status: error?.status || 500 });
  }
}

export async function PUT(request, { params }) {
  try {
    const { id } = await params;
    const { supabaseAdmin } = await requireAdminUser();
    const body = await request.json();
    const title = clean(body.title, 160);
    if (!title) return NextResponse.json({ error: "Title is required." }, { status: 400 });
    const slug = slugify(body.slug || title);
    if (!slug) return NextResponse.json({ error: "A valid slug is required." }, { status: 400 });

    const payload = {
      title,
      slug,
      category: clean(body.category, 40) || "web",
      description: clean(body.description, 2000),
      title_am: clean(body.title_am, 160) || null,
      description_am: clean(body.description_am, 2000) || null,
      image_url: clean(body.image_url, 1000) || null,
      video_url: clean(body.video_url, 1000) || null,
      project_url: clean(body.project_url, 1000) || null,
      github_url: clean(body.github_url, 1000) || null,
      technologies: Array.isArray(body.technologies)
        ? body.technologies.map((t) => clean(t, 40)).filter(Boolean).slice(0, 30)
        : String(body.technologies || "").split(",").map((t) => clean(t, 40)).filter(Boolean).slice(0, 30),
      is_concept: Boolean(body.is_concept),
      is_featured: Boolean(body.is_featured),
      is_published: body.is_published !== false,
      sort_order: Number.isFinite(Number(body.sort_order)) ? Number(body.sort_order) : 0,
      updated_at: new Date().toISOString(),
    };

    const { data, error } = await supabaseAdmin.from("projects").update(payload).eq("id", id).select("*").single();
    if (error) throw error;
    return NextResponse.json({ project: data });
  } catch (error) {
    const message = error?.message || "Failed to update project";
    const status = message.toLowerCase().includes("duplicate") ? 409 : (error?.status || 500);
    return NextResponse.json({ error: message }, { status });
  }
}

export async function DELETE(_request, { params }) {
  try {
    const { id } = await params;
    const { supabaseAdmin } = await requireAdminUser();
    const { error } = await supabaseAdmin.from("projects").delete().eq("id", id);
    if (error) throw error;
    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json({ error: error?.message || "Failed to delete project" }, { status: error?.status || 500 });
  }
}
