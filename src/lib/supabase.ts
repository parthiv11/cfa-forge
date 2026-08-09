import { createClient, type Session, type SupabaseClient, type User } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

/** @deprecated Prefer auth.uid() row ids. Kept for local/dev fallback only. */
export const PROGRESS_ROW_ID =
  (import.meta.env.VITE_PROGRESS_ROW_ID as string | undefined)?.trim() || 'solo';

export function isSupabaseConfigured() {
  return Boolean(url && anonKey);
}

let client: SupabaseClient | null = null;

export function getSupabase() {
  if (!isSupabaseConfigured()) return null;
  if (!client) {
    client = createClient(url!, anonKey!, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    });
  }
  return client;
}

export async function getSession(): Promise<Session | null> {
  const sb = getSupabase();
  if (!sb) return null;
  const { data } = await sb.auth.getSession();
  return data.session;
}

export async function getCurrentUser(): Promise<User | null> {
  const session = await getSession();
  return session?.user ?? null;
}

/** Progress row id: authenticated user id, else legacy solo for unauthenticated local use. */
export async function resolveProgressRowId(): Promise<string> {
  const user = await getCurrentUser();
  if (user) return user.id;
  return PROGRESS_ROW_ID;
}
