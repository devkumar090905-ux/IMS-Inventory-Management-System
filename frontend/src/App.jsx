import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import AdminDashboard from './pages/AdminDashboard';
import UserDashboard from './pages/UserDashboard';
import ReturnsList from './pages/ReturnsList';
import ManageAdmins from './pages/ManageAdmins';
import OrderHistory from './pages/OrderHistory';
import StockHistory from './pages/StockHistory';
import Dashboard from './pages/Dashboard';

const PrivateRoute = ({ children, role }) => {
  const { user, loading } = useAuth();
  if (loading) return <div>Loading...</div>;
  if (!user) return <Navigate to="/login" />;
  if (role && user.role !== role) return <Navigate to="/" />;
  return children;
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen bg-slate-50">
          <Navbar />
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
            <Routes>
              <Route path="/" element={<UserDashboard />} />
              <Route path="/login" element={<Login />} />
              <Route
                path="/dashboard"
                element={
                  <PrivateRoute>
                    <Dashboard />
                  </PrivateRoute>
                }
              />
              <Route
                path="/admin"
                element={
                  <PrivateRoute>
                    <AdminDashboard />
                  </PrivateRoute>
                }
              />
              <Route
                path="/admin/returns"
                element={
                  <PrivateRoute>
                    <ReturnsList />
                  </PrivateRoute>
                }
              />
              <Route
                path="/admin/manage"
                element={
                  <PrivateRoute role="superadmin">
                    <ManageAdmins />
                  </PrivateRoute>
                }
              />
              <Route
                path="/admin/history"
                element={
                  <PrivateRoute>
                    <StockHistory />
                  </PrivateRoute>
                }
              />
              <Route
                path="/admin/order-history"
                element={
                  <PrivateRoute>
                    <OrderHistory />
                  </PrivateRoute>
                }
              />
            </Routes>
          </div>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
