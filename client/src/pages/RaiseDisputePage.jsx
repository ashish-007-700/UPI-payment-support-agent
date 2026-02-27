import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { getUserTransactions } from '../services/dashboardService';
import { raiseDispute } from '../services/disputeService';

const oswald = { fontFamily: "'Oswald', sans-serif" };
const playfair = { fontFamily: "'Playfair Display', serif" };

const disputeReasons = [
  'Money debited but not received by merchant',
  'Transaction failed but money was deducted',
  'Wrong amount debited',
  'Duplicate transaction',
  'Unauthorized transaction',
  'Service not provided after payment',
  'Product not received after payment',
  'Refund not received',
  'Other'
];

function RaiseDisputePage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [transactions, setTransactions] = useState([]);
  const [loadingTransactions, setLoadingTransactions] = useState(true);
  const [formData, setFormData] = useState({
    transaction_id: '',
    reason: '',
    customReason: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Fetch user transactions on mount
  useEffect(() => {
    const fetchTransactions = async () => {
      if (!user?.email) {
        toast.error('User email not found. Please login again.');
        navigate('/login');
        return;
      }

      try {
        setLoadingTransactions(true);
        const response = await getUserTransactions(user.email, 50);
        
        if (response.success) {
          // Filter transactions that can be disputed (NOT_DEBITED or DEBITED without existing disputes)
          const disputeableTransactions = response.data.transactions.filter(
            txn => txn.status === 'NOT_DEBITED' || txn.status === 'DEBITED'
          );
          setTransactions(disputeableTransactions);
          
          if (disputeableTransactions.length === 0) {
            toast.error('No transactions available for dispute. Create a transaction first.');
          }
        } else {
          toast.error('Failed to fetch transactions');
        }
      } catch (error) {
        console.error('Error fetching transactions:', error);
        toast.error('Failed to load transactions');
      } finally {
        setLoadingTransactions(false);
      }
    };

    fetchTransactions();
  }, [user, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validation
    if (!formData.transaction_id) {
      toast.error('Please select a transaction');
      return;
    }

    if (!formData.reason) {
      toast.error('Please select a reason for the dispute');
      return;
    }

    // If "Other" is selected, require custom reason
    if (formData.reason === 'Other' && !formData.customReason.trim()) {
      toast.error('Please provide a detailed reason for your dispute');
      return;
    }

    const finalReason = formData.reason === 'Other' ? formData.customReason : formData.reason;

    setIsSubmitting(true);

    try {
      const response = await raiseDispute(formData.transaction_id, finalReason);

      if (response.success) {
        toast.success(`Dispute raised successfully! Dispute ID: ${response.data.dispute_id}`);
        toast.success('🔄 Automatic verification started - tracking status...', { 
          duration: 3000,
          icon: '⚡' 
        });
        
        // Navigate to dispute status page to show real-time progress
        setTimeout(() => {
          navigate('/dispute-status', { 
            state: { disputeId: response.data.dispute_id }
          });
        }, 1500);
      } else {
        toast.error(response.error || 'Failed to raise dispute');
      }
    } catch (error) {
      console.error('Error raising dispute:', error);
      toast.error('An error occurred while raising the dispute');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Format date
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Format amount
  const formatAmount = (amount) => {
    if (!amount) return '₹0.00';
    return `₹${parseFloat(amount).toFixed(2)}`;
  };

  const selectedTransaction = transactions.find(t => t.transaction_id === formData.transaction_id);

  return (
    <div className="min-h-screen bg-[#fdf6e9]" style={oswald}>
      <div className="mx-auto max-w-4xl px-6 py-12">
        
        {/* Back Button */}
        <motion.button
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          onClick={() => navigate(-1)}
          className="mb-6 flex items-center gap-2 text-sm font-medium text-stone-600 hover:text-amber-600 transition-colors"
        >
          <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
          Back to Dashboard
        </motion.button>

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-8"
        >
          <div className="mb-4 flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-orange-500 text-white shadow-md">
              <svg className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
              </svg>
            </div>
            <div>
              <h1 className="text-3xl font-bold text-stone-900" style={playfair}>
                Raise Dispute
              </h1>
              <p className="text-sm text-stone-500 mt-1">
                File a complaint about a problematic transaction
              </p>
            </div>
          </div>
        </motion.div>

        {/* Loading State */}
        {loadingTransactions ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="rounded-2xl border border-stone-200 bg-[#f5ede0] p-12 text-center"
          >
            <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-4 border-stone-300 border-t-orange-500"></div>
            <p className="text-base font-semibold text-stone-700" style={playfair}>Loading your transactions...</p>
          </motion.div>
        ) : (
          <>
            {/* Form Card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="rounded-2xl border border-stone-200 bg-[#f5ede0] p-8 shadow-md"
            >
              <form onSubmit={handleSubmit} className="space-y-6">
                
                {/* Select Transaction */}
                <div>
                  <label htmlFor="transaction_id" className="block text-sm font-semibold text-stone-700 mb-2" style={playfair}>
                    Select Transaction <span className="text-red-500">*</span>
                  </label>
                  {transactions.length === 0 ? (
                    <div className="rounded-xl border border-orange-200 bg-orange-50 p-4">
                      <p className="text-sm text-orange-700">
                        No transactions available for dispute. Please create a transaction first.
                      </p>
                    </div>
                  ) : (
                    <select
                      id="transaction_id"
                      name="transaction_id"
                      value={formData.transaction_id}
                      onChange={handleChange}
                      disabled={isSubmitting}
                      className="w-full rounded-xl border border-stone-300 bg-white px-4 py-3 text-sm text-stone-900 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20 disabled:bg-stone-100 disabled:cursor-not-allowed transition-all"
                      style={oswald}
                    >
                      <option value="">-- Select a transaction --</option>
                      {transactions.map((txn) => (
                        <option key={txn.transaction_id} value={txn.transaction_id}>
                          {txn.transaction_id} - {formatAmount(txn.amount)} ({txn.status}) - {formatDate(txn.created_at)}
                        </option>
                      ))}
                    </select>
                  )}
                  <p className="mt-1.5 text-xs text-stone-500">
                    Choose the transaction you want to dispute
                  </p>
                </div>

                {/* Transaction Details Preview */}
                {selectedTransaction && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className="rounded-xl border border-stone-200 bg-white p-5"
                  >
                    <h3 className="text-sm font-semibold text-stone-700 mb-3" style={playfair}>
                      Transaction Details
                    </h3>
                    <div className="grid grid-cols-2 gap-3 text-xs">
                      <div>
                        <span className="text-stone-500">Transaction ID:</span>
                        <p className="font-semibold text-stone-900 mt-0.5">{selectedTransaction.transaction_id}</p>
                      </div>
                      <div>
                        <span className="text-stone-500">Amount:</span>
                        <p className="font-semibold text-amber-600 mt-0.5">{formatAmount(selectedTransaction.amount)}</p>
                      </div>
                      <div>
                        <span className="text-stone-500">From:</span>
                        <p className="font-semibold text-stone-900 mt-0.5">{selectedTransaction.sender_upi}</p>
                      </div>
                      <div>
                        <span className="text-stone-500">To:</span>
                        <p className="font-semibold text-stone-900 mt-0.5">{selectedTransaction.receiver_upi}</p>
                      </div>
                      <div>
                        <span className="text-stone-500">Status:</span>
                        <p className="font-semibold text-stone-900 mt-0.5">{selectedTransaction.status}</p>
                      </div>
                      <div>
                        <span className="text-stone-500">Date:</span>
                        <p className="font-semibold text-stone-900 mt-0.5">{formatDate(selectedTransaction.created_at)}</p>
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* Dispute Reason */}
                <div>
                  <label htmlFor="reason" className="block text-sm font-semibold text-stone-700 mb-2" style={playfair}>
                    Reason for Dispute <span className="text-red-500">*</span>
                  </label>
                  <select
                    id="reason"
                    name="reason"
                    value={formData.reason}
                    onChange={handleChange}
                    disabled={isSubmitting}
                    className="w-full rounded-xl border border-stone-300 bg-white px-4 py-3 text-sm text-stone-900 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20 disabled:bg-stone-100 disabled:cursor-not-allowed transition-all"
                    style={oswald}
                  >
                    <option value="">-- Select a reason --</option>
                    {disputeReasons.map((reason, index) => (
                      <option key={index} value={reason}>{reason}</option>
                    ))}
                  </select>
                  <p className="mt-1.5 text-xs text-stone-500">
                    Select the issue you're facing with this transaction
                  </p>
                </div>

                {/* Custom Reason (shown when "Other" is selected) */}
                {formData.reason === 'Other' && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                  >
                    <label htmlFor="customReason" className="block text-sm font-semibold text-stone-700 mb-2" style={playfair}>
                      Describe Your Issue <span className="text-red-500">*</span>
                    </label>
                    <textarea
                      id="customReason"
                      name="customReason"
                      value={formData.customReason}
                      onChange={handleChange}
                      placeholder="Please provide detailed information about your dispute..."
                      rows={4}
                      disabled={isSubmitting}
                      className="w-full rounded-xl border border-stone-300 bg-white px-4 py-3 text-sm text-stone-900 placeholder-stone-400 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20 disabled:bg-stone-100 disabled:cursor-not-allowed transition-all resize-none"
                      style={oswald}
                    />
                    <p className="mt-1.5 text-xs text-stone-500">
                      Provide as much detail as possible to help us investigate
                    </p>
                  </motion.div>
                )}

                {/* Info Box */}
                <div className="rounded-xl bg-orange-50 border border-orange-200 p-4">
                  <div className="flex gap-3">
                    <svg className="h-5 w-5 text-orange-600 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <div>
                      <p className="text-sm font-semibold text-orange-900 mb-1" style={playfair}>⚡ Instant Automatic Verification</p>
                      <ul className="text-xs text-orange-800 space-y-1">
                        <li>• <strong>Step 1:</strong> Dispute registered in system (instant)</li>
                        <li>• <strong>Step 2:</strong> Auto-verification starts within 10 seconds</li>
                        <li>• <strong>Step 3:</strong> Bank & merchant records cross-checked</li>
                        <li>• <strong>Step 4:</strong> Decision made (refund/close/review)</li>
                        <li>• <strong>Step 5:</strong> Approved refunds processed automatically</li>
                        <li className="mt-2 pt-2 border-t border-orange-200">
                          💡 <strong>Track real-time status</strong> after submission!
                        </li>
                      </ul>
                    </div>
                  </div>
                </div>

                {/* Submit Buttons */}
                <div className="flex gap-4 pt-4">
                  <button
                    type="button"
                    onClick={() => navigate(-1)}
                    disabled={isSubmitting}
                    className="flex-1 rounded-xl border-2 border-stone-300 bg-white px-6 py-3 text-sm font-semibold text-stone-700 hover:bg-stone-50 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                    style={oswald}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting || transactions.length === 0}
                    className="flex-1 rounded-xl bg-orange-500 px-6 py-3 text-sm font-semibold text-white hover:bg-orange-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-md hover:shadow-lg"
                    style={oswald}
                  >
                    {isSubmitting ? (
                      <span className="flex items-center justify-center gap-2">
                        <svg className="h-4 w-4 animate-spin" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Submitting...
                      </span>
                    ) : (
                      'Raise Dispute'
                    )}
                  </button>
                </div>
              </form>
            </motion.div>

            {/* Help Section */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="mt-6 rounded-xl border border-stone-200 bg-white p-6"
            >
              <h3 className="text-base font-semibold text-stone-900 mb-3" style={playfair}>
                Need Help?
              </h3>
              <div className="space-y-2 text-sm text-stone-600">
                <p>
                  <strong>Before raising a dispute:</strong> Check if the transaction status is correct. Sometimes payments take time to reflect.
                </p>
                <p>
                  <strong>Resolution time:</strong> Most disputes are resolved within 24-48 hours through our automated verification system.
                </p>
                <p>
                  <strong>Contact support:</strong> For urgent matters, reach out to our support team at support@upidispute.com
                </p>
              </div>
            </motion.div>
          </>
        )}
      </div>
    </div>
  );
}

export default RaiseDisputePage;
