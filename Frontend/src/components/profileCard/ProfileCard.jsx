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


      </div>
    </div>
  );
};

export default ProfileDropdown;
