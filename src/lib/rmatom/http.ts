import {
  RMATOM_API_BASE,
  clearTokens,
  getRefreshToken,
  getStoredToken,
  setTokens,
} from './config';

export class RmatomApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
    this.name = 'RmatomApiError';
  }
}

type Json = Record<string, unknown> | unknown[] | string | number | boolean | null;

async function refreshAccessToken(): Promise<boolean> {
  const refreshToken = getRefreshToken();
  if (!refreshToken) return false;
  try {
    const res = await fetch(`${RMATOM_API_BASE}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ refreshToken }),
    });
    if (!res.ok) {
      clearTokens();
      return false;
    }
    const body = (await res.json()) as {
      success?: boolean;
      data?: { token?: string; refreshToken?: string };
    };
    if (body.success && body.data?.token) {
      setTokens(body.data.token, body.data.refreshToken || refreshToken);
      return true;
    }
    clearTokens();
    return false;
  } catch {
    return false;
  }
}

export async function rmatomFetch<T = Json>(
  path: string,
  options: RequestInit & { auth?: boolean } = {},
): Promise<T> {
  const { auth = false, headers: extra, ...rest } = options;
  const headers: Record<string, string> = {
    Accept: 'application/json',
    ...(extra as Record<string, string>),
  };
  if (rest.body && !headers['Content-Type']) headers['Content-Type'] = 'application/json';

  const token = getStoredToken();
  if (auth && token) headers.Authorization = `Bearer ${token}`;

  const url = path.startsWith('http') ? path : `${RMATOM_API_BASE}${path.startsWith('/') ? '' : '/'}${path}`;
  let res = await fetch(url, { ...rest, headers });

  if (res.status === 401 && auth && getRefreshToken()) {
    const ok = await refreshAccessToken();
    if (ok) {
      headers.Authorization = `Bearer ${getStoredToken()}`;
      res = await fetch(url, { ...rest, headers });
    }
  }

  const text = await res.text();
  let data: unknown = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = { raw: text.slice(0, 200) };
  }

  if (!res.ok) {
    const err =
      data && typeof data === 'object' && data !== null && 'error' in data
        ? String((data as { error: unknown }).error)
        : res.statusText;
    throw new RmatomApiError(res.status, err || `HTTP ${res.status}`);
  }

  return data as T;
}

/** Public (no auth) GET helper returning `.data` when present. */
export async function rmatomGetData<T>(path: string, auth = false): Promise<T> {
  const body = await rmatomFetch<{ success?: boolean; data?: T } & T>(path, { auth });
  if (body && typeof body === 'object' && 'data' in body) return (body as { data: T }).data;
  return body as T;
}
