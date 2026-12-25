// Supabase configuration is read from environment variables only.
// Never hardcode project credentials in source code.
//
// Browser-safe values (RLS is always enforced):
//   NEXT_PUBLIC_SUPABASE_URL
//   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY   (new Supabase "Publishable key")
//   NEXT_PUBLIC_SUPABASE_ANON_KEY          (legacy anon key, still supported)
//
// Server-only value (bypasses RLS, NEVER expose to the browser):
//   SUPABASE_SECRET_KEY                    (new Supabase "Secret key")
//   SUPABASE_SERVICE_ROLE_KEY              (legacy service_role key)

export function getSupabaseEnv() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
  const publishableKey =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    "";
  return { url, publishableKey };
}

export function isSupabaseConfigured() {
  const { url, publishableKey } = getSupabaseEnv();
  return Boolean(url && publishableKey);
}

export function getSupabaseServiceEnv() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
  const secretKey =
    process.env.SUPABASE_SECRET_KEY ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    "";
  return { url, secretKey };
}

export function isSupabaseAdminConfigured() {
  const { url, secretKey } = getSupabaseServiceEnv();
  return Boolean(url && secretKey);
}
