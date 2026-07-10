import React, { useEffect, useRef } from 'react';
import './ProfileCard.css';

const ProfileDropdown = ({ user, isOpen, onClose, buttonRef }) => {
  const dropdownRef = useRef(null);
useEffect(() => {
  const handleClickOutside = (event) => {
    if (
      dropdownRef.current &&
      !dropdownRef.current.contains(event.target) &&
      buttonRef.current &&
      !buttonRef.current.contains(event.target)
    ) {
      onClose();
    }
  };

  const handleEscape = (event) => {
    if (event.key === 'Escape') {
      onClose();
    }
  };

  if (isOpen) {
    document.addEventListener('click', handleClickOutside); // ✅ changed to click
    document.addEventListener('keydown', handleEscape);
  }

  return () => {
    document.removeEventListener('click', handleClickOutside);
    document.removeEventListener('keydown', handleEscape);
  };
}, [isOpen, onClose, buttonRef]);

  if (!isOpen) return null;

  const getInitials = (name) => {
    if (!name) return 'U';
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <div 
      ref={dropdownRef} 
      className={`profile-dropdown ${isOpen ? 'profile-dropdown--open' : ''}`}
    >
      <div className="profile-dropdown-content">
        {/* User Header */}
        <div className="profile-dropdown-header">
          <div className="profile-dropdown-avatar">
            {getInitials(user?.name)}
          </div>
          <div className="profile-dropdown-info">
            <div className="profile-dropdown-name">{user?.name || 'User Name'}</div>
            <div className="profile-dropdown-email">{user?.email || 'user@example.com'}</div>
          </div>
        </div>

        <div className="profile-dropdown-divider"></div>

        {/* Menu Items */}
        <div className="profile-dropdown-menu">
          <button className="profile-dropdown-item">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
              <circle cx="12" cy="7" r="4"/>
            </svg>
            <span>View Profile</span>
          </button>

          <button className="profile-dropdown-item">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
              <polyline points="14 2 14 8 20 8"/>
            </svg>
            <span>My Documents</span>
            <div className="profile-dropdown-badge">12</div>
          </button>
        </div>

        <div className="profile-dropdown-divider"></div>

        {/* Quick Stats */}
        <div className="profile-dropdown-stats">
          <div className="profile-dropdown-stat">
            <span className="profile-dropdown-stat-value">12</span>
            <span className="profile-dropdown-stat-label">Documents</span>
          </div>
          <div className="profile-dropdown-stat">
            <span className="profile-dropdown-stat-value">2025</span>
            <span className="profile-dropdown-stat-label">Member Since</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileDropdown;
