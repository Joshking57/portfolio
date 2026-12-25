import { NextResponse } from "next/server";
import { requireAdminUser } from "../../../../lib/admin-auth";

export const runtime = "nodejs";

const MAX_SIZE = 6 * 1024 * 1024;
const ALLOWED = new Set(["image/jpeg", "image/png", "image/webp", "image/gif", "image/avif"]);

function safeName(name = "upload") {
  const base = String(name).split(".").slice(0, -1).join(".") || String(name);
  const ext = String(name).includes(".") ? "." + String(name).split(".").pop().toLowerCase() : "";
  return base.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 50) + ext.slice(0, 10);
}

export async function POST(request) {
  try {
    const { supabaseAdmin } = await requireAdminUser();
    const form = await request.formData();
    const file = form.get("file");
    const folder = String(form.get("folder") || "uploads").replace(/[^a-z0-9/_-]/gi, "").slice(0, 60) || "uploads";

    if (!file || typeof file.arrayBuffer !== "function") {
      return NextResponse.json({ error: "No file provided." }, { status: 400 });
    }
    if (!ALLOWED.has(file.type)) {
      return NextResponse.json({ error: "Only image files (JPG, PNG, WEBP, GIF, AVIF) are allowed." }, { status: 400 });
    }
    if (file.size > MAX_SIZE) {
      return NextResponse.json({ error: "Image is too large. Maximum size is 6 MB." }, { status: 400 });
    }

    const bucket = process.env.SUPABASE_STORAGE_BUCKET || "portfolio";
    const bytes = new Uint8Array(await file.arrayBuffer());
    const filename = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}-${safeName(file.name || "image")}`;
    const path = `${folder}/${filename}`;

    const { error: uploadError } = await supabaseAdmin.storage
      .from(bucket)
      .upload(path, bytes, { contentType: file.type, upsert: false });
    if (uploadError) throw uploadError;

    const { data } = supabaseAdmin.storage.from(bucket).getPublicUrl(path);
    return NextResponse.json({ url: data.publicUrl, path, bucket });
  } catch (error) {
    return NextResponse.json({ error: error?.message || "Upload failed" }, { status: error?.status || 500 });
  }
}
