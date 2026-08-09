import type { Question, SubjectId } from '../types';
import { SUBJECTS } from '../data/curriculum';
import { activeBackend, type RemoteBackend } from './remoteSync';
import { getSupabase, isSupabaseConfigured, resolveProgressRowId } from './supabase';

export const CUSTOM_BANK_KEY = 'cfa-forge-custom-questions-v1'; // legacy — migrated once then cleared
const DISK_API = '/api/custom-questions';
const SUPABASE_TABLE = 'custom_question_bank';

const SUBJECT_IDS = new Set(SUBJECTS.map((s) => s.id));
const CHAPTER_IDS = new Set(SUBJECTS.flatMap((s) => s.chapters.map((c) => c.id)));

export type CustomBankFile = {
  version: 1;
  updatedAt: string | null;
  questions: Question[];
};

/** In-memory cache only (hydrated from disk/Supabase — never localStorage). */
let cache: Question[] = [];
let cacheUpdatedAt: string | null = null;
let hydrated = false;

function notify() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event('cfa-custom-bank-changed'));
  }
}

function setCache(questions: Question[], updatedAt?: string | null) {
  cache = questions;
  cacheUpdatedAt = updatedAt ?? new Date().toISOString();
  hydrated = true;
  notify();
}

export function isCustomBankHydrated() {
  return hydrated;
}

export function getCachedCustomQuestions(): Question[] {
  return cache;
}

export function getCustomBankUpdatedAt() {
  return cacheUpdatedAt;
}

function isQuestion(raw: unknown): raw is Question {
  if (!raw || typeof raw !== 'object') return false;
  const q = raw as Record<string, unknown>;
  if (typeof q.id !== 'string' || !q.id.trim()) return false;
  if (!SUBJECT_IDS.has(q.subjectId as SubjectId)) return false;
  if (typeof q.chapterId !== 'string' || !CHAPTER_IDS.has(q.chapterId)) return false;
  if (typeof q.text !== 'string' || !q.text.trim()) return false;
  if (!Array.isArray(q.options) || q.options.length !== 4) return false;
  if (!q.options.every((o) => typeof o === 'string')) return false;
  if (!(q.correct === 0 || q.correct === 1 || q.correct === 2 || q.correct === 3)) return false;
  const diff = Number(q.difficulty);
  if (![1, 2, 3].includes(diff)) return false;
  return true;
}

export function normalizeQuestion(raw: unknown): Question | null {
  if (!isQuestion(raw)) return null;
  const q = raw as Question;
  return {
    id: q.id.trim(),
    subjectId: q.subjectId,
    chapterId: q.chapterId,
    text: q.text.trim(),
    options: [
      String(q.options[0]),
      String(q.options[1]),
      String(q.options[2]),
      String(q.options[3]),
    ],
    correct: q.correct,
    difficulty: q.difficulty as 1 | 2 | 3,
    explanation: typeof q.explanation === 'string' ? q.explanation : undefined,
    topic: typeof q.topic === 'string' ? q.topic : undefined,
  };
}

export function normalizeQuestionList(list: unknown): Question[] {
  if (!Array.isArray(list)) return [];
  return list.map(normalizeQuestion).filter((q): q is Question => !!q);
}

/** @deprecated Prefer getCachedCustomQuestions after hydrate. */
export function loadCustomQuestions(): Question[] {
  return cache;
}

function readLegacyLocalStorage(): Question[] {
  try {
    if (typeof localStorage === 'undefined') return [];
    const raw = localStorage.getItem(CUSTOM_BANK_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as CustomBankFile | Question[];
    const list = Array.isArray(parsed) ? parsed : parsed.questions;
    return normalizeQuestionList(list);
  } catch {
    return [];
  }
}

function clearLegacyLocalStorage() {
  try {
    if (typeof localStorage !== 'undefined') localStorage.removeItem(CUSTOM_BANK_KEY);
  } catch {
    /* ignore */
  }
}

async function fetchDiskBank(): Promise<{
  ok: boolean;
  updatedAt: string | null;
  questions: Question[];
  error?: string;
}> {
  try {
    const res = await fetch(DISK_API, { headers: { Accept: 'application/json' } });
    if (!res.ok) return { ok: false, updatedAt: null, questions: [], error: `HTTP ${res.status}` };
    const data = (await res.json()) as { updatedAt?: string | null; questions?: unknown };
    return {
      ok: true,
      updatedAt: data.updatedAt ?? null,
      questions: normalizeQuestionList(data.questions),
    };
  } catch {
    return { ok: false, updatedAt: null, questions: [], error: 'Disk API unavailable' };
  }
}

async function pushDiskBank(questions: Question[]): Promise<{
  ok: boolean;
  updatedAt?: string;
  error?: string;
}> {
  try {
    const res = await fetch(DISK_API, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        version: 1,
        updatedAt: new Date().toISOString(),
        questions,
      }),
    });
    if (!res.ok) return { ok: false, error: `HTTP ${res.status}` };
    const data = (await res.json()) as { updatedAt?: string };
    return { ok: true, updatedAt: data.updatedAt };
  } catch {
    return { ok: false, error: 'Could not write questions database' };
  }
}

