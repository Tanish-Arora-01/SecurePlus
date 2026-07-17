import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import Navbar from './Navbar';
import AuthContext from '../context/AuthContext';

// Create a helper to render with AuthContext
const renderWithAuth = (ui, { authValue }) => {
  return render(
    <AuthContext.Provider value={authValue}>
      <MemoryRouter>
        {ui}
      </MemoryRouter>
    </AuthContext.Provider>
  );
};

describe('Navbar Component', () => {
  it('renders login and register links when not authenticated', () => {
    const authValue = { isAuthenticated: false, user: null, logout: vi.fn() };
    renderWithAuth(<Navbar />, { authValue });
    
    expect(screen.getByText('Polaris')).toBeInTheDocument();
    expect(screen.getByText('Login')).toBeInTheDocument();
    expect(screen.getByText('Register')).toBeInTheDocument();
    expect(screen.queryByText('Dashboard')).not.toBeInTheDocument();
  });

  it('renders dashboard and logout buttons when authenticated', () => {
    const authValue = { 
      isAuthenticated: true, 
      user: { username: 'testuser' }, 
      logout: vi.fn() 
    };
    renderWithAuth(<Navbar />, { authValue });
    
    expect(screen.getByText('Dashboard')).toBeInTheDocument();
    expect(screen.getByText('Logout')).toBeInTheDocument();
    expect(screen.getByText('testuser')).toBeInTheDocument();
    expect(screen.queryByText('Login')).not.toBeInTheDocument();
  });

  it('calls logout function when logout button is clicked', () => {
    const logoutMock = vi.fn();
    const authValue = { 
      isAuthenticated: true, 
      user: { username: 'testuser' }, 
      logout: logoutMock 
    };
    renderWithAuth(<Navbar />, { authValue });
    
    const logoutButton = screen.getByText('Logout');
    fireEvent.click(logoutButton);
    
    expect(logoutMock).toHaveBeenCalledTimes(1);
  });
});
