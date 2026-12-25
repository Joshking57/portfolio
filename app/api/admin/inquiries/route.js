import { NextResponse } from "next/server";
import { requireAdminUser } from "../../../../lib/admin-auth";

export const runtime = "nodejs";

export async function GET(request) {
  try {
    const { supabaseAdmin } = await requireAdminUser();
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");
    const q = (searchParams.get("q") || "").trim();
    const read = searchParams.get("read");

    let query = supabaseAdmin.from("inquiries").select("*").order("created_at", { ascending: false }).limit(200);
    if (status && status !== "all") query = query.eq("status", status);
    if (read === "unread") query = query.eq("is_read", false);
    if (read === "read") query = query.eq("is_read", true);
    if (q) {
      // Simple search across common fields.
      const like = `%${q}%`;
      query = query.or(`name.ilike.${like},email.ilike.${like},reference.ilike.${like},phone.ilike.${like},description.ilike.${like}`);
    }

    const { data, error } = await query;
    if (error) throw error;
    return NextResponse.json({ inquiries: data || [] });
  } catch (error) {
    return NextResponse.json({ error: error?.message || "Failed to load inquiries" }, { status: error?.status || 500 });
  }
}
