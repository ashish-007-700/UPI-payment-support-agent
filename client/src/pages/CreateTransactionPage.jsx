import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const oswald = { fontFamily: "'Oswald', sans-serif" };
const playfair = { fontFamily: "'Playfair Display', serif" };

function CreateTransactionPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [formData, setFormData] = useState({
    sender_upi: '',
    receiver_upi: '',
    amount: '',
    status: 'DEBITED'
  });
  const [isLoading, setIsLoading] = useState(false);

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
    if (!formData.sender_upi || !formData.receiver_upi || !formData.amount) {
      toast.error('Please fill in all required fields');
      return;
    }

    if (parseFloat(formData.amount) <= 0) {
      toast.error('Amount must be greater than 0');
      return;
    }

    // UPI ID validation (basic)
    const upiPattern = /^[\w.-]+@[\w.-]+$/;
    if (!upiPattern.test(formData.sender_upi)) {
      toast.error('Invalid sender UPI ID format (e.g., user@upi)');
      return;
    }
    if (!upiPattern.test(formData.receiver_upi)) {
      toast.error('Invalid receiver UPI ID format (e.g., merchant@upi)');
      return;
    }

    setIsLoading(true);

    try {
      const response = await api.post('/create-transaction', {
        sender_upi: formData.sender_upi,
        receiver_upi: formData.receiver_upi,
        amount: parseFloat(formData.amount),
        status: formData.status
      });

      if (response.data.success) {
        toast.success(`Transaction created successfully! ID: ${response.data.data.transaction_id}`);
        
        // Reset form
        setFormData({
          sender_upi: '',
          receiver_upi: '',
          amount: '',
          status: 'DEBITED'
        });

        // Navigate to dashboard after 2 seconds
        setTimeout(() => {
          navigate('/client-dashboard');
        }, 2000);
      } else {
        toast.error(response.data.message || 'Failed to create transaction');
      }
    } catch (error) {
      console.error('Error creating transaction:', error);
      toast.error(error.response?.data?.message || 'An error occurred while creating transaction');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#fdf6e9]" style={oswald}>
      <div className="mx-auto max-w-3xl px-6 py-12">
        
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
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-500 text-white shadow-md">
              <svg className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
              </svg>
            </div>
            <div>
              <h1 className="text-3xl font-bold text-stone-900" style={playfair}>
                Create Transaction
              </h1>
              <p className="text-sm text-stone-500 mt-1">
                Initiate a new UPI transaction
              </p>
            </div>
          </div>
        </motion.div>

        {/* Form Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="rounded-2xl border border-stone-200 bg-[#f5ede0] p-8 shadow-md"
        >
          <form onSubmit={handleSubmit} className="space-y-6">
            
            {/* Sender UPI */}
            <div>
              <label htmlFor="sender_upi" className="block text-sm font-semibold text-stone-700 mb-2" style={playfair}>
                Sender UPI ID <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                id="sender_upi"
                name="sender_upi"
                value={formData.sender_upi}
                onChange={handleChange}
                placeholder="e.g., yourname@upi"
                disabled={isLoading}
                className="w-full rounded-xl border border-stone-300 bg-white px-4 py-3 text-sm text-stone-900 placeholder-stone-400 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20 disabled:bg-stone-100 disabled:cursor-not-allowed transition-all"
                style={oswald}
              />
              <p className="mt-1.5 text-xs text-stone-500">
                Format: username@bankname (e.g., test@upi)
              </p>
            </div>

            {/* Receiver UPI */}
            <div>
              <label htmlFor="receiver_upi" className="block text-sm font-semibold text-stone-700 mb-2" style={playfair}>
                Receiver UPI ID <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                id="receiver_upi"
                name="receiver_upi"
                value={formData.receiver_upi}
                onChange={handleChange}
                placeholder="e.g., merchant@upi"
                disabled={isLoading}
                className="w-full rounded-xl border border-stone-300 bg-white px-4 py-3 text-sm text-stone-900 placeholder-stone-400 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20 disabled:bg-stone-100 disabled:cursor-not-allowed transition-all"
                style={oswald}
              />
              <p className="mt-1.5 text-xs text-stone-500">
                The merchant or person receiving the payment
              </p>
            </div>

            {/* Amount */}
            <div>
              <label htmlFor="amount" className="block text-sm font-semibold text-stone-700 mb-2" style={playfair}>
                Amount (₹) <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-500 font-semibold">₹</span>
                <input
                  type="number"
                  id="amount"
                  name="amount"
                  value={formData.amount}
                  onChange={handleChange}
                  placeholder="0.00"
                  min="0"
                  step="0.01"
                  disabled={isLoading}
                  className="w-full rounded-xl border border-stone-300 bg-white pl-8 pr-4 py-3 text-sm text-stone-900 placeholder-stone-400 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20 disabled:bg-stone-100 disabled:cursor-not-allowed transition-all"
                  style={oswald}
                />
              </div>
              <p className="mt-1.5 text-xs text-stone-500">
                Enter the transaction amount in Indian Rupees
              </p>
            </div>

            {/* Status */}
            <div>
              <label htmlFor="status" className="block text-sm font-semibold text-stone-700 mb-2" style={playfair}>
                Transaction Status
              </label>
              <select
                id="status"
                name="status"
                value={formData.status}
                onChange={handleChange}
                disabled={isLoading}
                className="w-full rounded-xl border border-stone-300 bg-white px-4 py-3 text-sm text-stone-900 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20 disabled:bg-stone-100 disabled:cursor-not-allowed transition-all"
                style={oswald}
              >
                <option value="DEBITED">DEBITED - Payment successful</option>
                <option value="NOT_DEBITED">NOT_DEBITED - Payment failed</option>
              </select>
              <p className="mt-1.5 text-xs text-stone-500">
                Select DEBITED for successful payments, NOT_DEBITED for failed ones
              </p>
            </div>

            {/* Info Box */}
            <div className="rounded-xl bg-amber-50 border border-amber-200 p-4">
              <div className="flex gap-3">
                <svg className="h-5 w-5 text-amber-600 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <div>
                  <p className="text-sm font-semibold text-amber-900 mb-1" style={playfair}>Important</p>
                  <p className="text-xs text-amber-800">
                    This creates a transaction record in the system. If you select "NOT_DEBITED" status, 
                    you can later raise a dispute for investigation.
                  </p>
                </div>
              </div>
            </div>

            {/* Submit Button */}
            <div className="flex gap-4 pt-4">
              <button
                type="submit"
                disabled={isLoading}
                className="flex-1 rounded-xl bg-amber-500 px-6 py-3.5 text-sm font-semibold text-white shadow-md transition-all hover:bg-amber-600 hover:shadow-lg active:scale-95 disabled:bg-stone-300 disabled:cursor-not-allowed disabled:shadow-none"
                style={oswald}
              >
                {isLoading ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="h-4 w-4 animate-spin" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    Creating Transaction...
                  </span>
                ) : (
                  'Create Transaction'
                )}
              </button>

              <button
                type="button"
                onClick={() => navigate(-1)}
                disabled={isLoading}
                className="rounded-xl border border-stone-300 bg-white px-6 py-3.5 text-sm font-semibold text-stone-700 transition-all hover:bg-stone-50 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                style={oswald}
              >
                Cancel
              </button>
            </div>
          </form>
        </motion.div>

        {/* Quick Tips */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="mt-6 rounded-xl border border-stone-200 bg-white p-6"
        >
          <h3 className="text-sm font-semibold text-stone-800 mb-3" style={playfair}>Quick Tips</h3>
          <ul className="space-y-2 text-xs text-stone-600">
            <li className="flex items-start gap-2">
              <svg className="h-4 w-4 text-amber-500 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              <span>UPI IDs follow the format: username@provider (e.g., test@upi, merchant@paytm)</span>
            </li>
            <li className="flex items-start gap-2">
              <svg className="h-4 w-4 text-amber-500 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              <span>After creating a transaction, you can track it in your dashboard</span>
            </li>
            <li className="flex items-start gap-2">
              <svg className="h-4 w-4 text-amber-500 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              <span>If a transaction fails (NOT_DEBITED), you can raise a dispute for investigation</span>
            </li>
          </ul>
        </motion.div>

      </div>
    </div>
  );
}

export default CreateTransactionPage;
