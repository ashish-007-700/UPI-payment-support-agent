import api from './api';

/**
 * Dashboard Service
 * API calls for fetching transactions, disputes, and dashboard stats
 */

// ====================================
// Transactions
// ====================================

/**
 * Fetch user's transactions
 * @param {string} userEmail - User's email address
 * @param {number} limit - Max number of transactions to fetch
 */
export const getUserTransactions = async (userEmail, limit = 50) => {
  try {
    const response = await api.get(`/transactions?user_email=${userEmail}&limit=${limit}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching user transactions:', error);
    throw error;
  }
};

/**
 * Fetch all transactions (admin only)
 * @param {number} limit - Max number of transactions to fetch
 */
export const getAllTransactions = async (limit = 100) => {
  try {
    const response = await api.get(`/transactions/all?limit=${limit}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching all transactions:', error);
    throw error;
  }
};

// ====================================
// Disputes
// ====================================

/**
 * Fetch user's disputes
 * @param {string} userEmail - User's email address
 * @param {number} limit - Max number of disputes to fetch
 */
export const getUserDisputes = async (userEmail, limit = 50) => {
  try {
    const response = await api.get(`/disputes?user_email=${userEmail}&limit=${limit}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching user disputes:', error);
    throw error;
  }
};

/**
 * Fetch all disputes (admin only)
 * @param {number} limit - Max number of disputes to fetch
 */
export const getAllDisputes = async (limit = 100) => {
  try {
    const response = await api.get(`/disputes/all?limit=${limit}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching all disputes:', error);
    throw error;
  }
};

// ====================================
// Dashboard Stats
// ====================================

/**
 * Calculate dashboard statistics from transactions and disputes
 * @param {Array} transactions - User's transactions
 * @param {Array} disputes - User's disputes
 */
export const calculateDashboardStats = (transactions, disputes) => {
  const totalTransactions = transactions.length;
  
  const activeDisputes = disputes.filter(
    d => d.status === 'PENDING_VERIFICATION' || d.status === 'IN_PROGRESS'
  ).length;
  
  const resolvedDisputes = disputes.filter(
    d => d.status === 'RESOLVED_REFUND' || d.status === 'CLOSED'
  ).length;
  
  return {
    totalTransactions,
    activeDisputes,
    resolvedDisputes
  };
};

export default {
  getUserTransactions,
  getAllTransactions,
  getUserDisputes,
  getAllDisputes,
  calculateDashboardStats
};
