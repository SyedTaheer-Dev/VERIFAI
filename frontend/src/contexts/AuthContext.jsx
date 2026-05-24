import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { getMe, loginUser, logoutUser, registerUser } from '../lib/api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('verifai_user') || 'null'); }
    catch { return null; }
  });
  const [loading, setLoading] = useState(Boolean(localStorage.getItem('verifai_token')));

  useEffect(() => {
    const token = localStorage.getItem('verifai_token');
    if (!token) { setLoading(false); return; }
    getMe()
      .then(data => {
        setUser(data.user || null);
        localStorage.setItem('verifai_user', JSON.stringify(data.user || null));
      })
      .catch(() => {
        localStorage.removeItem('verifai_token');
        localStorage.removeItem('verifai_user');
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const login = async ({ email, password }) => {
    const data = await loginUser({ email, password });
    localStorage.setItem('verifai_token', data.token);
    localStorage.setItem('verifai_user', JSON.stringify(data.user));
    setUser(data.user);
    return data.user;
  };

  const register = async ({ name, email, password }) => {
    const data = await registerUser({ name, email, password });
    localStorage.setItem('verifai_token', data.token);
    localStorage.setItem('verifai_user', JSON.stringify(data.user));
    setUser(data.user);
    return data.user;
  };

  const logout = async () => {
    try { await logoutUser(); } catch { /* logout should still clear local session */ }
    localStorage.removeItem('verifai_token');
    localStorage.removeItem('verifai_user');
    setUser(null);
  };

  const value = useMemo(() => ({ user, loading, login, register, logout, isAuthenticated: Boolean(user) }), [user, loading]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
