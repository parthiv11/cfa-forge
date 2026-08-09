import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const PROGRESS_ROW_ID =
  (import.meta.env.VITE_PROGRESS_ROW_ID as string | undefined)?.trim() || 'solo';

export function isSupabaseConfigured() {
  return Boolean(url && anonKey);
}

let client: SupabaseClient | null = null;

export function getSupabase() {
  if (!isSupabaseConfigured()) return null;
  if (!client) client = createClient(url!, anonKey!);
  return client;
}
