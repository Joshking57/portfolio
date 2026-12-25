import { NextResponse } from "next/server";
import { requireAdminUser } from "../../../../../lib/admin-auth";

export const runtime = "nodejs";
function slugify(value = "") { return String(value).toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80); }
function clean(value, max = 500) { const text = String(value ?? "").trim(); return text.length > max ? text.slice(0, max) : text; }

export async function PUT(request, { params }) {
  try {
    const { id } = await params;
    const { supabaseAdmin } = await requireAdminUser();
    const body = await request.json();
    const name = clean(body.name, 120);
    if (!name) return NextResponse.json({ error: "Name is required." }, { status: 400 });
    const payload = {
      name,
      slug: slugify(body.slug || name),
      description: clean(body.description, 2000),
      price_label: clean(body.price_label, 120) || null,
      image_url: clean(body.image_url, 1000) || null,
      is_visible: body.is_visible !== false,
      sort_order: Number.isFinite(Number(body.sort_order)) ? Number(body.sort_order) : 0,
      updated_at: new Date().toISOString(),
    };
    const { data, error } = await supabaseAdmin.from("services").update(payload).eq("id", id).select("*").single();
    if (error) throw error;
    return NextResponse.json({ service: data });
  } catch (error) {
    return NextResponse.json({ error: error?.message || "Failed to update service" }, { status: error?.status || 500 });
  }
}

export async function DELETE(_request, { params }) {
  try {
    const { id } = await params;
    const { supabaseAdmin } = await requireAdminUser();
    const { error } = await supabaseAdmin.from("services").delete().eq("id", id);
    if (error) throw error;
    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json({ error: error?.message || "Failed to delete service" }, { status: error?.status || 500 });
  }
}
