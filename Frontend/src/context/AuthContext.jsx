import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

const AuthContext = createContext(null);

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

/**
 * AuthProvider — wraps the app and provides authentication state + functions.
 *
 * State:
 *   - user: { id, username, email } | null
 *   - token: JWT string | null
 *   - isAuthenticated: boolean
 *   - loading: true while restoring session from localStorage
 *
 * Functions:
 *   - login(email, password) → { success, error? }
 *   - register(username, email, password) → { success, error?, details? }
 *   - logout()
 */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  // Restore session from localStorage on mount
  useEffect(() => {
    try {
      const storedToken = localStorage.getItem('sp_token');
      const storedUser = localStorage.getItem('sp_user');

      if (storedToken && storedUser) {
        // Basic JWT expiry check (without library)
        const payload = JSON.parse(atob(storedToken.split('.')[1]));
        const isExpired = payload.exp * 1000 < Date.now();

        if (!isExpired) {
          setToken(storedToken);
          setUser(JSON.parse(storedUser));
        } else {
          // Token expired — clear storage
          localStorage.removeItem('sp_token');
          localStorage.removeItem('sp_user');
        }
      }
    } catch {
      // Corrupted storage — clear it
      localStorage.removeItem('sp_token');
      localStorage.removeItem('sp_user');
    } finally {
      setLoading(false);
    }
  }, []);

  const login = useCallback(async (email, password) => {
    try {
      const res = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (res.ok && data.token) {
        setToken(data.token);
        setUser(data.user);
        localStorage.setItem('sp_token', data.token);
        localStorage.setItem('sp_user', JSON.stringify(data.user));
        return { success: true };
      }

      return {
        success: false,
        error: data.error || 'Login failed',
        details: data.details,
      };
    } catch {
      return { success: false, error: 'Network error — could not reach server' };
    }
  }, []);

  const register = useCallback(async (username, email, password) => {
    try {
      const res = await fetch(`${API_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, email, password }),
      });

      const data = await res.json();

      if (res.ok) {
        return { success: true };
      }

      return {
        success: false,
        error: data.error || 'Registration failed',
        details: data.details,
      };
    } catch {
      return { success: false, error: 'Network error — could not reach server' };
    }
  }, []);

  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('sp_token');
    localStorage.removeItem('sp_user');
  }, []);

  const value = {
    user,
    token,
    isAuthenticated: !!token,
    loading,
    login,
    register,
    logout,
    API_URL,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

/**
 * useAuth() — hook to access auth state and functions.
 * Must be used inside <AuthProvider>.
 */
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export default AuthContext;
