import type { AppState } from '../types';
import type { Answers, Setup } from './setup';

export interface User {
  id: string;
  name: string;
  email: string;
}

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

async function call<T>(path: string, init: RequestInit = {}): Promise<T> {
  let res: Response;
  try {
    res = await fetch(path, {
      credentials: 'same-origin',
      ...init,
      headers: { 'content-type': 'application/json', ...(init.headers ?? {}) },
    });
  } catch {
    throw new ApiError(0, 'Can’t reach the server. Check your connection');
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(res.status, (data as { error?: string }).error ?? `Request failed (${res.status})`);
  return data as T;
}

export const api = {
  me: () => call<{ user: User }>('/api/auth/me'),
  login: (email: string, password: string) =>
    call<{ user: User }>('/api/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
  signup: (name: string, email: string, password: string) =>
    call<{ user: User }>('/api/auth/signup', { method: 'POST', body: JSON.stringify({ name, email, password }) }),
  changePassword: (current: string, next: string) => call<{ ok: true }>('/api/auth/password', { method: 'POST', body: JSON.stringify({ current, next }) }),
  forgot: (email: string) => call<{ ok: true; message: string }>('/api/auth/forgot', { method: 'POST', body: JSON.stringify({ email }) }),
  reset: (token: string, password: string) => call<{ user: User }>('/api/auth/reset', { method: 'POST', body: JSON.stringify({ token, password }) }),
  logout: () => call<{ ok: true }>('/api/auth/logout', { method: 'POST' }),
  getState: () => call<{ state: AppState | null; updatedAt: string | null }>('/api/state'),
  getSetup: () => call<{ setup: Setup | null }>('/api/setup'),
  putSetup: (answers: Answers) => call<{ setup: Setup }>('/api/setup', { method: 'PUT', body: JSON.stringify({ answers }) }),
  putState: (state: AppState, keepalive = false) =>
    call<{ ok: true; updatedAt: string }>('/api/state', { method: 'PUT', body: JSON.stringify({ state }), keepalive }),
};
