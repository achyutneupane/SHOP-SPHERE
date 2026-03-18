import { BACKEND } from './config';

export const TOKEN_KEY = 'shop_sphere_token';

export async function login(username: string, password: string) {
  const res = await fetch(`${BACKEND}/api/auth/token/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  });
  if (!res.ok) {
    const txt = await res.text();
    throw new Error(`Login failed: ${res.status} ${res.statusText} ${txt}`);
  }
  const data = await res.json();
  // store access token
  if (data.access) localStorage.setItem(TOKEN_KEY, data.access);
  if (data.refresh) localStorage.setItem(`${TOKEN_KEY}_refresh`, data.refresh);
  return data;
}

export function logout() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(`${TOKEN_KEY}_refresh`);
}

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string) {
  localStorage.setItem(TOKEN_KEY, token);
}

// simple decode of JWT payload (no verification) to read username/id
export function decodeTokenPayload(token: string) {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const payload = parts[1];
    const json = atob(payload.replace(/-/g, '+').replace(/_/g, '/'));
    return JSON.parse(decodeURIComponent(escape(json)));
  } catch (e) {
    return null;
  }
}

export default { login, logout, getToken, setToken, decodeTokenPayload };
