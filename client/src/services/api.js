// API Service - handles all backend communication
import axios from 'axios';
import { getToken } from '../utils/authHelpers';

const API_BASE_URL = 'http://localhost:5000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

// Request interceptor to add JWT token to headers
api.interceptors.request.use(
  (config) => {
    const token = getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid - redirect to login
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// API Methods
export const createTransaction = async (transactionData) => {
  const response = await api.post('/create-transaction', transactionData);
  return response.data;
};

export const raiseDispute = async (disputeData) => {
  const response = await api.post('/raise-dispute', disputeData);
  return response.data;
};

export const verifyDispute = async (transactionId) => {
  const response = await api.post(`/verify-dispute/${transactionId}`);
  return response.data;
};

export const checkHealth = async () => {
  const response = await api.get('/');
  return response.data;
};

export default api;

