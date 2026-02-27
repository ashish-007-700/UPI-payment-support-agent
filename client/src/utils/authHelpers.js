// Authentication Helper Functions - token management, validation

const TOKEN_KEY = 'upi_auth_token';
const USER_KEY = 'upi_user';

export const setToken = (token) => {
  localStorage.setItem(TOKEN_KEY, token);
};

export const getToken = () => {
  return localStorage.getItem(TOKEN_KEY);
};

export const removeToken = () => {
  localStorage.removeItem(TOKEN_KEY);
};

export const setUser = (user) => {
  localStorage.setItem(USER_KEY, JSON.stringify(user));
};

export const getUser = () => {
  const user = localStorage.getItem(USER_KEY);
  return user ? JSON.parse(user) : null;
};

export const removeUser = () => {
  localStorage.removeItem(USER_KEY);
};

export const isTokenValid = () => {
  const token = getToken();
  if (!token) return false;
  
  try {
    // Decode JWT token (basic check)
    const payload = JSON.parse(atob(token.split('.')[1]));
    const expiry = payload.exp * 1000; // Convert to milliseconds
    
    return Date.now() < expiry;
  } catch (error) {
    return false;
  }
};
