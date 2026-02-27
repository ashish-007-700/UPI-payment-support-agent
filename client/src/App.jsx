// App.jsx - Main application component with routing
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

// Context
import { AuthProvider } from './context/AuthContext';

// Layout Components
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';

// Pages
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import CreateTransactionPage from './pages/CreateTransactionPage';
import RaiseDisputePage from './pages/RaiseDisputePage';
import DisputeStatusPage from './pages/DisputeStatusPage';
import VerifyDisputePage from './pages/VerifyDisputePage';
import ClientDashboard from './pages/ClientDashboard';
import MerchantDashboard from './pages/MerchantDashboard';
import AdminDashboard from './pages/AdminDashboard';
import TransactionHistoryPage from './pages/TransactionHistoryPage';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="min-h-screen flex flex-col bg-[#fdf6e9]">
          <Navbar />
          
          <main className="flex-grow">
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<HomePage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              
              {/* Protected Routes - Role-based Dashboards */}
              <Route path="/client-dashboard" element={
                <ProtectedRoute>
                  <ClientDashboard />
                </ProtectedRoute>
              } />
              <Route path="/merchant-dashboard" element={
                <ProtectedRoute>
                  <MerchantDashboard />
                </ProtectedRoute>
              } />
              <Route path="/admin-dashboard" element={
                <ProtectedRoute>
                  <AdminDashboard />
                </ProtectedRoute>
              } />
              <Route path="/create-transaction" element={
                <ProtectedRoute>
                  <CreateTransactionPage />
                </ProtectedRoute>
              } />
              <Route path="/raise-dispute" element={
                <ProtectedRoute>
                  <RaiseDisputePage />
                </ProtectedRoute>
              } />
              <Route path="/dispute-status" element={
                <ProtectedRoute>
                  <DisputeStatusPage />
                </ProtectedRoute>
              } />
              <Route path="/verify-dispute" element={
                <ProtectedRoute>
                  <VerifyDisputePage />
                </ProtectedRoute>
              } />
              <Route path="/transactions" element={
                <ProtectedRoute>
                  <TransactionHistoryPage />
                </ProtectedRoute>
              } />
            </Routes>
          </main>

          <Footer />
          
          {/* Toast notifications */}
          <Toaster position="top-right" />
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
