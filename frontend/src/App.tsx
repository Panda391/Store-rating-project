import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Signup from './pages/Signup';
import AdminDashboard from './pages/AdminDashboard';
import AdminStores from './pages/AdminStores';
import AdminUsers from './pages/AdminUsers';
import UserStores from './pages/UserStores';
import StoreOwnerDashboard from './pages/StoreOwnerDashboard';
import ChangePassword from './pages/ChangePassword';

const App = () => {
  const { user, loading } = useAuth();

  if (loading) return <div className="loading">Loading...</div>;

  const getHomeRedirect = () => {
    if (!user) return '/login';
    switch (user.role) {
      case 'admin': return '/admin';
      case 'store_owner': return '/store-owner';
      default: return '/stores';
    }
  };

  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/login" element={user ? <Navigate to={getHomeRedirect()} /> : <Login />} />
        <Route path="/signup" element={user ? <Navigate to={getHomeRedirect()} /> : <Signup />} />

        {/* Admin routes */}
        <Route path="/admin" element={
          <ProtectedRoute roles={['admin']}><AdminDashboard /></ProtectedRoute>
        } />
        <Route path="/admin/stores" element={
          <ProtectedRoute roles={['admin']}><AdminStores /></ProtectedRoute>
        } />
        <Route path="/admin/users" element={
          <ProtectedRoute roles={['admin']}><AdminUsers /></ProtectedRoute>
        } />

        {/* Normal user routes */}
        <Route path="/stores" element={
          <ProtectedRoute roles={['user']}><UserStores /></ProtectedRoute>
        } />

        {/* Store owner routes */}
        <Route path="/store-owner" element={
          <ProtectedRoute roles={['store_owner']}><StoreOwnerDashboard /></ProtectedRoute>
        } />

        {/* Shared routes */}
        <Route path="/change-password" element={
          <ProtectedRoute><ChangePassword /></ProtectedRoute>
        } />

        <Route path="*" element={<Navigate to={getHomeRedirect()} />} />
      </Routes>
    </>
  );
};

export default App;
