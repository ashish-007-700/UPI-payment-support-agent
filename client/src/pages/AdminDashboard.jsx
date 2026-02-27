import React from 'react';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';

const oswald = { fontFamily: "'Oswald', sans-serif" };
const playfair = { fontFamily: "'Playfair Display', serif" };

const AdminDashboard = () => {
  const { user } = useAuth();

  const quickActions = [
    {
      title: 'All Transactions',
      description: 'Monitor all system transactions',
      icon: '💳',
      link: '/transactions',
      color: 'bg-gradient-to-br from-amber-400 to-amber-600'
    },
    {
      title: 'Dispute Management',
      description: 'Oversee and manage all disputes',
      icon: '⚖️',
      link: '/verify-dispute',
      color: 'bg-gradient-to-br from-orange-400 to-orange-600'
    },
    {
      title: 'User Management',
      description: 'Manage clients and merchants',
      icon: '👥',
      link: '/users',
      color: 'bg-gradient-to-br from-stone-400 to-stone-600'
    },
    {
      title: 'System Analytics',
      description: 'View comprehensive system metrics',
      icon: '📊',
      link: '/analytics',
      color: 'bg-gradient-to-br from-blue-400 to-blue-600'
    },
    {
      title: 'Reports',
      description: 'Generate and view system reports',
      icon: '📈',
      link: '/reports',
      color: 'bg-gradient-to-br from-green-400 to-green-600'
    },
    {
      title: 'Settings',
      description: 'Configure system settings',
      icon: '⚙️',
      link: '/settings',
      color: 'bg-gradient-to-br from-purple-400 to-purple-600'
    }
  ];

  const adminStats = [
    { label: 'Total Users', value: '0', icon: '👤', change: '+0%' },
    { label: 'Active Disputes', value: '0', icon: '⚠️', change: '0%' },
    { label: 'Transactions Today', value: '0', icon: '💰', change: '+0%' },
    { label: 'System Health', value: '100%', icon: '✅', change: '0%' }
  ];

  return (
    <div className="min-h-screen bg-[#fdf6e9]" style={oswald}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        
        {/* Welcome Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-8"
        >
          <h1 className="text-4xl font-bold text-stone-900 mb-2" style={playfair}>
            Welcome, {user?.name || 'Administrator'}
          </h1>
          <p className="text-stone-600 text-lg">
            Admin Dashboard - System monitoring and management
          </p>
        </motion.div>

        {/* Admin Info Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="bg-gradient-to-r from-amber-500 to-orange-500 rounded-2xl shadow-md p-6 mb-8 text-white"
        >
          <h2 className="text-xl font-semibold mb-4" style={playfair}>
            Administrator Information
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <p className="text-white/80 text-sm mb-1">Admin ID</p>
              <p className="font-medium">{user?.user_id || 'N/A'}</p>
            </div>
            <div>
              <p className="text-white/80 text-sm mb-1">Admin Email</p>
              <p className="font-medium">{user?.email || 'N/A'}</p>
            </div>
            <div>
              <p className="text-white/80 text-sm mb-1">Access Level</p>
              <p className="font-medium">Full System Access</p>
            </div>
          </div>
        </motion.div>

        {/* System Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="mb-8"
        >
          <h2 className="text-2xl font-bold text-stone-900 mb-6" style={playfair}>
            System Overview
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {adminStats.map((stat, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.3 + index * 0.1 }}
                whileHover={{ scale: 1.03, translateY: -5 }}
                className="bg-white rounded-xl p-6 shadow-md hover:shadow-xl transition-all duration-300"
              >
                <div className="flex justify-between items-start mb-3">
                  <div className="text-3xl">{stat.icon}</div>
                  <span className={`text-xs font-medium px-2 py-1 rounded-full ${
                    stat.change.startsWith('+') ? 'bg-green-100 text-green-700' : 
                    stat.change.startsWith('-') ? 'bg-red-100 text-red-700' : 
                    'bg-stone-100 text-stone-700'
                  }`}>
                    {stat.change}
                  </span>
                </div>
                <p className="text-stone-500 text-sm mb-1">{stat.label}</p>
                <p className="text-2xl font-bold text-stone-900" style={playfair}>
                  {stat.value}
                </p>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.6 }}
        >
          <h2 className="text-2xl font-bold text-stone-900 mb-6" style={playfair}>
            Admin Tools
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {quickActions.map((action, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.7 + index * 0.1 }}
                whileHover={{ scale: 1.03, translateY: -5 }}
                className="group"
              >
                <Link to={action.link}>
                  <div className={`${action.color} rounded-xl p-6 text-white shadow-md hover:shadow-xl transition-all duration-300`}>
                    <div className="text-4xl mb-3">{action.icon}</div>
                    <h3 className="text-xl font-semibold mb-2" style={playfair}>
                      {action.title}
                    </h3>
                    <p className="text-white/90 text-sm">
                      {action.description}
                    </p>
                    <div className="mt-4 flex items-center text-sm font-medium">
                      Access
                      <svg className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* System Alerts */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 1.3 }}
          className="mt-8"
        >
          <h2 className="text-2xl font-bold text-stone-900 mb-6" style={playfair}>
            System Alerts
          </h2>
          <div className="bg-white rounded-2xl shadow-md p-8 text-center">
            <div className="text-6xl mb-4">🔔</div>
            <p className="text-stone-600 text-lg">
              No system alerts at this time
            </p>
            <p className="text-stone-500 text-sm mt-2">
              Critical system notifications and alerts will appear here
            </p>
          </div>
        </motion.div>

      </div>
    </div>
  );
};

export default AdminDashboard;
