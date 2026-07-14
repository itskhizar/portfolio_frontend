import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Handles standard logout
  const handleLogout = useCallback(() => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    setUser(null);
    setIsAuthenticated(false);
  }, []);

  // Verifies the session by calling the /users/me endpoint
  // NOTE: /users/me IS wrapped by ResponseInterceptor → { success, data: { ...user } }
  const checkAuthStatus = useCallback(async () => {
    const token = localStorage.getItem('access_token');
    if (!token) {
      setIsLoading(false);
      return;
    }

    try {
      const res = await api.get('/users/me');
      // ResponseInterceptor wraps: { success, statusCode, data: {...} }
      const userData = res.data?.data ?? res.data;
      if (userData) {
        setUser(userData);
        setIsAuthenticated(true);
      }
    } catch (err) {
      console.error('Failed to verify session:', err);
      if (err.response?.status === 401) {
        handleLogout();
      }
    } finally {
      setIsLoading(false);
    }
  }, [handleLogout]);

  // Handles standard login
  // NOTE: /auth/login bypasses ResponseInterceptor → returns { access_token, refresh_token, user } directly
  const handleLogin = async (email, password) => {
    try {
      const res = await api.post('/auth/login', { email, password });
      // Auth endpoints return plain { access_token, refresh_token, user } - no wrapper
      const { access_token, refresh_token, user: userData } = res.data;

      localStorage.setItem('access_token', access_token);
      if (refresh_token) localStorage.setItem('refresh_token', refresh_token);

      setUser(userData);
      setIsAuthenticated(true);
      return userData;
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  };

  // Password change wrapper
  // NOTE: /auth/change-password also bypasses interceptor; /users/me is wrapped
  const handleChangePassword = async (currentPassword, newPassword) => {
    try {
      const res = await api.post('/auth/change-password', { currentPassword, newPassword });
      // Re-query current profile to update first_login_complete status
      const userRes = await api.get('/users/me');
      const userData = userRes.data?.data ?? userRes.data;
      if (userData) {
        setUser(userData);
      }
      return res.data;
    } catch (error) {
      console.error('Change password error:', error);
      throw error;
    }
  };

  // Listen to global logout event broadcasted by api.js when token refresh fails
  useEffect(() => {
    const onGlobalLogout = () => {
      handleLogout();
    };

    window.addEventListener('auth_logout', onGlobalLogout);

    // Check initial auth status on mount
    checkAuthStatus();

    return () => {
      window.removeEventListener('auth_logout', onGlobalLogout);
    };
  }, [checkAuthStatus, handleLogout]);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated,
        isLoading,
        login: handleLogin,
        logout: handleLogout,
        changePassword: handleChangePassword,
        checkAuthStatus,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
