import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// The original MemeGames database. Kept apart from NEXT_PUBLIC_SUPABASE_* so the
// new account, wallet and competition features never run against its old schema.
const url = process.env.NEXT_PUBLIC_LEGACY_SUPABASE_URL?.trim();
const anonKey = process.env.NEXT_PUBLIC_LEGACY_SUPABASE_ANON_KEY?.trim();

export const isLegacyConfigured = Boolean(url && anonKey);

let client: SupabaseClient | null = null;

export function getLegacyClient() {
  if (!url || !anonKey) return null;
  client ??= createClient(url, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
  return client;
}
