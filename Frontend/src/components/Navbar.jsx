import React from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Navbar.css';

// Profile icon component
const IconProfile = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
    <circle cx="12" cy="7" r="4"/>
  </svg>
);

function Navbar() {
  const navigate = useNavigate();
  const { user, isAuthenticated, logout } = useAuth();
  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
      <nav className="navbar">
        <div className="navbar-container">
          <Link to="/" className="navbar-brand">
            Polaris
          </Link>
          <div className="navbar-links">
            {isAuthenticated && (
              <NavLink
                to="/dashboard"
                className={({ isActive }) => `navbar-link${isActive ? ' is-active' : ''}`}
              >
                Dashboard
              </NavLink>
            )}
            {isAuthenticated && (
              <NavLink
                to="/analytics"
                className={({ isActive }) => `navbar-link${isActive ? ' is-active' : ''}`}
              >
                Analytics
              </NavLink>
            )}
            
            {isAuthenticated ? (
              <>
                <div className="navbar-profile" style={{ cursor: 'default' }}>
                  <IconProfile />
                  {user?.username && <span className="profile-name">{user.username}</span>}
                </div>
                <button className="navbar-logout" onClick={handleLogout}>
                  Logout
                </button>
              </>
            ) : (
              <>
                <NavLink
                  to="/login"
                  className={({ isActive }) => `navbar-link${isActive ? ' is-active' : ''}`}
                >
                  Login
                </NavLink>
                <NavLink
                  to="/register"
                  className={({ isActive }) => `navbar-link${isActive ? ' is-active' : ''}`}
                >
                  Register
                </NavLink>
              </>
            )}
          </div>
        </div>
      </nav>
  );
}

export default Navbar;
