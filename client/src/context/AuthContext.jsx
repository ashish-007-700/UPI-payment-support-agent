// AuthContext - Global authentication state management
import { createContext, useContext, useState, useEffect } from 'react';
import * as authService from '../services/authService';
import { getUser } from '../utils/authHelpers';

const AuthContext = createContext(null);

// Helper function to determine user role from email domain
const getUserRole = (email) => {
  if (!email) return 'client';
  
  if (email.endsWith('.com')) {
    return 'client';
  } else if (email.endsWith('.org')) {
    return 'merchant';
  } else if (email.endsWith('.in')) {
    return 'admin';
  }
  return 'client'; // default
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [role, setRole] = useState(null);

  useEffect(() => {
    // Check if user is already logged in on mount
    const loadUser = async () => {
      try {
        const storedUser = getUser();
        if (storedUser) {
          const currentUser = await authService.getCurrentUser();
          const userData = currentUser || storedUser;
          setUser(userData);
          setRole(getUserRole(userData.email));
        }
      } catch (error) {
        console.error('Failed to load user:', error);
      } finally {
        setLoading(false);
      }
    };
    
    loadUser();
  }, []);

  const login = async (credentials) => {
    try {
      const response = await authService.login(credentials);
      if (response.success) {
        setUser(response.data);
        setRole(getUserRole(response.data.email));
        return { success: true, role: getUserRole(response.data.email) };
      }
      return response;
    } catch (error) {
      throw error;
    }
  };

  const register = async (userData) => {
    try {
      const response = await authService.register(userData);
      if (response.success) {
        setUser(response.data);
        setRole(getUserRole(response.data.email));
        return { success: true, role: getUserRole(response.data.email) };
      }
      return response;
    } catch (error) {
      throw error;
    }
  };

  const logout = () => {
    authService.logout();
    setUser(null);
    setRole(null);
  };

  const value = {
    user,
    role,
    loading,
    login,
    register,
    logout,
    isAuthenticated: !!user,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};
