import { NextResponse } from "next/server";
import { requireAdminUser } from "../../../../../lib/admin-auth";

export const runtime = "nodejs";

export async function GET(_request, { params }) {
  try {
    const { id } = await params;
    const { supabaseAdmin } = await requireAdminUser();
    const { data, error } = await supabaseAdmin.from("inquiries").select("*").eq("id", id).single();
    if (error) throw error;
    return NextResponse.json({ inquiry: data });
  } catch (error) {
    return NextResponse.json({ error: error?.message || "Failed to load inquiry" }, { status: error?.status || 500 });
  }
}

export async function PATCH(request, { params }) {
  try {
    const { id } = await params;
    const { supabaseAdmin } = await requireAdminUser();
    const body = await request.json();
    const payload = {};
    if (typeof body.is_read === "boolean") payload.is_read = body.is_read;
    if (typeof body.status === "string" && ["new", "reviewing", "in_progress", "resolved", "archived"].includes(body.status)) {
      payload.status = body.status;
    }
    if (typeof body.admin_notes === "string") payload.admin_notes = body.admin_notes.slice(0, 5000);
    if (Object.keys(payload).length === 0) return NextResponse.json({ error: "No valid fields to update." }, { status: 400 });
    payload.updated_at = new Date().toISOString();

    const { data, error } = await supabaseAdmin.from("inquiries").update(payload).eq("id", id).select("*").single();
    if (error) throw error;
    return NextResponse.json({ inquiry: data });
  } catch (error) {
    return NextResponse.json({ error: error?.message || "Failed to update inquiry" }, { status: error?.status || 500 });
  }
}

export async function DELETE(_request, { params }) {
  try {
    const { id } = await params;
    const { supabaseAdmin } = await requireAdminUser();
    const { error } = await supabaseAdmin.from("inquiries").delete().eq("id", id);
    if (error) throw error;
    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json({ error: error?.message || "Failed to delete inquiry" }, { status: error?.status || 500 });
  }
}
