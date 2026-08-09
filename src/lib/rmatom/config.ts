/** RM Atom / Prepnovate live API base (personal account client). */
export const RMATOM_API_BASE =
  (import.meta.env.VITE_RMATOM_API_BASE as string | undefined)?.replace(/\/$/, '') ||
  'https://prepnovatev2-backend.onrender.com/api';

export const RMATOM_TOKEN_KEY = 'rmatom_access_token';
export const RMATOM_REFRESH_KEY = 'rmatom_refresh_token';
export const RMATOM_LEVEL_KEY = 'rmatom_cfa_level';
export const RMATOM_EXAM_KEY = 'rmatom_exam_slug';

export function getStoredToken(): string | null {
  try {
    return (
      localStorage.getItem(RMATOM_TOKEN_KEY) ||
      (import.meta.env.VITE_RMATOM_TOKEN as string | undefined) ||
      null
    );
  } catch {
    return import.meta.env.VITE_RMATOM_TOKEN || null;
  }
}

export function getRefreshToken(): string | null {
  try {
    return localStorage.getItem(RMATOM_REFRESH_KEY);
  } catch {
    return null;
  }
}

export function setTokens(access: string, refresh?: string | null) {
  localStorage.setItem(RMATOM_TOKEN_KEY, access);
  if (refresh) localStorage.setItem(RMATOM_REFRESH_KEY, refresh);
}

export function clearTokens() {
  localStorage.removeItem(RMATOM_TOKEN_KEY);
  localStorage.removeItem(RMATOM_REFRESH_KEY);
}

export function getCfaLevel(): number {
  try {
    const n = Number(localStorage.getItem(RMATOM_LEVEL_KEY) || '1');
    return Number.isFinite(n) && n >= 1 && n <= 3 ? n : 1;
  } catch {
    return 1;
  }
}

export function setCfaLevel(level: number) {
  localStorage.setItem(RMATOM_LEVEL_KEY, String(level));
}

export function getExamSlug(): string {
  try {
    return localStorage.getItem(RMATOM_EXAM_KEY) || 'cfa';
  } catch {
    return 'cfa';
  }
}

export function setExamSlug(slug: string) {
  localStorage.setItem(RMATOM_EXAM_KEY, slug);
}

export function isRmatomConfigured() {
  return Boolean(getStoredToken());
}
