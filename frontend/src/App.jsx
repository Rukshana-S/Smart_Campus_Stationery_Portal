import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import ProtectedRoute from './components/ProtectedRoute';

// Pages
import Login from './pages/Login';
import AdminLogin from './pages/AdminLogin';
import Register from './pages/Register';
import StudentDashboard from './pages/StudentDashboard';
import Products from './pages/Products';
import MyRequests from './pages/MyRequests';
import StationeryDashboard from './pages/StationeryDashboard';
import AmenityDashboard from './pages/AmenityDashboard';
import Inventory from './pages/Inventory';
import AdminRequests from './pages/AdminRequests';
import ManageBalance from './pages/ManageBalance';
import ManageUsers from './pages/ManageUsers';
import WalletHistory from './pages/WalletHistory';
import CategoryManagement from './pages/CategoryManagement';
import FailedAttempts from './pages/FailedAttempts';
import Profile from './pages/Profile';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';

import RoleBasedRedirect from './components/RoleBasedRedirect';

// ... other imports

function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <Router>
          <Navbar />
          <Routes>
            {/* Public Routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/admin/login" element={<AdminLogin />} />
            <Route path="/register" element={<Register />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />

            {/* Root Redirect - Handles all roles */}
            <Route path="/" element={<RoleBasedRedirect />} />

            {/* Student Routes */}
            <Route element={<ProtectedRoute allowedRoles={['student']} />}>
              <Route path="/student/dashboard" element={<StudentDashboard />} />
              <Route path="/products" element={<Products />} />
              <Route path="/my-requests" element={<MyRequests />} />
              <Route path="/wallet-history" element={<WalletHistory />} />
            </Route>

            {/* Stationery Admin Routes */}
            <Route element={<ProtectedRoute allowedRoles={['stationeryAdmin']} />}>
              <Route path="/admin/stationery-dashboard" element={<StationeryDashboard />} />
              <Route path="/admin/inventory" element={<Inventory />} />
              <Route path="/admin/requests" element={<AdminRequests />} />
              <Route path="/admin/categories" element={<CategoryManagement />} />
              <Route path="/admin/failed-attempts" element={<FailedAttempts />} />
            </Route>

            {/* Amenity Admin Routes */}
            <Route element={<ProtectedRoute allowedRoles={['amenityAdmin']} />}>
              <Route path="/admin/amenity-dashboard" element={<AmenityDashboard />} />
              <Route path="/admin/balance" element={<ManageBalance />} />
              <Route path="/admin/users" element={<ManageUsers />} />
            </Route>

            {/* Student Profile Route */}
            <Route element={<ProtectedRoute allowedRoles={['student']} />}>
              <Route path="/profile" element={<Profile />} />
            </Route>
          </Routes>
        </Router>
      </CartProvider>
    </AuthProvider>
  );
}

export default App;
