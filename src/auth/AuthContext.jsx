import { createContext, useContext, useEffect, useState } from 'react';
import store, { initStore } from '../services/store';

/**
 * App-wide session state. On mount it probes the backend, restores the
 * logged-in account (if any), and exposes signup/login/logout + the
 * online flag used by the "Live API / Demo data" badge.
 */
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [booting, setBooting] = useState(true);
  const [online, setOnline] = useState(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const isOnline = await initStore();
      if (cancelled) return;
      setOnline(isOnline);
      try {
        const me = await store.me();
        if (!cancelled) setUser(me);
      } catch (err) {
        console.warn('Session restore failed:', err.message);
      } finally {
        if (!cancelled) setBooting(false);
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const signup = async (payload) => {
    const u = await store.signup(payload);
    setUser(u);
    return u;
  };

  const login = async (payload) => {
    const u = await store.login(payload);
    setUser(u);
    return u;
  };

  const logout = () => {
    store.logout();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, online, booting, signup, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
