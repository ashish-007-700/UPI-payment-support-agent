// Authentication Service - handles login, register, logout API calls
import api from './api';
import { setToken, getToken, removeToken, setUser, removeUser } from '../utils/authHelpers';

export const login = async (credentials) => {
  try {
    const response = await api.post('/auth/login', credentials);
    
    if (response.data.success) {
      const { token, ...user } = response.data.data;
      setToken(token);
      setUser(user);
      return response.data;
    }
    
    return response.data;
  } catch (error) {
    throw error.response?.data || { success: false, message: 'Login failed' };
  }
};

export const register = async (userData) => {
  try {
    const response = await api.post('/auth/register', userData);
    
    if (response.data.success) {
      const { token, ...user } = response.data.data;
      setToken(token);
      setUser(user);
      return response.data;
    }
    
    return response.data;
  } catch (error) {
    throw error.response?.data || { success: false, message: 'Registration failed' };
  }
};

export const logout = () => {
  removeToken();
  removeUser();
};

export const getCurrentUser = async () => {
  try {
    const token = getToken();
    if (!token) return null;
    
    const response = await api.get('/auth/me');
    
    if (response.data.success) {
      return response.data.data;
    }
    
    return null;
  } catch (error) {
    logout();
    return null;
  }
};

export const isAuthenticated = () => {
  const token = getToken();
  return !!token;
};
