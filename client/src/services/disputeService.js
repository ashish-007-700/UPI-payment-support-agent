import api from './api';

/**
 * Raise a dispute for a transaction
 * @param {string} transactionId - The transaction ID to dispute
 * @param {string} reason - Reason for the dispute
 * @returns {Promise<Object>} Response with dispute_id
 */
export const raiseDispute = async (transactionId, reason) => {
  try {
    const response = await api.post('/raise-dispute', {
      transaction_id: transactionId,
      reason: reason
    });
    return {
      success: true,
      data: response.data.data,
      message: response.data.message
    };
  } catch (error) {
    console.error('Error raising dispute:', error);
    return {
      success: false,
      error: error.response?.data?.message || 'Failed to raise dispute'
    };
  }
};

/**
 * Get all disputes for the authenticated user
 * @param {string} userEmail - User's email
 * @param {number} limit - Number of disputes to fetch
 * @returns {Promise<Object>} Response with disputes array
 */
export const getUserDisputes = async (userEmail, limit = 50) => {
  try {
    const response = await api.get('/disputes', {
      params: {
        user_email: userEmail,
        limit: limit
      }
    });
    return {
      success: true,
      data: response.data.data
    };
  } catch (error) {
    console.error('Error fetching disputes:', error);
    return {
      success: false,
      error: error.response?.data?.message || 'Failed to fetch disputes'
    };
  }
};

/**
 * Verify a dispute (testing endpoint)
 * @param {string} transactionId - The transaction ID
 * @returns {Promise<Object>} Verification result
 */
export const verifyDispute = async (transactionId) => {
  try {
    const response = await api.post(`/verify-dispute/${transactionId}`);
    return {
      success: true,
      data: response.data.data,
      message: response.data.message
    };
  } catch (error) {
    console.error('Error verifying dispute:', error);
    return {
      success: false,
      error: error.response?.data?.message || 'Failed to verify dispute'
    };
  }
};
