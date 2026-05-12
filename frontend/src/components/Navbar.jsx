import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, User, LogOut, Package } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import { CartContext } from '../context/CartContext';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const { cartCount } = useContext(CartContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <Link to="/" className="nav-brand">
        Electro<span>Store</span>
      </Link>
      <div className="nav-links">
        <Link to="/" className="nav-item">Products</Link>
        
        <Link to="/cart" className="nav-item" style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
          <ShoppingCart size={20} />
          {cartCount > 0 && (
            <span style={{
              position: 'absolute',
              top: '-8px',
              right: '-12px',
              background: 'var(--danger)',
              color: 'white',
              borderRadius: '50%',
              padding: '2px 6px',
              fontSize: '0.7rem',
              fontWeight: 'bold'
            }}>
              {cartCount}
            </span>
          )}
        </Link>

        {user ? (
          <>
            {user.role === 'admin' ? (
              <Link to="/admin" className="nav-item" title="Admin Dashboard">
                <Package size={20} />
              </Link>
            ) : (
              <Link to="/dashboard" className="nav-item" title="User Dashboard">
                <User size={20} />
              </Link>
            )}
            <button onClick={handleLogout} className="btn btn-outline" style={{ padding: '0.4rem 0.8rem' }}>
              <LogOut size={16} /> Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className="nav-item">Customer Login</Link>
            <Link to="/admin/login" className="nav-item" style={{ color: 'var(--success)' }}>Admin Login</Link>
            <Link to="/register" className="btn">Sign Up</Link>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
