import { createBrowserClient } from "@supabase/ssr";
import { getSupabaseEnv } from "./env";

// Reusable browser Supabase client (v2) for the login page and client auth state.
export function createClient() {
  const { url, publishableKey } = getSupabaseEnv();
  return createBrowserClient(url, publishableKey);
}
