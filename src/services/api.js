/**
 * Thin API client for the CropGuard AI backend.
 * Uses the Vite dev proxy (/api → http://localhost:5000) so there are
 * no CORS issues in development.
 *
 * Every error carries a .status so callers can tell "backend said no"
 * (validation, wrong password) from "backend unreachable" (network down).
 */

const API_BASE = import.meta.env.VITE_API_URL || '/api';
const TOKEN_KEY = 'cropguard-token';

export function getToken() {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setToken(token) {
  try {
    localStorage.setItem(TOKEN_KEY, token);
  } catch {
    /* private mode — sessions just won't persist */
  }
}

export function clearToken() {
  try {
    localStorage.removeItem(TOKEN_KEY);
  } catch {
    /* ignore */
  }
}

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

async function request(path, options = {}) {
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  let res;
  try {
    res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  } catch (err) {
    // Network-level failure — backend unreachable
    throw new ApiError(err.message || 'Network error', 0);
  }

  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new ApiError(body.error || `API request failed (${res.status})`, res.status);
  }
  return body;
}

export const api = {
  // ── Accounts ──
  signup: (payload) =>
    request('/auth/signup', { method: 'POST', body: JSON.stringify(payload) }),

  login: (payload) =>
    request('/auth/login', { method: 'POST', body: JSON.stringify(payload) }),

  getMe: () => request('/auth/me'),

  // ── Fields (all account-scoped on the server) ──
  addField: (payload) =>
    request('/fields', { method: 'POST', body: JSON.stringify(payload) }),

  getFields: () => request('/fields'),

  getFieldDashboard: (fieldId) => request(`/fields/${fieldId}/dashboard`),

  simulateDrought: (fieldId) =>
    request(`/fields/${fieldId}/simulate-drought`, { method: 'POST' }),

  resetField: (fieldId) =>
    request(`/fields/${fieldId}/regenerate`, { method: 'POST' }),

  deleteField: (fieldId) =>
    request(`/fields/${fieldId}`, { method: 'DELETE' }),
};
