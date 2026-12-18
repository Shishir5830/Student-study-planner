import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(url && anonKey);

// Null in local demo mode (no credentials) — data.ts falls back to localStorage.
export const supabase = isSupabaseConfigured
  ? createClient(url!, anonKey!)
  : null;
