import React, { createContext, useContext, useState, useCallback } from 'react';
import { api } from '../services/api';

const AuthContext = createContext(null);

const STORAGE_KEY = 'resolveiq_auth';

function loadStoredAuth() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { user: null, token: null };
    const parsed = JSON.parse(raw);
    return {
      user: parsed?.user || null,
      token: parsed?.token || null,
    };
  } catch {
    return { user: null, token: null };
  }
}

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(loadStoredAuth);

  const persistAuth = useCallback((nextAuth) => {
    setAuth(nextAuth);
    if (nextAuth?.user) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextAuth));
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  }, []);

  const login = useCallback(
    async (email, password) => {
      const response = await api.post('/auth/login', { email, password });
      const data = response.data || {};
      const token = data.token || data.accessToken || null;
      const user = data.user || {
        id: data.id,
        name: data.name,
        email: data.email,
        role: data.role,
        department: data.department,
      };
      persistAuth({ user, token });
      return user;
    },
    [persistAuth]
  );

  const logout = useCallback(() => {
    persistAuth({ user: null, token: null });
  }, [persistAuth]);

  return (
    <AuthContext.Provider
      value={{
        user: auth.user,
        token: auth.token,
        isAuthenticated: Boolean(auth.user),
        login,
        logout,
      }}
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
