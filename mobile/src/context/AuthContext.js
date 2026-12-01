import React, { createContext, useState, useEffect, useCallback } from 'react';
import { authService } from '../services/auth.service';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  // On mount, restore session from secure storage
  useEffect(() => {
    const restoreSession = async () => {
      try {
        const storedToken = await authService.getStoredToken();
        if (storedToken) {
          setToken(storedToken);
          const userData = await authService.getMe();
          setUser(userData.user || userData);
        }
      } catch (error) {
        // Token invalid or expired — clear it
        await authService.logout();
        setToken(null);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    restoreSession();
  }, []);

  const login = useCallback(async (email, password) => {
    console.log('AUTH 1: calling authService.login');

    const result = await authService.login(email, password);

    console.log('AUTH 2: login result:', result);

    setToken(result.token);
    console.log('AUTH 3: token set');

    setUser(result.user);
    console.log('AUTH 4: user set');

    return result;
  }, []);

  const register = useCallback(async (name, email, password) => {
    const result = await authService.register(name, email, password);
    setToken(result.token);
    setUser(result.user);
    return result;
  }, []);

  const logout = useCallback(async () => {
    await authService.logout();
    setToken(null);
    setUser(null);
  }, []);

  const value = {
    user,
    token,
    loading,
    isAuthenticated: !!token,
    login,
    register,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
