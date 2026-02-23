import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const location = useLocation();

  if (!user) return null;

  const roleLabel = {
    admin: 'Admin',
    user: 'User',
    store_owner: 'Store Owner',
  };

  return (
    <nav className="navbar">
      <Link to="/" className="navbar-brand">
        ⭐ StoreRating
      </Link>
      <div className="navbar-nav">
        {user.role === 'admin' && (
          <>
            <Link to="/admin" className={location.pathname === '/admin' ? 'active' : ''}>
              Dashboard
            </Link>
            <Link to="/admin/stores" className={location.pathname === '/admin/stores' ? 'active' : ''}>
              Stores
            </Link>
            <Link to="/admin/users" className={location.pathname === '/admin/users' ? 'active' : ''}>
              Users
            </Link>
          </>
        )}
        {user.role === 'user' && (
          <Link to="/stores" className={location.pathname === '/stores' ? 'active' : ''}>
            Stores
          </Link>
        )}
        {user.role === 'store_owner' && (
          <Link to="/store-owner" className={location.pathname === '/store-owner' ? 'active' : ''}>
            Dashboard
          </Link>
        )}
        <Link
          to="/change-password"
          className={location.pathname === '/change-password' ? 'active' : ''}
        >
          Password
        </Link>
        <div className="user-badge">
          {user.name.split(' ')[0]}
          <span className="role-tag">{roleLabel[user.role]}</span>
        </div>
        <button className="btn btn-secondary btn-sm" onClick={logout}>
          Logout
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
