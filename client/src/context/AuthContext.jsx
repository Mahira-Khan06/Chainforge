import React, { createContext, useState, useEffect, useCallback } from 'react';
import { login as apiLogin, register as apiRegister, getMe } from '../api/auth';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // On mount: restore session from stored token
  useEffect(() => {
    const restoreSession = async () => {
      const token = localStorage.getItem('cf_token');
      if (!token) { setLoading(false); return; }
      try {
        const { user } = await getMe();
        setUser(user);
      } catch {
        localStorage.removeItem('cf_token');
        localStorage.removeItem('cf_user');
      } finally {
        setLoading(false);
      }
    };
    restoreSession();
  }, []);

  const login = useCallback(async ({ email, password }) => {
    const { token, user } = await apiLogin({ email, password });
    localStorage.setItem('cf_token', token);
    localStorage.setItem('cf_user', JSON.stringify(user));
    setUser(user);
    return user;
  }, []);

  const register = useCallback(async ({ name, email, password }) => {
    const { token, user } = await apiRegister({ name, email, password });
    localStorage.setItem('cf_token', token);
    localStorage.setItem('cf_user', JSON.stringify(user));
    setUser(user);
    return user;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('cf_token');
    localStorage.removeItem('cf_user');
    setUser(null);
  }, []);

  const updateUser = useCallback((updatedUser) => {
    setUser(updatedUser);
    localStorage.setItem('cf_user', JSON.stringify(updatedUser));
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, isAuthenticated: !!user, login, register, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export default AuthContext;