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
    throw new AdminAuthError("Supabase is not configured. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.", 503);
  }
}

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

  // Use service-role client for the authorization check so it works regardless
  // of RLS and cannot be spoofed from the browser.
  if (!isSupabaseAdminConfigured()) {
    throw new AdminAuthError("Server admin configuration is missing SUPABASE_SERVICE_ROLE_KEY.", 503);
  }
  const admin = createAdminClient();
  const { data, error } = await admin
    .from("admin_users")
    .select("id, user_id, email, role, is_active")
    .eq("user_id", user.id)
    .eq("is_active", true)
    .maybeSingle();

  if (error) {
    throw new AdminAuthError(`Admin authorization check failed: ${error.message}`, 500);
  }
  if (!data) {
    throw new AdminAuthError("You do not have admin access.", 403);
  }

  return { user, admin: data, supabaseAdmin: admin };
}

export async function isAdminUser() {
  try {
    const result = await requireAdminUser();
    return result;
  } catch {
    return null;
  }
}
