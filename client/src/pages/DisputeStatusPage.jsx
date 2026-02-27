import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getUserDisputes } from '../services/disputeService';
import toast from 'react-hot-toast';

const oswald = { fontFamily: "'Oswald', sans-serif" };
const playfair = { fontFamily: "'Playfair Display', serif" };

function DisputeStatusPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  
  const [disputes, setDisputes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [autoRefresh, setAutoRefresh] = useState(true);

  // Get dispute ID from navigation state (if coming from raise dispute page)
  const newDisputeId = location.state?.disputeId;

  useEffect(() => {
    fetchDisputes();
    
    // Auto-refresh every 5 seconds if enabled
    let interval;
    if (autoRefresh) {
      interval = setInterval(() => {
        fetchDisputes(true); // Silent refresh
      }, 5000);
    }
    
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [autoRefresh, user]);

  const fetchDisputes = async (silent = false) => {
    if (!user?.email) {
      navigate('/login');
      return;
    }

    try {
      if (!silent) setLoading(true);
      
      const response = await getUserDisputes(user.email, 50);
      
      if (response.success) {
        setDisputes(response.data.disputes || []);
      }
    } catch (error) {
      console.error('Error fetching disputes:', error);
      if (!silent) {
        toast.error('Failed to load disputes');
      }
    } finally {
      if (!silent) setLoading(false);
    }
  };

  const getStatusInfo = (status) => {
    const statusMap = {
      'PENDING_VERIFICATION': {
        color: 'bg-yellow-100 text-yellow-700 border-yellow-200',
        icon: '⏳',
        label: 'Pending Verification',
        description: 'Your dispute has been received and is queued for verification'
      },
      'IN_PROGRESS': {
        color: 'bg-blue-100 text-blue-700 border-blue-200',
        icon: '🔄',
        label: 'In Progress',
        description: 'Verification is currently in progress - checking bank and merchant records'
      },
      'RESOLVED_REFUND': {
        color: 'bg-green-100 text-green-700 border-green-200',
        icon: '✅',
        label: 'Resolved - Refund Approved',
        description: 'Your dispute has been approved and refund has been processed'
      },
      'CLOSED': {
        color: 'bg-stone-100 text-stone-600 border-stone-200',
        icon: '❌',
        label: 'Closed',
        description: 'Dispute was reviewed and closed - no refund required'
      },
      'REFUND_FAILED': {
        color: 'bg-red-100 text-red-700 border-red-200',
        icon: '⚠️',
        label: 'Refund Failed',
        description: 'Refund was approved but processing failed - contact support'
      },
      'MANUAL_REVIEW': {
        color: 'bg-orange-100 text-orange-700 border-orange-200',
        icon: '👤',
        label: 'Manual Review Required',
        description: 'Case requires human review - you will be contacted soon'
      }
    };
    
    return statusMap[status] || statusMap['PENDING_VERIFICATION'];
  };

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

  return (
    <div className="min-h-screen bg-[#fdf6e9]" style={oswald}>
      <div className="mx-auto max-w-5xl px-6 py-12">
        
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
          <div className="flex items-start justify-between">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-orange-500 text-white shadow-md">
                <svg className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
              </div>
              <div>
                <h1 className="text-3xl font-bold text-stone-900" style={playfair}>
                  Dispute Status
                </h1>
                <p className="text-sm text-stone-500 mt-1">
                  Track your dispute resolution progress
                </p>
              </div>
            </div>

            {/* Auto-refresh toggle */}
            <div className="flex items-center gap-2">
              <label className="flex items-center gap-2 text-sm text-stone-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={autoRefresh}
                  onChange={(e) => setAutoRefresh(e.target.checked)}
                  className="rounded border-stone-300 text-orange-500 focus:ring-orange-500"
                />
                Auto-refresh
              </label>
            </div>
          </div>
        </motion.div>

        {/* Loading State */}
        {loading ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="rounded-2xl border border-stone-200 bg-[#f5ede0] p-12 text-center"
          >
            <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-4 border-stone-300 border-t-orange-500"></div>
            <p className="text-base font-semibold text-stone-700" style={playfair}>Loading disputes...</p>
          </motion.div>
        ) : disputes.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="rounded-2xl border border-dashed border-stone-300 bg-[#f5ede0] px-8 py-14 text-center"
          >
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-stone-100">
              <svg className="h-6 w-6 text-stone-400" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            </div>
            <p className="text-base font-semibold text-stone-700" style={playfair}>No disputes found</p>
            <p className="mt-1 text-sm text-stone-400">
              You haven't raised any disputes yet
            </p>
          </motion.div>
        ) : (
          <div className="space-y-4">
            {disputes.map((dispute, index) => {
              const statusInfo = getStatusInfo(dispute.status);
              const isNew = dispute._id === newDisputeId;
              
              return (
                <motion.div
                  key={dispute._id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.05 }}
                  className={`rounded-2xl border-2 ${isNew ? 'border-orange-400 shadow-lg' : 'border-stone-200'} bg-[#f5ede0] p-6`}
                >
                  {/* Status Badge */}
                  <div className="mb-4 flex items-start justify-between">
                    <div className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-sm font-semibold ${statusInfo.color}`}>
                      <span className="text-lg">{statusInfo.icon}</span>
                      {statusInfo.label}
                    </div>
                    {isNew && (
                      <span className="rounded-full bg-orange-500 px-3 py-1 text-xs font-bold text-white">
                        NEW
                      </span>
                    )}
                  </div>

                  {/* Transaction & Dispute Info */}
                  <div className="mb-4 grid grid-cols-2 gap-4 rounded-xl bg-white p-4">
                    <div>
                      <p className="text-xs text-stone-500">Transaction ID</p>
                      <p className="mt-1 font-semibold text-stone-900">{dispute.transaction_id}</p>
                    </div>
                    <div>
                      <p className="text-xs text-stone-500">Filed On</p>
                      <p className="mt-1 font-semibold text-stone-900">{formatDate(dispute.created_at)}</p>
                    </div>
                    {dispute.resolved_at && (
                      <div className="col-span-2">
                        <p className="text-xs text-stone-500">Resolved On</p>
                        <p className="mt-1 font-semibold text-stone-900">{formatDate(dispute.resolved_at)}</p>
                      </div>
                    )}
                  </div>

                  {/* Reason */}
                  <div className="mb-4 rounded-xl bg-white p-4">
                    <p className="text-xs text-stone-500 mb-1">Reason</p>
                    <p className="text-sm text-stone-800">{dispute.reason}</p>
                  </div>

                  {/* Status Description */}
                  <div className={`rounded-xl border p-4 ${statusInfo.color}`}>
                    <p className="text-sm font-medium">
                      {statusInfo.description}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}

        {/* Info Box */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="mt-6 rounded-xl border border-stone-200 bg-white p-6"
        >
          <h3 className="text-base font-semibold text-stone-900 mb-3" style={playfair}>
            About Automatic Verification
          </h3>
          <div className="space-y-2 text-sm text-stone-600">
            <p>
              <strong>How it works:</strong> Our system automatically verifies disputes by cross-checking bank records and merchant payment confirmations.
            </p>
            <p>
              <strong>Processing time:</strong> Most disputes are verified within 10-30 seconds after submission.
            </p>
            <p>
              <strong>Status updates:</strong> You'll see status changes in real-time as verification progresses.
            </p>
            <p>
              <strong>Refunds:</strong> Approved refunds are processed automatically to your original payment method.
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

export default DisputeStatusPage;
