/**
 * Unified data store — one interface for the whole app.
 *
 * On startup it probes the backend:
 *  - Backend reachable  → every call goes to the real API (accounts +
 *    fields live in MongoDB, Bearer-token auth)
 *  - Backend unreachable (deployed demo site) → every call goes to the
 *    browser-local backend so signup / login / multi-field still work
 *
 * Components never care which one is active; the Dashboard badge shows
 * "Live API" vs "Demo data" so judges can tell.
 */
import { api, setToken, clearToken, getToken, ApiError } from './api';
import { local, seedDemoAccount } from './localBackend';

let online = null; // null = not probed yet, true = live API, false = local mode

export async function initStore() {
  try {
    const res = await fetch('/api/health', { signal: AbortSignal.timeout(3000) });
    online = res.ok;
  } catch {
    online = false;
  }
  // Local mode: pre-seed the demo account so judges can log in instantly
  if (online === false) {
    try {
      seedDemoAccount();
    } catch {
      /* storage unavailable — visitors can still sign up */
    }
  }
  return online;
}

export function isOnline() {
  return online === true;
}

const store = {
  isOnline,

  // ── Accounts ──
  async signup(payload) {
    if (isOnline()) {
      const r = await api.signup(payload);
      setToken(r.token);
      return r.user;
    }
    const r = local.signup(payload);
    return r.user;
  },

  async login(payload) {
    if (isOnline()) {
      const r = await api.login(payload);
      setToken(r.token);
      return r.user;
    }
    const r = local.login(payload);
    return r.user;
  },

  logout() {
    clearToken();
    local.logout();
  },

  // Returns the logged-in user, or null. A stale/invalid session (401)
  // is treated as "logged out" instead of an error.
  async me() {
    if (isOnline()) {
      if (!getToken()) return null;
      try {
        const r = await api.getMe();
        return r.user;
      } catch (err) {
        if (err instanceof ApiError && err.status === 401) {
          clearToken();
          return null;
        }
        throw err;
      }
    }
    return local.me()?.user ?? null;
  },

  // ── Fields ──
  async getFields() {
    return isOnline() ? api.getFields() : local.getFields();
  },

  async getFieldDashboard(fieldId) {
    return isOnline() ? api.getFieldDashboard(fieldId) : local.getFieldDashboard(fieldId);
  },

  async addField(payload) {
    return isOnline() ? api.addField(payload) : local.addField(payload);
  },

  async simulateDrought(fieldId) {
    return isOnline() ? api.simulateDrought(fieldId) : local.simulateDrought(fieldId);
  },

  async resetField(fieldId) {
    return isOnline() ? api.resetField(fieldId) : local.resetField(fieldId);
  },

  async deleteField(fieldId) {
    return isOnline() ? api.deleteField(fieldId) : local.deleteField(fieldId);
  },
};

export { ApiError };
export default store;