async function fetchSupabaseBank(): Promise<{
  ok: boolean;
  updatedAt: string | null;
  questions: Question[];
  error?: string;
  needsAuth?: boolean;
}> {
  const sb = getSupabase();
  if (!sb) return { ok: false, updatedAt: null, questions: [], error: 'Supabase not configured' };
  const {
    data: { session },
  } = await sb.auth.getSession();
  if (!session) {
    return {
      ok: false,
      updatedAt: null,
      questions: [],
      error: 'Sign in to sync question bank',
      needsAuth: true,
    };
  }
  const rowId = session.user.id;
  try {
    const { data, error } = await sb
      .from(SUPABASE_TABLE)
      .select('updated_at, questions')
      .eq('id', rowId)
      .maybeSingle();
    if (error) return { ok: false, updatedAt: null, questions: [], error: error.message };
    if (!data) return { ok: true, updatedAt: null, questions: [] };
    return {
      ok: true,
      updatedAt: data.updated_at as string,
      questions: normalizeQuestionList(data.questions),
    };
  } catch (err) {
    return {
      ok: false,
      updatedAt: null,
      questions: [],
      error: err instanceof Error ? err.message : 'Supabase fetch failed',
    };
  }
}

async function pushSupabaseBank(questions: Question[]): Promise<{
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
    return { ok: false, error: 'Sign in to sync question bank', needsAuth: true };
  }
  const updatedAt = new Date().toISOString();
  try {
    const { data, error } = await sb
      .from(SUPABASE_TABLE)
      .upsert(
        {
          id: rowId,
          updated_at: updatedAt,
          questions,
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

export async function hydrateCustomBank(): Promise<{
  ok: boolean;
  backend: RemoteBackend;
  questions: Question[];
  updatedAt: string | null;
  error?: string;
  migratedLegacy?: number;
}> {
  const backend = activeBackend();
  let remote: {
    ok: boolean;
    updatedAt: string | null;
    questions: Question[];
    error?: string;
    needsAuth?: boolean;
  };

  if (isSupabaseConfigured()) {
    remote = await fetchSupabaseBank();
    // Fall back to disk when not signed in / table missing
    if (!remote.ok || remote.needsAuth) {
      const disk = await fetchDiskBank();
      if (disk.ok) remote = disk;
    }
  } else {
    remote = await fetchDiskBank();
  }

  const legacy = readLegacyLocalStorage();
  let questions = remote.ok ? remote.questions : [];
  let updatedAt = remote.ok ? remote.updatedAt : null;
  let migratedLegacy = 0;

  if (legacy.length) {
    if (!questions.length) {
      questions = legacy;
      migratedLegacy = legacy.length;
      const push = await persistCustomQuestions(questions);
      if (push.ok) {
        clearLegacyLocalStorage();
        updatedAt = push.updatedAt || updatedAt;
      }
    } else {
      // DB already has data — drop stale browser cache
      clearLegacyLocalStorage();
    }
  }

  setCache(questions, updatedAt);
  return {
    ok: remote.ok || migratedLegacy > 0,
    backend,
    questions,
    updatedAt,
    error: remote.ok ? undefined : remote.error,
    migratedLegacy: migratedLegacy || undefined,
  };
}

export async function persistCustomQuestions(
  questions: Question[],
): Promise<{ ok: true; updatedAt?: string; backend: RemoteBackend } | { ok: false; error: string; backend: RemoteBackend }> {
  const normalized = normalizeQuestionList(questions);
  const backend = activeBackend();

  if (isSupabaseConfigured()) {
    const r = await pushSupabaseBank(normalized);
    if (r.ok) {
      // Also mirror to disk when available (local durable backup)
      void pushDiskBank(normalized);
      setCache(normalized, r.updatedAt || null);
      return { ok: true, updatedAt: r.updatedAt, backend: 'supabase' };
    }
    // Fall through to disk if auth required or table missing
    if (!r.needsAuth) {
      const disk = await pushDiskBank(normalized);
      if (disk.ok) {
        setCache(normalized, disk.updatedAt || null);
        return { ok: true, updatedAt: disk.updatedAt, backend: 'disk' };
      }
      return { ok: false, error: r.error || disk.error || 'Save failed', backend };
    }
  }

  const disk = await pushDiskBank(normalized);
  if (disk.ok) {
    setCache(normalized, disk.updatedAt || null);
    return { ok: true, updatedAt: disk.updatedAt, backend: 'disk' };
  }
  return { ok: false, error: disk.error || 'Could not save to database', backend };
}

/** Sync save into memory + async DB write. Prefer await persistCustomQuestions. */
export function saveCustomQuestions(
  questions: Question[],
): { ok: true } | { ok: false; error: string } {
  const normalized = normalizeQuestionList(questions);
  setCache(normalized);
  void persistCustomQuestions(normalized);
  return { ok: true };
}

export async function upsertCustomQuestion(question: Question, existing?: Question[]): Promise<Question[]> {
  const list = existing ? [...existing] : [...cache];
  const normalized = normalizeQuestion(question);
  if (!normalized) throw new Error('Invalid question');
  const idx = list.findIndex((q) => q.id === normalized.id);
  if (idx >= 0) list[idx] = normalized;
  else list.unshift(normalized);
  const result = await persistCustomQuestions(list);
  if (!result.ok) throw new Error(result.error);
  return list;
}

export async function deleteCustomQuestion(id: string): Promise<Question[]> {
  const list = cache.filter((q) => q.id !== id);
  const result = await persistCustomQuestions(list);
  if (!result.ok) throw new Error(result.error);
  return list;
}

export async function importCustomQuestionsJson(
  raw: string,
  mode: 'replace' | 'merge' = 'merge',
): Promise<{ questions: Question[]; imported: number; skipped: number }> {
  const parsed = JSON.parse(raw) as CustomBankFile | Question[] | { questions?: unknown };
  const list = Array.isArray(parsed)
    ? parsed
    : Array.isArray((parsed as CustomBankFile).questions)
      ? (parsed as CustomBankFile).questions
      : Array.isArray((parsed as { questions?: unknown }).questions)
        ? ((parsed as { questions: unknown[] }).questions as unknown[])
        : null;
  if (!list) throw new Error('JSON must be an array of questions or { questions: [...] }');

  const normalized: Question[] = [];
  let skipped = 0;
  for (const item of list) {
    const q = normalizeQuestion(item);
    if (!q) {
      skipped += 1;
      continue;
    }
    normalized.push(q);
  }
  if (!normalized.length) throw new Error('No valid questions found in JSON');

  let next: Question[];
  if (mode === 'replace') next = normalized;
  else {
    const map = new Map(cache.map((q) => [q.id, q]));
    for (const q of normalized) map.set(q.id, q);
    next = [...map.values()];
  }
  const result = await persistCustomQuestions(next);
  if (!result.ok) throw new Error(result.error);
  return { questions: next, imported: normalized.length, skipped };
}

export function exportCustomQuestionsJson(questions?: Question[]) {
  const payload: CustomBankFile = {
    version: 1,
    updatedAt: cacheUpdatedAt || new Date().toISOString(),
    questions: questions || cache,
  };
  return JSON.stringify(payload, null, 2);
}

export function nextCustomQuestionId(existing: Question[] = cache) {
  let max = 0;
  for (const q of existing) {
    const m = /^custom-(\d+)$/.exec(q.id);
    if (m) max = Math.max(max, Number(m[1]));
  }
  return `custom-${String(max + 1).padStart(3, '0')}`;
}

export const QUESTION_JSON_EXAMPLE = `{
  "version": 1,
  "questions": [
    {
      "id": "custom-001",
      "subjectId": "ethics",
      "chapterId": "ethics-1",
      "text": "Sample stem?",
      "options": ["A", "B", "C", "D"],
      "correct": 1,
      "difficulty": 2,
      "explanation": "Why B is correct.",
      "topic": "Ethics"
    }
  ]
}`;
