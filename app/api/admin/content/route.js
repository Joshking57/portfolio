import { NextResponse } from "next/server";
import { requireAdminUser } from "../../../../lib/admin-auth";

export const runtime = "nodejs";

export async function GET() {
  try {
    const { supabaseAdmin } = await requireAdminUser();
    const { data, error } = await supabaseAdmin.from("site_content").select("key, value, updated_at").order("key");
    if (error) throw error;
    const map = {};
    for (const row of data || []) map[row.key] = row.value;
    return NextResponse.json({ content: map, rows: data || [] });
  } catch (error) {
    return NextResponse.json({ error: error?.message || "Failed to load content" }, { status: error?.status || 500 });
  }
}

export async function PUT(request) {
  try {
    const { supabaseAdmin, user } = await requireAdminUser();
    const body = await request.json();
    const key = String(body.key || "").trim();
    const value = body.value;
    if (!key) return NextResponse.json({ error: "Content key is required." }, { status: 400 });
    if (!value || typeof value !== "object" || Array.isArray(value)) {
      return NextResponse.json({ error: "Content value must be an object." }, { status: 400 });
    }

    const { data, error } = await supabaseAdmin
      .from("site_content")
      .upsert({ key, value, updated_at: new Date().toISOString(), updated_by: user.id }, { onConflict: "key" })
      .select("key, value, updated_at")
      .single();
    if (error) throw error;
    return NextResponse.json({ item: data });
  } catch (error) {
    return NextResponse.json({ error: error?.message || "Failed to save content" }, { status: error?.status || 500 });
  }
}
