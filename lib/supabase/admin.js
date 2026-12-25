import { createClient } from "@supabase/supabase-js";
import { getSupabaseServiceEnv } from "./env";

// Server-only client with service role. Never import this in client components.
export function createAdminClient() {
  const { url, serviceRoleKey } = getSupabaseServiceEnv();
  if (!url || !serviceRoleKey) {
    throw new Error("Supabase admin client is not configured. Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.");
  }
  return createClient(url, serviceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}
