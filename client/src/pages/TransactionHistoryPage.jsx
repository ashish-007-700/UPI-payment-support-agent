import React, { useState, useEffect, useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { getUserTransactions, getUserDisputes } from '../services/dashboardService';

const oswald   = { fontFamily: "'Oswald', sans-serif" };
const playfair = { fontFamily: "'Playfair Display', serif", letterSpacing: "-0.5px" };

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  show:   { opacity: 1, y: 0 },
};

export default function TransactionHistoryPage() {
  const { user } = useAuth();

  const [loading, setLoading]       = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [transactions, setTransactions] = useState([]);
  const [disputes, setDisputes]     = useState([]);

  // Filters
  const [search, setSearch]     = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [sortOrder, setSortOrder] = useState('newest');
  const [viewMode, setViewMode] = useState('table'); // 'table' | 'cards'

  // Pagination
  const PAGE_SIZE = 10;
  const [currentPage, setCurrentPage] = useState(1);

  // ── Fetch data ──
  useEffect(() => {
    const fetchData = async () => {
      if (!user?.email) { setLoading(false); return; }
      try {
        setLoading(true);
        const [txnRes, dspRes] = await Promise.all([
          getUserTransactions(user.email, 200),
          getUserDisputes(user.email, 200),
        ]);
        if (txnRes.success) setTransactions(txnRes.data.transactions || []);
        if (dspRes.success) setDisputes(dspRes.data.disputes || []);
      } catch {
        toast.error('Failed to load transactions');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [user]);

  const handleRefresh = async () => {
    if (!user?.email || loading) return;
    try {
      setRefreshing(true);
      const [txnRes, dspRes] = await Promise.all([
        getUserTransactions(user.email, 200),
        getUserDisputes(user.email, 200),
      ]);
      if (txnRes.success) setTransactions(txnRes.data.transactions || []);
      if (dspRes.success) setDisputes(dspRes.data.disputes || []);
      toast.success('Transactions refreshed!');
    } catch {
      toast.error('Failed to refresh');
    } finally {
      setRefreshing(false);
    }
  };

  // ── Dispute lookup map ──
  const disputeMap = useMemo(() => {
    const map = {};
    disputes.forEach(d => { map[d.transaction_id] = d; });
    return map;
  }, [disputes]);

  // ── Filtered + sorted list ──
  const filtered = useMemo(() => {
    let list = [...transactions];

    // status filter
    if (statusFilter !== 'ALL') {
      if (statusFilter === 'DISPUTED') {
        list = list.filter(t => t.is_disputed);
      } else {
        list = list.filter(t => t.status === statusFilter);
      }
    }

    // text search
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(t =>
        t.transaction_id?.toLowerCase().includes(q) ||
        t.sender_upi?.toLowerCase().includes(q) ||
        t.receiver_upi?.toLowerCase().includes(q) ||
        String(t.amount).includes(q)
      );
    }

    // sort
    list.sort((a, b) => {
      const da = new Date(a.created_at || 0);
      const db = new Date(b.created_at || 0);
      if (sortOrder === 'newest') return db - da;
      if (sortOrder === 'oldest') return da - db;
      if (sortOrder === 'amount_high') return (b.amount || 0) - (a.amount || 0);
      if (sortOrder === 'amount_low') return (a.amount || 0) - (b.amount || 0);
      return 0;
    });

    return list;
  }, [transactions, statusFilter, search, sortOrder]);

  // reset page when filters change
  useEffect(() => { setCurrentPage(1); }, [search, statusFilter, sortOrder]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  // ── Summary stats ──
  const stats = useMemo(() => {
    const total = transactions.length;
    const debited = transactions.filter(t => t.status === 'DEBITED').length;
    const disputed = transactions.filter(t => t.is_disputed).length;
    const totalAmt = transactions.reduce((s, t) => s + (parseFloat(t.amount) || 0), 0);
    return { total, debited, disputed, totalAmt };
  }, [transactions]);

  // ── Helpers ──
  const formatDate = (d) => {
    if (!d) return 'N/A';
    return new Date(d).toLocaleDateString('en-US', {
      year: 'numeric', month: 'short', day: 'numeric',
      hour: '2-digit', minute: '2-digit',
    });
  };
  const formatAmount = (a) => (a ? `₹${parseFloat(a).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : '₹0.00');

  const statusColor = (s) => ({
    DEBITED:              'bg-green-100 text-green-700',
    NOT_DEBITED:          'bg-red-100 text-red-700',
    REFUNDED:             'bg-blue-100 text-blue-700',
    PENDING_VERIFICATION: 'bg-yellow-100 text-yellow-700',
    IN_PROGRESS:          'bg-orange-100 text-orange-700',
    RESOLVED_REFUND:      'bg-green-100 text-green-700',
    CLOSED:               'bg-stone-100 text-stone-600',
    REFUND_FAILED:        'bg-red-100 text-red-700',
    MANUAL_REVIEW:        'bg-amber-100 text-amber-700',
  }[s] || 'bg-stone-100 text-stone-600');

  // ── JSX ──
  return (
    <div className="min-h-screen bg-[#fdf6e9] text-stone-800" style={oswald}>
      <main className="mx-auto max-w-7xl px-6 py-10 lg:px-10">

        {/* ── Header ── */}
        <motion.div initial="hidden" animate="show" variants={fadeUp} transition={{ duration: 0.5 }} className="mb-10">
          <div className="flex items-start justify-between">
            <div>
              <span className="inline-flex items-center rounded-full bg-amber-100 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-amber-700">
                Transaction History
              </span>
              <h1 className="mt-4 text-4xl font-bold text-stone-900 sm:text-5xl" style={playfair}>
                All <span className="text-amber-600">Transactions</span>
              </h1>
              <p className="mt-2 text-stone-500">Complete record of every UPI payment.</p>
            </div>
            <div className="flex items-center gap-3 mt-2">
              <Link
                to={user?.role === 'merchant' ? '/merchant-dashboard' : '/client-dashboard'}
                className="flex h-10 items-center gap-2 rounded-full border border-stone-200 bg-white px-4 text-xs font-semibold text-stone-600 transition-all hover:border-amber-500 hover:text-amber-600 hover:shadow-md"
              >
                <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                </svg>
                Dashboard
              </Link>
              <button
                onClick={handleRefresh}
                disabled={refreshing || loading}
                className="flex h-10 w-10 items-center justify-center rounded-full bg-white border border-stone-200 text-stone-600 transition-all hover:border-amber-500 hover:text-amber-600 hover:shadow-md disabled:opacity-50"
                title="Refresh"
              >
                <svg className={`h-5 w-5 ${refreshing ? 'animate-spin' : ''}`} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
              </button>
            </div>
          </div>
        </motion.div>

        {/* ── Summary Stats ── */}
        <motion.div initial="hidden" animate="show" variants={fadeUp} transition={{ duration: 0.5, delay: 0.1 }}
          className="mb-8 grid grid-cols-2 sm:grid-cols-4 divide-x divide-amber-100 rounded-2xl border border-amber-100 bg-[#f5ede0] shadow-sm"
        >
          {[
            { label: 'Total Transactions', value: loading ? '...' : stats.total },
            { label: 'Debited',            value: loading ? '...' : stats.debited },
            { label: 'Disputed',           value: loading ? '...' : stats.disputed },
            { label: 'Total Volume',       value: loading ? '...' : formatAmount(stats.totalAmt) },
          ].map(({ label, value }) => (
            <div key={label} className="py-5 text-center">
              <p className="text-2xl font-bold text-amber-600">{value}</p>
              <p className="mt-1 text-xs text-stone-500">{label}</p>
            </div>
          ))}
        </motion.div>

        {/* ── Filters Bar ── */}
        <motion.div initial="hidden" animate="show" variants={fadeUp} transition={{ duration: 0.5, delay: 0.15 }}
          className="mb-6 flex flex-wrap items-center gap-3"
        >
          {/* Search */}
          <div className="relative flex-1 min-w-[220px]">
            <svg className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              placeholder="Search by ID, UPI, amount..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-xl border border-stone-200 bg-[#f5ede0] pl-10 pr-4 py-2.5 text-sm text-stone-800 placeholder-stone-400 outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-100 transition"
              style={oswald}
            />
          </div>

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-stone-200 bg-[#f5ede0] px-4 py-2.5 text-sm text-stone-700 outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-100 transition cursor-pointer"
            style={oswald}
          >
            <option value="ALL">All Status</option>
            <option value="DEBITED">Debited</option>
            <option value="NOT_DEBITED">Not Debited</option>
            <option value="REFUNDED">Refunded</option>
            <option value="DISPUTED">Disputed</option>
          </select>

          {/* Sort */}
          <select
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value)}
            className="rounded-xl border border-stone-200 bg-[#f5ede0] px-4 py-2.5 text-sm text-stone-700 outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-100 transition cursor-pointer"
            style={oswald}
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="amount_high">Amount ↓</option>
            <option value="amount_low">Amount ↑</option>
          </select>

          {/* View Toggle */}
          <div className="flex rounded-xl border border-stone-200 bg-[#f5ede0] overflow-hidden">
            <button
              onClick={() => setViewMode('table')}
              className={`px-3 py-2.5 text-sm transition ${viewMode === 'table' ? 'bg-amber-500 text-white' : 'text-stone-600 hover:bg-stone-100'}`}
              title="Table view"
            >
              <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 10h18M3 14h18M3 6h18M3 18h18" />
              </svg>
            </button>
            <button
              onClick={() => setViewMode('cards')}
              className={`px-3 py-2.5 text-sm transition ${viewMode === 'cards' ? 'bg-amber-500 text-white' : 'text-stone-600 hover:bg-stone-100'}`}
              title="Card view"
            >
              <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
              </svg>
            </button>
          </div>
        </motion.div>

        {/* ── Results count ── */}
        <motion.p initial="hidden" animate="show" variants={fadeUp} transition={{ duration: 0.4, delay: 0.18 }}
          className="mb-4 text-xs text-stone-400"
        >
          Showing {paginated.length} of {filtered.length} transaction{filtered.length !== 1 && 's'}
        </motion.p>

        {/* ── Content ── */}
        <motion.div initial="hidden" animate="show" variants={fadeUp} transition={{ duration: 0.5, delay: 0.2 }}>
          {loading ? (
            <div className="rounded-2xl border border-stone-200 bg-[#f5ede0] px-8 py-20 text-center">
              <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-4 border-stone-300 border-t-amber-500" />
              <p className="text-base font-semibold text-stone-700" style={playfair}>Loading transactions...</p>
            </div>
          ) : filtered.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-stone-300 bg-[#f5ede0] px-8 py-20 text-center">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-stone-100">
                <svg className="h-6 w-6 text-stone-400" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <p className="text-base font-semibold text-stone-700" style={playfair}>No transactions found</p>
              <p className="mt-1 text-sm text-stone-400">Try adjusting your filters or search query.</p>
            </div>
          ) : viewMode === 'table' ? (
            /* ── Table View ── */
            <div className="overflow-hidden rounded-2xl border border-stone-200 shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="bg-[#f5ede0] border-b border-stone-200">
                      <th className="px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-stone-500" style={oswald}>Transaction ID</th>
                      <th className="px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-stone-500" style={oswald}>Sender</th>
                      <th className="px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-stone-500" style={oswald}>Receiver</th>
                      <th className="px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-stone-500 text-right" style={oswald}>Amount</th>
                      <th className="px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-stone-500" style={oswald}>Status</th>
                      <th className="px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-stone-500" style={oswald}>Date</th>
                      <th className="px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-stone-500 text-center" style={oswald}>Dispute</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    <AnimatePresence>
                      {paginated.map((txn, i) => {
                        const dispute = disputeMap[txn.transaction_id];
                        return (
                          <motion.tr
                            key={txn._id || txn.transaction_id || i}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.2, delay: i * 0.03 }}
                            className="bg-[#fdf6e9] hover:bg-[#f5ede0] transition-colors"
                          >
                            <td className="px-5 py-3.5 font-semibold text-stone-900 whitespace-nowrap" style={playfair}>
                              {txn.transaction_id}
                            </td>
                            <td className="px-5 py-3.5 text-stone-600 whitespace-nowrap">{txn.sender_upi}</td>
                            <td className="px-5 py-3.5 text-stone-600 whitespace-nowrap">{txn.receiver_upi}</td>
                            <td className="px-5 py-3.5 text-right font-bold text-amber-600 whitespace-nowrap">
                              {formatAmount(txn.amount)}
                            </td>
                            <td className="px-5 py-3.5 whitespace-nowrap">
                              <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${statusColor(txn.status)}`}>
                                {txn.status}
                              </span>
                            </td>
                            <td className="px-5 py-3.5 text-xs text-stone-500 whitespace-nowrap">{formatDate(txn.created_at)}</td>
                            <td className="px-5 py-3.5 text-center whitespace-nowrap">
                              {txn.is_disputed ? (
                                <span className="inline-flex items-center gap-1 rounded-full bg-orange-100 px-2.5 py-1 text-xs font-medium text-orange-700">
                                  <svg className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
                                  </svg>
                                  {dispute?.status?.replace(/_/g, ' ') || 'Disputed'}
                                </span>
                              ) : (
                                <span className="text-xs text-stone-300">—</span>
                              )}
                            </td>
                          </motion.tr>
                        );
                      })}
                    </AnimatePresence>
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            /* ── Card View ── */
            <div className="grid gap-4 sm:grid-cols-2">
              <AnimatePresence>
                {paginated.map((txn, i) => {
                  const dispute = disputeMap[txn.transaction_id];
                  return (
                    <motion.div
                      key={txn._id || txn.transaction_id || i}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -12 }}
                      transition={{ duration: 0.3, delay: i * 0.04 }}
                      className="rounded-xl border border-stone-200 bg-[#f5ede0] p-5 shadow-sm hover:shadow-md transition-shadow"
                    >
                      {/* Top row */}
                      <div className="flex items-center justify-between mb-3">
                        <h3 className="text-sm font-semibold text-stone-900" style={playfair}>{txn.transaction_id}</h3>
                        <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${statusColor(txn.status)}`}>
                          {txn.status}
                        </span>
                      </div>

                      {/* Detail grid */}
                      <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs text-stone-600">
                        <div>
                          <p className="text-stone-400 uppercase tracking-wider mb-0.5">Sender</p>
                          <p className="font-medium truncate">{txn.sender_upi}</p>
                        </div>
                        <div>
                          <p className="text-stone-400 uppercase tracking-wider mb-0.5">Receiver</p>
                          <p className="font-medium truncate">{txn.receiver_upi}</p>
                        </div>
                        <div>
                          <p className="text-stone-400 uppercase tracking-wider mb-0.5">Amount</p>
                          <p className="font-bold text-amber-600 text-sm">{formatAmount(txn.amount)}</p>
                        </div>
                        <div>
                          <p className="text-stone-400 uppercase tracking-wider mb-0.5">Date</p>
                          <p className="font-medium">{formatDate(txn.created_at)}</p>
                        </div>
                      </div>

                      {/* Dispute badge */}
                      {txn.is_disputed && (
                        <div className="mt-3 flex items-center gap-2">
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-100 px-2.5 py-1 text-xs font-medium text-orange-700">
                            <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
                            </svg>
                            {dispute?.status?.replace(/_/g, ' ') || 'Disputed'}
                          </span>
                          {dispute?.reason && (
                            <span className="text-xs text-stone-400 truncate max-w-[140px]" title={dispute.reason}>
                              {dispute.reason}
                            </span>
                          )}
                        </div>
                      )}
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          )}
        </motion.div>

        {/* ── Pagination ── */}
        {!loading && filtered.length > PAGE_SIZE && (
          <motion.div initial="hidden" animate="show" variants={fadeUp} transition={{ duration: 0.4, delay: 0.3 }}
            className="mt-6 flex items-center justify-between"
          >
            <p className="text-xs text-stone-400">
              Page {currentPage} of {totalPages}
            </p>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage <= 1}
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-stone-200 bg-white text-stone-600 transition hover:border-amber-400 hover:text-amber-600 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                </svg>
              </button>

              {/* Page numbers */}
              {Array.from({ length: Math.min(totalPages, 5) }, (_, idx) => {
                let page;
                if (totalPages <= 5) {
                  page = idx + 1;
                } else if (currentPage <= 3) {
                  page = idx + 1;
                } else if (currentPage >= totalPages - 2) {
                  page = totalPages - 4 + idx;
                } else {
                  page = currentPage - 2 + idx;
                }
                return (
                  <button
                    key={page}
                    onClick={() => setCurrentPage(page)}
                    className={`flex h-9 w-9 items-center justify-center rounded-lg border text-sm font-medium transition ${
                      page === currentPage
                        ? 'border-amber-500 bg-amber-500 text-white shadow-sm'
                        : 'border-stone-200 bg-white text-stone-600 hover:border-amber-400 hover:text-amber-600'
                    }`}
                  >
                    {page}
                  </button>
                );
              })}

              <button
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                disabled={currentPage >= totalPages}
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-stone-200 bg-white text-stone-600 transition hover:border-amber-400 hover:text-amber-600 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>
          </motion.div>
        )}

      </main>
    </div>
  );
}
