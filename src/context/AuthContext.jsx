import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import client, { setAuthToken, getStoredToken } from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [tenant, setTenant] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadSession = useCallback(async () => {
    const token = getStoredToken();
    if (!token) {
      setLoading(false);
      return;
    }
    setAuthToken(token);
    try {
      const { data } = await client.get('/auth/me');
      setUser(data.user);
      setTenant(data.tenant);
    } catch {
      setAuthToken(null);
      setUser(null);
      setTenant(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSession();
  }, [loadSession]);

  function applySession({ token, user, tenant }) {
    setAuthToken(token);
    setUser(user);
    setTenant(tenant);
  }

  async function login(email, password) {
    const { data } = await client.post('/auth/login', { email, password });
    applySession(data);
    return data;
  }

  async function register(payload) {
    const { data } = await client.post('/auth/register', payload);
    applySession(data);
    return data;
  }

  function logout() {
    setAuthToken(null);
    setUser(null);
    setTenant(null);
  }

  function updateTenant(nextTenant) {
    setTenant((prev) => ({ ...prev, ...nextTenant }));
  }

  return (
    <AuthContext.Provider
      value={{ user, tenant, loading, login, register, logout, updateTenant }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
