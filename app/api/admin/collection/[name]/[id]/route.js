import { NextResponse } from "next/server";
import { requireAdminUser } from "../../../../../../lib/admin-auth";

export const runtime = "nodejs";
const ALLOWED = new Set(["skills", "experience", "testimonials"]);
function clean(v, max = 500) { const s = String(v ?? "").trim(); return s.length > max ? s.slice(0, max) : s; }

export async function PUT(request, { params }) {
  try {
    const { name, id } = await params;
    if (!ALLOWED.has(name)) return NextResponse.json({ error: "Unknown collection" }, { status: 404 });
    const { supabaseAdmin } = await requireAdminUser();
    const body = await request.json();
    let payload = {};
    if (name === "skills") {
      if (!clean(body.name, 100)) return NextResponse.json({ error: "Skill name is required." }, { status: 400 });
      payload = {
        name: clean(body.name, 100),
        category: clean(body.category, 100) || null,
        level: clean(body.level, 60) || null,
        proficiency: Math.max(0, Math.min(100, Number(body.proficiency) || 0)),
        sort_order: Number(body.sort_order) || 0,
        is_visible: body.is_visible !== false,
      };
    } else if (name === "experience") {
      if (!clean(body.role, 140)) return NextResponse.json({ error: "Role is required." }, { status: 400 });
      payload = {
        role: clean(body.role, 140),
        company: clean(body.company, 140) || null,
        period: clean(body.period, 100) || null,
        description: clean(body.description, 2000) || null,
        sort_order: Number(body.sort_order) || 0,
        is_visible: body.is_visible !== false,
      };
    } else if (name === "testimonials") {
      if (!clean(body.name, 120) || !clean(body.quote, 2000)) return NextResponse.json({ error: "Name and quote are required." }, { status: 400 });
      payload = {
        name: clean(body.name, 120),
        role: clean(body.role, 120) || null,
        company: clean(body.company, 120) || null,
        quote: clean(body.quote, 2000),
        avatar_url: clean(body.avatar_url, 1000) || null,
        sort_order: Number(body.sort_order) || 0,
        is_visible: body.is_visible !== false,
      };
    }
    payload.updated_at = new Date().toISOString();
    const { data, error } = await supabaseAdmin.from(name).update(payload).eq("id", id).select("*").single();
    if (error) throw error;
    return NextResponse.json({ item: data });
  } catch (error) {
    return NextResponse.json({ error: error?.message || "Failed to update item" }, { status: error?.status || 500 });
  }
}

export async function DELETE(_request, { params }) {
  try {
    const { name, id } = await params;
    if (!ALLOWED.has(name)) return NextResponse.json({ error: "Unknown collection" }, { status: 404 });
    const { supabaseAdmin } = await requireAdminUser();
    const { error } = await supabaseAdmin.from(name).delete().eq("id", id);
    if (error) throw error;
    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json({ error: error?.message || "Failed to delete item" }, { status: error?.status || 500 });
  }
}
