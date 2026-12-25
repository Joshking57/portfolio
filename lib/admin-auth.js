import { createClient } from "./supabase/server";
import { createAdminClient } from "./supabase/admin";
import { isSupabaseConfigured, isSupabaseAdminConfigured } from "./supabase/env";

export class AdminAuthError extends Error {
  constructor(message, status = 401) {
    super(message);
    this.name = "AdminAuthError";
    this.status = status;
  }
}

export function ensureSupabaseConfigured() {
  if (!isSupabaseConfigured()) {
    throw new AdminAuthError(
      "Supabase is not configured. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY (or NEXT_PUBLIC_SUPABASE_ANON_KEY).",
      503
    );
  }
}

// Validates the session with Supabase Auth (never trusts getSession alone).
export async function getCurrentUser() {
  ensureSupabaseConfigured();
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();
  if (error || !data?.user) return null;
  return data.user;
}

export async function requireAdminUser() {
  ensureSupabaseConfigured();
  const user = await getCurrentUser();
  if (!user) throw new AdminAuthError("Authentication required.", 401);

  // RLS-enabled, user-scoped client: RLS policy "admin_users_select_own" only
  // returns the row matching auth.uid(), so this works with the publishable key
  // alone and cannot be spoofed from the browser.
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("admin_users")
    .select("id, user_id, email, role, is_active")
    .eq("user_id", user.id)
    .eq("is_active", true)
    .maybeSingle();

  if (error) {
    if (error.code === "PGRST205" || /could not find the table/i.test(error.message || "")) {
      throw new AdminAuthError(
        "Database setup is incomplete: run supabase/migrations/001_admin_dashboard.sql in your Supabase SQL Editor, then add your user to public.admin_users.",
        503
      );
    }
    if (error.code === "42501" || /permission denied/i.test(error.message || "")) {
      throw new AdminAuthError(
        "Database permissions need fixing: run supabase/migrations/002_fix_permissions.sql in your Supabase SQL Editor (grants table privileges while keeping RLS enabled).",
        503
      );
    }
    throw new AdminAuthError(`Admin authorization check failed: ${error.message}`, 500);
  }
  if (!data || data.user_id !== user.id) {
    throw new AdminAuthError("You do not have admin access.", 403);
  }

  // If a server secret key is configured, use it for admin operations;
  // otherwise fall back to the verified user's RLS-enforced client.
  const supabaseAdmin = isSupabaseAdminConfigured() ? createAdminClient() : supabase;

  return { user, admin: data, supabase, supabaseAdmin };
}

export async function isAdminUser() {
  try {
    return await requireAdminUser();
  } catch {
    return null;
  }
}
