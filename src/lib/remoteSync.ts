import type { ProgressState } from '../types';
import { STORAGE_KEY, normalizeProgress, PROGRESS_VERSION } from './progress';
import { getSupabase, isSupabaseConfigured, resolveProgressRowId } from './supabase';

export type SyncStatus = 'idle' | 'syncing' | 'synced' | 'offline' | 'error' | 'local-only';

export type RemoteBackend = 'supabase' | 'disk' | 'none';

const DISK_API = '/api/progress';

export function activeBackend(): RemoteBackend {
  if (isSupabaseConfigured()) return 'supabase';
  return 'disk';
}

function ts(value?: string | null) {
  if (!value) return 0;
  const n = Date.parse(value);
  return Number.isFinite(n) ? n : 0;
}

export function pickNewerProgress(
  a: ProgressState | null,
  b: ProgressState | null,
): ProgressState | null {
  if (!a && !b) return null;
  if (!a) return b;
  if (!b) return a;
  return ts(b.updatedAt) >= ts(a.updatedAt) ? b : a;
}

export function readLocalRaw(): ProgressState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return normalizeProgress(JSON.parse(raw));
  } catch {
    return null;
  }
}

async function fetchDiskProgress(): Promise<{
  ok: boolean;
  updatedAt: string | null;
  progress: ProgressState | null;
  error?: string;
}> {
  try {
    const res = await fetch(DISK_API, { headers: { Accept: 'application/json' } });
    if (!res.ok) return { ok: false, updatedAt: null, progress: null, error: `HTTP ${res.status}` };
    const data = (await res.json()) as { updatedAt: string | null; progress: unknown };
    return {
      ok: true,
      updatedAt: data.updatedAt,
      progress: data.progress ? normalizeProgress(data.progress) : null,
    };
  } catch {
    return { ok: false, updatedAt: null, progress: null, error: 'Disk API unavailable' };
  }
}

async function pushDiskProgress(state: ProgressState): Promise<{
  ok: boolean;
  updatedAt?: string;
  error?: string;
}> {
  try {
    const res = await fetch(DISK_API, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...state, version: PROGRESS_VERSION }),
    });
    if (!res.ok) return { ok: false, error: `HTTP ${res.status}` };
    const data = (await res.json()) as { updatedAt?: string };
    return { ok: true, updatedAt: data.updatedAt };
  } catch {
    return { ok: false, error: 'Could not write disk database' };
  }
}

async function fetchSupabaseProgress(): Promise<{
  ok: boolean;
  updatedAt: string | null;
  progress: ProgressState | null;
  error?: string;
  needsAuth?: boolean;
}> {
  const sb = getSupabase();
  if (!sb) return { ok: false, updatedAt: null, progress: null, error: 'Supabase not configured' };
  const {
    data: { session },
  } = await sb.auth.getSession();
  if (!session) {
    return {
      ok: false,
      updatedAt: null,
      progress: null,
      error: 'Sign in to sync progress to Supabase',
      needsAuth: true,
    };
  }
  const rowId = session.user.id;
  try {
    const { data, error } = await sb
      .from('user_progress')
      .select('updated_at, payload')
      .eq('id', rowId)
      .maybeSingle();
    if (error) return { ok: false, updatedAt: null, progress: null, error: error.message };
    if (!data) return { ok: true, updatedAt: null, progress: null };
    return {
      ok: true,
      updatedAt: data.updated_at as string,
      progress: normalizeProgress(data.payload),
    };
  } catch (err) {
    return {
      ok: false,
      updatedAt: null,
      progress: null,
      error: err instanceof Error ? err.message : 'Supabase fetch failed',
    };
  }
}

async function pushSupabaseProgress(state: ProgressState): Promise<{
  ok: boolean;
  updatedAt?: string;
  error?: string;
  needsAuth?: boolean;
}> {
  const sb = getSupabase();
  if (!sb) return { ok: false, error: 'Supabase not configured' };
  const rowId = await resolveProgressRowId();
  const {
    data: { session },
  } = await sb.auth.getSession();
  if (!session) {
    return { ok: false, error: 'Sign in to sync progress to Supabase', needsAuth: true };
  }
  const updatedAt = state.updatedAt || new Date().toISOString();
  try {
    const { data, error } = await sb
      .from('user_progress')
      .upsert(
        {
          id: rowId,
          updated_at: updatedAt,
          payload: { ...state, version: PROGRESS_VERSION, updatedAt },
        },
        { onConflict: 'id' },
      )
      .select('updated_at')
      .single();
    if (error) return { ok: false, error: error.message };
    return { ok: true, updatedAt: (data?.updated_at as string) || updatedAt };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Supabase write failed',
    };
  }
}

export async function fetchRemoteProgress(): Promise<{
  ok: boolean;
  backend: RemoteBackend;
  updatedAt: string | null;
  progress: ProgressState | null;
  error?: string;
  needsAuth?: boolean;
}> {
  if (isSupabaseConfigured()) {
    const r = await fetchSupabaseProgress();
    return { ...r, backend: 'supabase' };
  }
  const r = await fetchDiskProgress();
  return { ...r, backend: 'disk' };
}

export async function pushRemoteProgress(state: ProgressState): Promise<{
  ok: boolean;
  backend: RemoteBackend;
  updatedAt?: string;
  error?: string;
  needsAuth?: boolean;
}> {
  if (isSupabaseConfigured()) {
    const r = await pushSupabaseProgress(state);
    return { ...r, backend: 'supabase' };
  }
  const r = await pushDiskProgress(state);
  return { ...r, backend: 'disk' };
}
