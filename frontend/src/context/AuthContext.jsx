import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import api, { TOKEN_KEY } from '../api.js';

const AuthContext = createContext(null);
const FARMER_KEY = 'njoro_farmer';

function readStoredFarmer() {
  try {
    return JSON.parse(localStorage.getItem(FARMER_KEY));
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));
  const [farmer, setFarmer] = useState(readStoredFarmer);

  const login = useCallback(async (phone, password) => {
    const { data } = await api.post('/auth/login', { phone, password });
    localStorage.setItem(TOKEN_KEY, data.token);
    localStorage.setItem(FARMER_KEY, JSON.stringify(data.farmer));
    setToken(data.token);
    setFarmer(data.farmer);
    return data.farmer; // lets the login page redirect by role
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(FARMER_KEY);
    setToken(null);
    setFarmer(null);
  }, []);

  const value = useMemo(
    () => ({ token, farmer, isAuthenticated: !!token, isAdmin: farmer?.role === 'Admin', login, logout }),
    [token, farmer, login, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
