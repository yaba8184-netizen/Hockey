import { create } from 'zustand';
import api from '../lib/api';
import { User } from '../types';

interface AuthState {
  user: User | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, name: string) => Promise<void>;
  logout: () => void;
  fetchMe: () => Promise<void>;
}

// Simple auth using localStorage + zustand-like pattern with React state
let authListeners: Array<() => void> = [];
let authState = {
  user: null as User | null,
  isLoading: true,
};

export const getAuthState = () => authState;

export const login = async (email: string, password: string): Promise<User> => {
  const { data } = await api.post('/auth/login', { email, password });
  const { user, accessToken, refreshToken } = data.data;
  localStorage.setItem('accessToken', accessToken);
  localStorage.setItem('refreshToken', refreshToken);
  authState = { user, isLoading: false };
  authListeners.forEach(fn => fn());
  return user;
};

export const register = async (email: string, password: string, name: string): Promise<User> => {
  const { data } = await api.post('/auth/register', { email, password, name });
  const { user, accessToken, refreshToken } = data.data;
  localStorage.setItem('accessToken', accessToken);
  localStorage.setItem('refreshToken', refreshToken);
  authState = { user, isLoading: false };
  authListeners.forEach(fn => fn());
  return user;
};

export const logout = () => {
  localStorage.removeItem('accessToken');
  localStorage.removeItem('refreshToken');
  authState = { user: null, isLoading: false };
  authListeners.forEach(fn => fn());
  window.location.href = '/login';
};

export const fetchMe = async () => {
  try {
    const token = localStorage.getItem('accessToken');
    if (!token) { authState = { user: null, isLoading: false }; return; }
    const { data } = await api.get('/auth/me');
    authState = { user: data.data.user, isLoading: false };
  } catch {
    authState = { user: null, isLoading: false };
  }
  authListeners.forEach(fn => fn());
};

import { useState, useEffect } from 'react';
export const useAuth = () => {
  const [, rerender] = useState(0);
  useEffect(() => {
    const fn = () => rerender(n => n + 1);
    authListeners.push(fn);
    return () => { authListeners = authListeners.filter(f => f !== fn); };
  }, []);
  return authState;
};
