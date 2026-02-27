import React, { useState, useEffect, useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { Link, useLocation } from 'react-router-dom';
import toast from 'react-hot-toast';
import { getUserTransactions, getUserDisputes, calculateDashboardStats } from '../services/dashboardService';
import { verifyDispute } from '../services/disputeService';

const oswald   = { fontFamily: "'Oswald', sans-serif" };
const playfair = { fontFamily: "'Playfair Display', serif", letterSpacing: "-0.5px" };

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  show:   { opacity: 1, y: 0 },
};

const quickActions = [
  {
    title: 'Transaction History',
    description: 'View all merchant transactions and payment records',
    icon: (
      <svg className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
      </svg>
    ),
    link: '/transactions',
    accent: 'bg-amber-500',
    light: 'bg-amber-100 text-amber-600',
  },
  {
    title: 'Manage Disputes',
    description: 'Handle and respond to customer dispute claims',
    icon: (
      <svg className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 6l3 1m0 0l-3 9a5.002 5.002 0 006.001 0M6 7l3 9M6 7l6-2m6 2l3-1m-3 1l-3 9a5.002 5.002 0 006.001 0M18 7l3 9m-3-9l-6-2m0-2v2m0 16V5m0 16H9m3 0h3" />
      </svg>
    ),
    link: '/dispute-status',
    accent: 'bg-orange-500',
    light: 'bg-orange-100 text-orange-600',
  },
  {
    title: 'Dispute Status',
    description: 'Track real-time dispute resolution progress',
    icon: (
      <svg className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
      </svg>
    ),
    link: '/dispute-status',
    accent: 'bg-blue-500',
    light: 'bg-blue-100 text-blue-600',
  },
];

