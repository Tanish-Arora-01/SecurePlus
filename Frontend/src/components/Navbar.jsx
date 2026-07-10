import React, { useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ProfileCard from './profileCard/ProfileCard';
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
  const [showProfileCard, setShowProfileCard] = useState(false);
  const profileBtnRef = useRef(null);

  const handleLogout = () => {
    logout();
    setShowProfileCard(false);
    navigate('/');
  };

  const handleProfileClick = (e) => {
    e.preventDefault();
    setShowProfileCard(prev => !prev);
  };

  return (
    <>
      <nav className="navbar">
        <div className="navbar-container">
          <Link to="/" className="navbar-brand">
            Secure+
          </Link>
          <div className="navbar-links">
            {isAuthenticated && <Link to="/dashboard">Dashboard</Link>}
            {isAuthenticated && <Link to="/analytics">Analytics</Link>}
            
            {isAuthenticated ? (
              <>
                <button 
                  ref={profileBtnRef}
                  className="navbar-profile" 
                  onClick={handleProfileClick}
                  aria-label="Profile"
                >
                  <IconProfile />
                  {user?.username && <span className="profile-name">{user.username}</span>}
                </button>
                <button className="navbar-logout" onClick={handleLogout}>
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login">Login</Link>
                <Link to="/register">Register</Link>
              </>
            )}
          </div>
        </div>
      </nav>

      <ProfileCard 
        user={user} 
        isOpen={showProfileCard} 
        onClose={() => setShowProfileCard(false)}
        buttonRef={profileBtnRef}
      />
    </>
  );
}

export default Navbar;
