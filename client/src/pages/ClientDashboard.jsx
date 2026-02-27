import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';
import { Link, useLocation } from 'react-router-dom';
import toast from 'react-hot-toast';
import { getUserTransactions, getUserDisputes, calculateDashboardStats } from '../services/dashboardService';

const oswald   = { fontFamily: "'Oswald', sans-serif" };
const playfair = { fontFamily: "'Playfair Display', serif" };

const quickActions = [
  {
    title: 'Create Transaction',
    description: 'Initiate a new UPI transaction',
    icon: (
      <svg className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
      </svg>
    ),
    link: '/create-transaction',
    accent: 'bg-amber-500',
    light: 'bg-amber-100 text-amber-600',
  },
  {
    title: 'Raise Dispute',
    description: 'File a complaint about a transaction',
    icon: (
      <svg className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
      </svg>
    ),
    link: '/raise-dispute',
    accent: 'bg-orange-500',
    light: 'bg-orange-100 text-orange-600',
  },
  {
    title: 'Dispute Status',
    description: 'Track your dispute resolution progress',
    icon: (
      <svg className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
      </svg>
    ),
    link: '/dispute-status',
    accent: 'bg-blue-500',
    light: 'bg-blue-100 text-blue-600',
  },
  {
    title: 'View Transactions',
    description: 'Check your transaction history',
    icon: (
      <svg className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
      </svg>
    ),
    link: '/transactions',
    accent: 'bg-stone-700',
    light: 'bg-stone-100 text-stone-600',
  },
];

