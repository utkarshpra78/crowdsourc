import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Navbar.css';

const Navbar = () => {
  const { user, logout, isAuthenticated, isAdmin } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-brand">
          Review Platform
        </Link>
        <div className="navbar-links">
          <Link to="/businesses" className="navbar-link">
            Businesses
          </Link>
          {isAuthenticated ? (
            <>
              <Link to="/my-reviews" className="navbar-link">
                My Reviews
              </Link>
              {(isAdmin || user?.hasBusinesses) && (
                <Link to="/admin" className="navbar-link">
                  {isAdmin ? 'Admin' : 'My Business'}
                </Link>
              )}
              <span className="navbar-user">Hello, {user?.username}</span>
              <button onClick={handleLogout} className="btn btn-secondary">
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="navbar-link">
                User Login
              </Link>
              <Link to="/admin-login" className="navbar-link">
                Admin Login
              </Link>
              <Link to="/register" className="btn btn-primary">
                Sign Up
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
