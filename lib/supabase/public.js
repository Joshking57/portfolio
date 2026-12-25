import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { getSupabaseEnv } from "./env";

// Session-free, publishable-key client for reading public portfolio data
// under RLS (published projects, visible services, public site content).
export function createPublicClient() {
  const { url, publishableKey } = getSupabaseEnv();
  if (!url || !publishableKey) return null;
  return createSupabaseClient(url, publishableKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