export default function ClientDashboard() {
  const { user, logout } = useAuth();
  const location = useLocation();
  
  // State
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [transactions, setTransactions] = useState([]);
  const [disputes, setDisputes] = useState([]);
  const [stats, setStats] = useState({
    totalTransactions: 0,
    activeDisputes: 0,
    resolvedDisputes: 0
  });

  // Fetch user data on mount and when location changes
  useEffect(() => {
    const fetchDashboardData = async () => {
      if (!user?.email) {
        console.warn('No user email found');
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        console.log('Fetching dashboard data for user:', user.email);
        
        // Fetch transactions and disputes in parallel
        const [txnResponse, disputeResponse] = await Promise.all([
          getUserTransactions(user.email, 50),
          getUserDisputes(user.email, 50)
        ]);

        console.log('Transactions response:', txnResponse);
        console.log('Disputes response:', disputeResponse);

        if (txnResponse.success) {
          setTransactions(txnResponse.data.transactions || []);
          console.log(`✓ Loaded ${txnResponse.data.transactions?.length || 0} transactions`);
        } else {
          console.error('Transactions request failed:', txnResponse);
        }

        if (disputeResponse.success) {
          setDisputes(disputeResponse.data.disputes || []);
          console.log(`✓ Loaded ${disputeResponse.data.disputes?.length || 0} disputes`);
        } else {
          console.error('Disputes request failed:', disputeResponse);
        }

        // Calculate stats
        const dashboardStats = calculateDashboardStats(
          txnResponse.data.transactions || [],
          disputeResponse.data.disputes || []
        );
        setStats(dashboardStats);
        console.log('Dashboard stats:', dashboardStats);

      } catch (error) {
        console.error('Error fetching dashboard data:', error);
        console.error('Error details:', error.response || error.message);
        toast.error(`Failed to load dashboard data: ${error.message}`);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [user, location.pathname]); // Added location.pathname to refetch when navigating back

  // Manual refresh function
  const handleRefresh = async () => {
    if (!user?.email || loading) return;

    try {
      setRefreshing(true);
      
      // Fetch transactions and disputes in parallel
      const [txnResponse, disputeResponse] = await Promise.all([
        getUserTransactions(user.email, 50),
        getUserDisputes(user.email, 50)
      ]);

      if (txnResponse.success) {
        setTransactions(txnResponse.data.transactions || []);
      }

      if (disputeResponse.success) {
        setDisputes(disputeResponse.data.disputes || []);
      }

      // Calculate stats
      const dashboardStats = calculateDashboardStats(
        txnResponse.data.transactions || [],
        disputeResponse.data.disputes || []
      );
      setStats(dashboardStats);

      toast.success('Dashboard refreshed!');
    } catch (error) {
      console.error('Error refreshing dashboard:', error);
      toast.error('Failed to refresh dashboard');
    } finally {
      setRefreshing(false);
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

  // Get status badge color
  const getStatusColor = (status) => {
    const statusColors = {
      'DEBITED': 'bg-green-100 text-green-700',
      'NOT_DEBITED': 'bg-red-100 text-red-700',
      'REFUNDED': 'bg-blue-100 text-blue-700',
      'PENDING_VERIFICATION': 'bg-yellow-100 text-yellow-700',
      'IN_PROGRESS': 'bg-orange-100 text-orange-700',
      'RESOLVED_REFUND': 'bg-green-100 text-green-700',
      'CLOSED': 'bg-stone-100 text-stone-600',
      'REFUND_FAILED': 'bg-red-100 text-red-700'
    };
    return statusColors[status] || 'bg-stone-100 text-stone-600';
  };

  return (
    <div className="min-h-screen bg-[#fdf6e9]" style={oswald}>

      {/* ── Top Bar ── */}
      

      <main className="mx-auto max-w-7xl px-6 py-10 lg:px-10">

        {/* ── Welcome ── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-10"
        >
          <div className="flex items-start justify-between">
            <div>
              <span className="inline-flex items-center rounded-full bg-amber-100 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-amber-700">
                Client Dashboard
              </span>
              <h1 className="mt-4 text-4xl font-bold text-stone-900 sm:text-5xl" style={playfair}>
                Welcome back,{' '}
                <span className="text-amber-600">{user?.name || 'Client'}</span>
              </h1>
              <p className="mt-2 text-stone-500">
                Manage your UPI transactions and disputes from one place.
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
                fill="none" 
                stroke="currentColor" 
                strokeWidth={2} 
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
            </button>
          </div>
        </motion.div>

        {/* ── Stats row ── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="mb-8 grid grid-cols-3 divide-x divide-amber-100 rounded-2xl border border-amber-100 bg-[#f5ede0] shadow-sm"
        >
          {[
            { label: 'Total Transactions', value: loading ? '...' : stats.totalTransactions },
            { label: 'Active Disputes', value: loading ? '...' : stats.activeDisputes },
            { label: 'Resolved', value: loading ? '...' : stats.resolvedDisputes }
          ].map(({ label, value }) => (
            <div key={label} className="py-5 text-center">
              <p className="text-2xl font-bold text-amber-600">{value}</p>
              <p className="mt-1 text-xs text-stone-500">{label}</p>
            </div>
          ))}
        </motion.div>

        {/* ── Account Info ── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.15 }}
          className="mb-8 rounded-2xl border border-stone-200 bg-[#f5ede0] p-6 shadow-sm"
        >
          <div className="mb-4 flex items-center gap-3">
            <span className="h-1 w-5 rounded-full bg-amber-500" />
            <h2 className="text-lg font-semibold text-stone-800" style={playfair}>Account Information</h2>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {[
              { label: 'User ID',      value: user?.user_id || 'N/A' },
              { label: 'Email',        value: user?.email   || 'N/A' },
              { label: 'Account Type', value: 'Client Account' },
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
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="mb-8"
        >
          <h2 className="mb-5 text-xl font-bold text-stone-900" style={playfair}>Quick Actions</h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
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
                    {/* Icon */}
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

        {/* ── Recent Activity ── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.5 }}
        >
          <h2 className="mb-5 text-xl font-bold text-stone-900" style={playfair}>Recent Activity</h2>
          
          {loading ? (
            <div className="rounded-2xl border border-stone-200 bg-[#f5ede0] px-8 py-14 text-center">
              <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-4 border-stone-300 border-t-amber-500"></div>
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
              <Link
                to="/create-transaction"
                className="mt-5 inline-flex items-center gap-2 rounded-full bg-stone-900 px-5 py-2 text-xs font-semibold text-stone-100 transition hover:bg-stone-800"
              >
                Create your first transaction
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Recent Transactions */}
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
                        <span className={`ml-2 rounded-full px-2 py-0.5 text-xs font-medium ${getStatusColor(txn.status)}`}>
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
                          Dispute - {dispute.transaction_id}
                        </h3>
                        <span className={`ml-2 rounded-full px-2 py-0.5 text-xs font-medium ${getStatusColor(dispute.status)}`}>
                          {dispute.status}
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
}