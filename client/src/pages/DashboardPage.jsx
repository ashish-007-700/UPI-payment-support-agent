// DashboardPage - main dashboard showing transaction list
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';

function DashboardPage() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-gray-100 py-8">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Dashboard</h1>
          <p className="text-gray-600">Welcome back, {user?.name}!</p>
          <p className="text-sm text-gray-500">{user?.email}</p>
        </div>

        {/* Quick Actions */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <Link
            to="/create-transaction"
            className="bg-gradient-to-r from-blue-500 to-blue-600 text-white p-6 rounded-lg shadow-lg hover:shadow-xl transition transform hover:scale-105"
          >
            <div className="text-3xl mb-2">💰</div>
            <h3 className="text-xl font-bold mb-1">Create Transaction</h3>
            <p className="text-sm opacity-90">Start a new UPI transaction</p>
          </Link>

          <Link
            to="/raise-dispute"
            className="bg-gradient-to-r from-orange-500 to-orange-600 text-white p-6 rounded-lg shadow-lg hover:shadow-xl transition transform hover:scale-105"
          >
            <div className="text-3xl mb-2">⚠️</div>
            <h3 className="text-xl font-bold mb-1">Raise Dispute</h3>
            <p className="text-sm opacity-90">Report a transaction issue</p>
          </Link>

          <Link
            to="/verify-dispute"
            className="bg-gradient-to-r from-green-500 to-green-600 text-white p-6 rounded-lg shadow-lg hover:shadow-xl transition transform hover:scale-105"
          >
            <div className="text-3xl mb-2">✅</div>
            <h3 className="text-xl font-bold mb-1">Verify Dispute</h3>
            <p className="text-sm opacity-90">Check dispute status</p>
          </Link>
        </div>

        {/* Auth Test Info */}
        <div className="bg-green-50 border-l-4 border-green-500 p-6 rounded-lg">
          <h2 className="text-xl font-bold text-green-800 mb-3">✅ Authentication Working!</h2>
          <div className="text-sm text-green-700 space-y-2">
            <p>🎉 You are successfully logged in with JWT authentication!</p>
            <p><strong>User ID:</strong> {user?.user_id}</p>
            <p><strong>Name:</strong> {user?.name}</p>
            <p><strong>Email:</strong> {user?.email}</p>
            <p className="text-xs mt-3 text-gray-600">Your JWT token is stored securely in localStorage and automatically sent with API requests.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default DashboardPage;
