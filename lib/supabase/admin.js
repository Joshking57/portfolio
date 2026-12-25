import { createClient } from "@supabase/supabase-js";
import { getSupabaseServiceEnv } from "./env";

// Server-only client using the Supabase Secret / Service Role key.
// Bypasses RLS — only import in server-side code after verifying admin auth.
export function createAdminClient() {
  const { url, secretKey } = getSupabaseServiceEnv();
  if (!url || !secretKey) {
    throw new Error("Supabase server client is not configured. Set SUPABASE_SECRET_KEY (or SUPABASE_SERVICE_ROLE_KEY).");
  }
  return createClient(url, secretKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}
