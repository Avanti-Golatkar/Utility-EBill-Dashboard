import { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);
const TIMEOUT_MS = 30 * 60 * 1000; 

export function AuthProvider({ children }) {
  const [user,          setUser]          = useState(null);
  const [token,         setToken]         = useState(() => localStorage.getItem('ebill_token'));
  const [loading,       setLoading]       = useState(true);
  const [sessionExpired,setSessionExpired] = useState(false);
  const timerRef = useRef(null);

  const resetTimer = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    if (localStorage.getItem('ebill_token')) {
      timerRef.current = setTimeout(() => {
        setSessionExpired(true);
        localStorage.removeItem('ebill_token');
        delete api.defaults.headers.common['Authorization'];
        setToken(null); setUser(null);
      }, TIMEOUT_MS);
    }
  }, []);

  useEffect(() => {
    const events = ['mousedown','keydown','scroll','touchstart'];
    events.forEach(e => window.addEventListener(e, resetTimer));
    resetTimer();
    return () => {
      events.forEach(e => window.removeEventListener(e, resetTimer));
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [resetTimer]);

  useEffect(() => {
    const initAuth = async () => {
      if (!token) { setLoading(false); return; }
      try {
        api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        const res = await api.get('/auth/me');
        setUser(res.data.user);
      } catch {
        localStorage.removeItem('ebill_token');
        setToken(null); setUser(null);
      } finally { setLoading(false); }
    };
    initAuth();
  }, []);

  const login = async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    const { token: t, user: u } = res.data;
    localStorage.setItem('ebill_token', t);
    api.defaults.headers.common['Authorization'] = `Bearer ${t}`;
    setToken(t); setUser(u); setSessionExpired(false);
    return u;
  };

  const logout = async (silent = false) => {
    try { if (!silent && token) await api.post('/auth/logout'); } catch {}
    finally {
      localStorage.removeItem('ebill_token');
      delete api.defaults.headers.common['Authorization'];
      setToken(null); setUser(null);
      if (timerRef.current) clearTimeout(timerRef.current);
    }
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, logout, sessionExpired, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};
