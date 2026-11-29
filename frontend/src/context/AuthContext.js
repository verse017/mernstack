import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';
import { AUTH_API } from '../api';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const stored = localStorage.getItem('rte_user');
      return stored ? JSON.parse(stored) : null;
    } catch (e) {
      return null;
    }
  });

  const [token, setToken] = useState(() => {
    return localStorage.getItem('rte_token') || null;
  });

  const [authModal, setAuthModal] = useState({ isOpen: false, tab: 'login' });

  useEffect(() => {
    if (token) {
      localStorage.setItem('rte_token', token);
    } else {
      localStorage.removeItem('rte_token');
    }
  }, [token]);

  useEffect(() => {
    if (user) {
      localStorage.setItem('rte_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('rte_user');
    }
  }, [user]);

  const login = async (email, password) => {
    const res = await axios.post(`${AUTH_API}/login`, { email, password });
    if (res.data && res.data.token) {
      setToken(res.data.token);
      setUser(res.data.user);
      return res.data.user;
    }
    throw new Error('Invalid response from server');
  };

  const signup = async (name, email, password, phone) => {
    const res = await axios.post(`${AUTH_API}/signup`, { name, email, password, phone });
    if (res.data && res.data.token) {
      setToken(res.data.token);
      setUser(res.data.user);
      return res.data.user;
    }
    throw new Error('Invalid response from server');
  };

  const logout = () => {
    setToken(null);
    setUser(null);
  };

  const openAuth = (tab = 'login') => {
    setAuthModal({ isOpen: true, tab });
  };

  const closeAuth = () => {
    setAuthModal({ isOpen: false, tab: 'login' });
  };

  return (
    <AuthContext.Provider value={{
      user,
      token,
      login,
      signup,
      logout,
      authModal,
      openAuth,
      closeAuth
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