const MerchantDashboard = () => {
  const { user } = useAuth();
  const location = useLocation();

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [transactions, setTransactions] = useState([]);
  const [disputes, setDisputes] = useState([]);
  const [stats, setStats] = useState({
    totalTransactions: 0,
    activeDisputes: 0,
    resolvedDisputes: 0,
  });

  // Fetch merchant data
  useEffect(() => {
    const fetchData = async () => {
      if (!user?.email) { setLoading(false); return; }
      try {
        setLoading(true);
        const [txnRes, dspRes] = await Promise.all([
          getUserTransactions(user.email, 50),
          getUserDisputes(user.email, 50),
        ]);
        if (txnRes.success) setTransactions(txnRes.data.transactions || []);
        if (dspRes.success) setDisputes(dspRes.data.disputes || []);
        setStats(calculateDashboardStats(
          txnRes.data.transactions || [],
          dspRes.data.disputes || [],
        ));
      } catch (err) {
        console.error('Dashboard fetch error:', err);
        toast.error('Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [user, location.pathname]);

  // Manual refresh
  const handleRefresh = async () => {
    if (!user?.email || loading) return;
    try {
      setRefreshing(true);
      const [txnRes, dspRes] = await Promise.all([
        getUserTransactions(user.email, 50),
        getUserDisputes(user.email, 50),
      ]);
      if (txnRes.success) setTransactions(txnRes.data.transactions || []);
      if (dspRes.success) setDisputes(dspRes.data.disputes || []);
      setStats(calculateDashboardStats(
        txnRes.data.transactions || [],
        dspRes.data.disputes || [],
      ));
      toast.success('Dashboard refreshed!');
    } catch {
      toast.error('Failed to refresh');
    } finally {
      setRefreshing(false);
    }
  };

  // Helpers
  const formatDate = (d) => {
    if (!d) return 'N/A';
    return new Date(d).toLocaleDateString('en-US', {
      year: 'numeric', month: 'short', day: 'numeric',
      hour: '2-digit', minute: '2-digit',
    });
  };

  const formatAmount = (a) => (a ? `₹${parseFloat(a).toFixed(2)}` : '₹0.00');

  const statusColor = (s) => ({
    DEBITED: 'bg-green-100 text-green-700',
    NOT_DEBITED: 'bg-red-100 text-red-700',
    REFUNDED: 'bg-blue-100 text-blue-700',
    PENDING_VERIFICATION: 'bg-yellow-100 text-yellow-700',
    IN_PROGRESS: 'bg-orange-100 text-orange-700',
    RESOLVED_REFUND: 'bg-green-100 text-green-700',
    CLOSED: 'bg-stone-100 text-stone-600',
    REFUND_FAILED: 'bg-red-100 text-red-700',
    MANUAL_REVIEW: 'bg-amber-100 text-amber-700',
  }[s] || 'bg-stone-100 text-stone-600');

  const successRate = stats.totalTransactions > 0
    ? ((stats.resolvedDisputes / Math.max(stats.activeDisputes + stats.resolvedDisputes, 1)) * 100).toFixed(1)
    : '0.0';

  // Pending disputes
  const pendingDisputes = useMemo(() =>
    disputes.filter(d => d.status === 'PENDING_VERIFICATION' || d.status === 'IN_PROGRESS' || d.status === 'MANUAL_REVIEW'),
    [disputes],
  );

  const [verifying, setVerifying] = useState({});

  const handleVerify = async (transactionId) => {
    setVerifying(v => ({ ...v, [transactionId]: true }));
    try {
      const res = await verifyDispute(transactionId);
      if (res.success) {
        toast.success(`Verification complete — ${res.data?.status?.replace(/_/g, ' ') || 'Done'}`);
        handleRefresh();
      } else {
        toast.error(res.error || 'Verification failed');
      }
    } catch {
      toast.error('Verification failed');
    } finally {
      setVerifying(v => ({ ...v, [transactionId]: false }));
    }
  };

  return (
    <div className="min-h-screen bg-[#fdf6e9] text-stone-800" style={oswald}>
      <main className="mx-auto max-w-7xl px-6 py-10 lg:px-10">

        {/* ── Welcome ── */}
        <motion.div
          initial="hidden" animate="show" variants={fadeUp}
          transition={{ duration: 0.5 }}
          className="mb-10"
        >
          <div className="flex items-start justify-between">
            <div>
              <span className="inline-flex items-center rounded-full bg-amber-100 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-amber-700">
                Merchant Dashboard
              </span>
              <h1 className="mt-4 text-4xl font-bold text-stone-900 sm:text-5xl" style={playfair}>
                Welcome back,{' '}
                <span className="text-amber-600">{user?.name || 'Merchant'}</span>
              </h1>
              <p className="mt-2 text-stone-500">
                Manage your business transactions and disputes from one place.
              </p>
            </div>
            <button
              onClick={handleRefresh}
              disabled={refreshing || loading}
              className="mt-2 flex h-10 w-10 items-center justify-center rounded-full bg-white border border-stone-200 text-stone-600 transition-all hover:border-amber-500 hover:text-amber-600 hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
              title="Refresh dashboard"
            >
              <svg
                className={`h-5 w-5 ${refreshing ? 'animate-spin' : ''}`}
                fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
            </button>
          </div>
        </motion.div>

        {/* ── Stats Row ── */}
        <motion.div
          initial="hidden" animate="show" variants={fadeUp}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="mb-8 grid grid-cols-4 divide-x divide-amber-100 rounded-2xl border border-amber-100 bg-[#f5ede0] shadow-sm"
        >
          {[
            { label: 'Total Transactions', value: loading ? '...' : stats.totalTransactions },
            { label: 'Active Disputes',    value: loading ? '...' : stats.activeDisputes },
            { label: 'Resolved Cases',     value: loading ? '...' : stats.resolvedDisputes },
            { label: 'Success Rate',       value: loading ? '...' : `${successRate}%` },
          ].map(({ label, value }) => (
            <div key={label} className="py-5 text-center">
              <p className="text-2xl font-bold text-amber-600">{value}</p>
              <p className="mt-1 text-xs text-stone-500">{label}</p>
            </div>
          ))}
        </motion.div>

        {/* ── Account Info ── */}
        <motion.div
          initial="hidden" animate="show" variants={fadeUp}
          transition={{ duration: 0.5, delay: 0.15 }}
          className="mb-8 rounded-2xl border border-stone-200 bg-[#f5ede0] p-6 shadow-sm"
        >
          <div className="mb-4 flex items-center gap-3">
            <span className="h-1 w-5 rounded-full bg-amber-500" />
            <h2 className="text-lg font-semibold text-stone-800" style={playfair}>Merchant Information</h2>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {[
              { label: 'Merchant ID',    value: user?.user_id || 'N/A' },
              { label: 'Business Email', value: user?.email   || 'N/A' },
              { label: 'Account Type',   value: 'Merchant Account' },
            ].map(({ label, value }) => (
              <div key={label} className="rounded-xl bg-[#fdf6e9] border border-stone-100 px-4 py-3">
                <p className="text-xs text-stone-400 uppercase tracking-wider mb-1">{label}</p>
                <p className="text-sm font-semibold text-stone-800 truncate" title={value}>{value}</p>
              </div>
            ))}
          </div>
        </motion.div>

        {/* ── Quick Actions ── */}
        <motion.div
          initial="hidden" animate="show" variants={fadeUp}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="mb-8"
        >
          <h2 className="mb-5 text-xl font-bold text-stone-900" style={playfair}>Quick Actions</h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {quickActions.map((action, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.3 + i * 0.08 }}
                whileHover={{ y: -4 }}
                className="group"
              >
                <Link to={action.link}>
                  <div className="flex h-full flex-col rounded-2xl border border-stone-200 bg-[#f5ede0] p-6 shadow-sm transition-all duration-200 hover:border-amber-300 hover:shadow-md">
                    <div className={`mb-4 flex h-12 w-12 items-center justify-center rounded-xl ${action.light} transition-colors group-hover:scale-105`}>
                      {action.icon}
                    </div>
                    <h3 className="text-base font-semibold text-stone-900" style={playfair}>{action.title}</h3>
                    <p className="mt-1.5 flex-1 text-sm leading-relaxed text-stone-500">{action.description}</p>
                    <div className="mt-5 flex items-center gap-1 text-xs font-semibold text-amber-600">
                      Get Started
                      <svg className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
                      </svg>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* ── Pending Actions ── */}
        <motion.div
          initial="hidden" animate="show" variants={fadeUp}
          transition={{ duration: 0.5, delay: 0.35 }}
          className="mb-8"
        >
          <div className="flex items-center gap-3 mb-5">
            <h2 className="text-xl font-bold text-stone-900" style={playfair}>Pending Actions</h2>
            {pendingDisputes.length > 0 && (
              <span className="flex h-6 min-w-[24px] items-center justify-center rounded-full bg-orange-500 px-2 text-xs font-bold text-white">
                {pendingDisputes.length}
              </span>
            )}
          </div>

          {loading ? (
            <div className="rounded-2xl border border-stone-200 bg-[#f5ede0] px-8 py-14 text-center">
              <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-4 border-stone-300 border-t-amber-500" />
              <p className="text-base font-semibold text-stone-700" style={playfair}>Loading disputes...</p>
            </div>
          ) : pendingDisputes.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-stone-300 bg-[#f5ede0] px-8 py-14 text-center">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-stone-100">
                <svg className="h-6 w-6 text-stone-400" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <p className="text-base font-semibold text-stone-700" style={playfair}>No pending disputes</p>
              <p className="mt-1 text-sm text-stone-400">
                Customer disputes requiring your attention will appear here.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              <AnimatePresence>
                {pendingDisputes.map((dispute, index) => (
                  <motion.div
                    key={dispute._id || index}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -40 }}
                    transition={{ duration: 0.3, delay: index * 0.05 }}
                    className="rounded-xl border border-orange-200 bg-[#f5ede0] p-5 shadow-sm hover:shadow-md transition-shadow"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                      {/* Left info */}
                      <div className="flex items-start gap-3 flex-1 min-w-0">
                        <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                          dispute.status === 'MANUAL_REVIEW' ? 'bg-amber-100 text-amber-600'
                          : dispute.status === 'IN_PROGRESS' ? 'bg-blue-100 text-blue-600'
                          : 'bg-orange-100 text-orange-600'
                        }`}>
                          {dispute.status === 'MANUAL_REVIEW' ? (
                            <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                              <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                            </svg>
                          ) : dispute.status === 'IN_PROGRESS' ? (
                            <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
                            </svg>
                          ) : (
                            <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
                            </svg>
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <h3 className="text-sm font-semibold text-stone-900 truncate" style={playfair}>
                            {dispute.transaction_id}
                          </h3>
                          <p className="text-xs text-stone-500 mt-0.5 truncate">{dispute.reason || 'No reason provided'}</p>
                          <p className="text-xs text-stone-400 mt-1">{formatDate(dispute.created_at)}</p>
                        </div>
                      </div>

                      {/* Right: status + actions */}
                      <div className="flex items-center gap-2 sm:flex-shrink-0">
                        <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${statusColor(dispute.status)}`}>
                          {dispute.status?.replace(/_/g, ' ')}
                        </span>

                        {/* Verify button for PENDING_VERIFICATION */}
                        {dispute.status === 'PENDING_VERIFICATION' && (
                          <button
                            onClick={() => handleVerify(dispute.transaction_id)}
                            disabled={verifying[dispute.transaction_id]}
                            className="flex items-center gap-1.5 rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-amber-600 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            {verifying[dispute.transaction_id] ? (
                              <>
                                <div className="h-3 w-3 animate-spin rounded-full border-2 border-white border-t-transparent" />
                                Verifying...
                              </>
                            ) : (
                              <>
                                <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                Verify
                              </>
                            )}
                          </button>
                        )}

                        {/* View Details button */}
                        <Link
                          to="/dispute-status"
                          className="flex items-center gap-1 rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-xs font-semibold text-stone-600 transition hover:border-amber-400 hover:text-amber-600"
                        >
                          <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          Details
                        </Link>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </motion.div>

        {/* ── Recent Activity ── */}
        <motion.div
          initial="hidden" animate="show" variants={fadeUp}
          transition={{ duration: 0.5, delay: 0.5 }}
        >
          <h2 className="mb-5 text-xl font-bold text-stone-900" style={playfair}>Recent Activity</h2>

          {loading ? (
            <div className="rounded-2xl border border-stone-200 bg-[#f5ede0] px-8 py-14 text-center">
              <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-4 border-stone-300 border-t-amber-500" />
              <p className="text-base font-semibold text-stone-700" style={playfair}>Loading your data...</p>
            </div>
          ) : transactions.length === 0 && disputes.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-stone-300 bg-[#f5ede0] px-8 py-14 text-center">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-stone-100">
                <svg className="h-6 w-6 text-stone-400" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
              </div>
              <p className="text-base font-semibold text-stone-700" style={playfair}>No recent activity</p>
              <p className="mt-1 text-sm text-stone-400">
                Your transactions and dispute history will appear here.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Transactions */}
              {transactions.slice(0, 5).map((txn, index) => (
                <motion.div
                  key={txn._id || index}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: 0.6 + index * 0.05 }}
                  className="rounded-xl border border-stone-200 bg-[#f5ede0] p-4 shadow-sm hover:shadow-md transition-shadow"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <svg className="h-5 w-5 text-amber-600" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                        </svg>
                        <h3 className="text-sm font-semibold text-stone-900" style={playfair}>
                          {txn.transaction_id}
                        </h3>
                        <span className={`ml-2 rounded-full px-2 py-0.5 text-xs font-medium ${statusColor(txn.status)}`}>
                          {txn.status}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-x-4 gap-y-1 mt-2 text-xs text-stone-600">
                        <p><span className="font-medium">From:</span> {txn.sender_upi}</p>
                        <p><span className="font-medium">To:</span> {txn.receiver_upi}</p>
                        <p><span className="font-medium">Amount:</span> <span className="font-bold text-amber-600">{formatAmount(txn.amount)}</span></p>
                        <p><span className="font-medium">Date:</span> {formatDate(txn.created_at)}</p>
                      </div>
                      {txn.is_disputed && (
                        <div className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-orange-100 px-2.5 py-1 text-xs font-medium text-orange-700">
                          <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
                          </svg>
                          Disputed
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))}

              {/* Recent Disputes */}
              {disputes.slice(0, 3).map((dispute, index) => (
                <motion.div
                  key={dispute._id || index}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: 0.8 + index * 0.05 }}
                  className="rounded-xl border border-orange-200 bg-orange-50 p-4 shadow-sm hover:shadow-md transition-shadow"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <svg className="h-5 w-5 text-orange-600" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
                        </svg>
                        <h3 className="text-sm font-semibold text-stone-900" style={playfair}>
                          Dispute — {dispute.transaction_id}
                        </h3>
                        <span className={`ml-2 rounded-full px-2 py-0.5 text-xs font-medium ${statusColor(dispute.status)}`}>
                          {dispute.status?.replace(/_/g, ' ')}
                        </span>
                      </div>
                      <div className="mt-2 text-xs text-stone-600">
                        <p><span className="font-medium">Reason:</span> {dispute.reason}</p>
                        <p className="mt-1"><span className="font-medium">Filed on:</span> {formatDate(dispute.created_at)}</p>
                        {dispute.resolved_at && (
                          <p className="mt-1"><span className="font-medium">Resolved on:</span> {formatDate(dispute.resolved_at)}</p>
                        )}
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}

              {transactions.length > 5 && (
                <div className="text-center pt-2">
                  <Link
                    to="/transactions"
                    className="inline-flex items-center gap-2 text-sm font-semibold text-amber-600 hover:text-amber-700"
                  >
                    View all transactions
                    <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                    </svg>
                  </Link>
                </div>
              )}
            </div>
          )}
        </motion.div>

      </main>
    </div>
  );
};

export default MerchantDashboard;
