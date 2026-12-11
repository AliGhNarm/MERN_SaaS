import { useAuthStore } from '@/store/useAuthStore';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:4000';

export class ApiError extends Error {
  status: number;
  code?: string;
  details?: unknown;

  constructor(status: number, message: string, code?: string, details?: unknown) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

async function rawFetch(path: string, options: RequestInit = {}, token?: string | null) {
  const headers = new Headers(options.headers || {});
  if (!headers.has('Content-Type') && options.body) {
    headers.set('Content-Type', 'application/json');
  }
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  return fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
    credentials: 'include',
  });
}

export async function apiRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  const { accessToken, setSession, clearSession } = useAuthStore.getState();

  let res = await rawFetch(path, options, accessToken);

  // Automatic silent refresh on 401 (except auth endpoints)
  if (res.status === 401 && !path.startsWith('/api/auth/')) {
    const refreshRes = await rawFetch('/api/auth/refresh', { method: 'POST' }, null);
    if (refreshRes.ok) {
      const refreshData = await refreshRes.json();
      setSession(refreshData.user, refreshData.accessToken);
      res = await rawFetch(path, options, refreshData.accessToken);
    } else {
      clearSession();
    }
  }

  const contentType = res.headers.get('content-type') || '';
  const data = contentType.includes('application/json') ? await res.json() : null;

  if (!res.ok) {
    throw new ApiError(
      res.status,
      data?.error || `Request failed (${res.status})`,
      data?.code,
      data?.details
    );
  }

  return data as T;
}
