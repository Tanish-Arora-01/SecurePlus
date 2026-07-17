import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Auth.css';

function Login() {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  // Redirect destination after login (if user was redirected from a protected route)
  const from = location.state?.from?.pathname || '/dashboard';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    if (!email.trim() || !password.trim()) {
      setError('Please fill in all fields.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Please enter a valid email address.');
      return;
    }

    setLoading(true);

    const result = await login(email, password);

    if (result.success) {
      navigate(from, { replace: true });
    } else {
      setError(result.error);
      // Show field-level validation errors if present
      if (result.details && Array.isArray(result.details)) {
        setError(result.details.map(d => d.message).join('. '));
      }
    }

    setLoading(false);
  };

  const emailId = 'login-email';
  const passwordId = 'login-password';
  const errorId = 'login-error';

  return (
    <div className="auth-wrap auth-wrap--login">
    <div className="auth-container auth-container--login">
        <div className="auth-kicker" aria-hidden="true">
          <span className="auth-kicker-mark" />
          Polaris / Secure workspace
        </div>
        <h2>Login to Polaris</h2>
      <p className="auth-subtitle">Welcome back</p>

      <form onSubmit={handleSubmit} noValidate>
        {error && (
          <div className="alert-box alert-error" id={errorId} role="alert" aria-live="assertive">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10"></circle>
              <line x1="12" y1="8" x2="12" y2="12"></line>
              <line x1="12" y1="16" x2="12.01" y2="16"></line>
            </svg>
            <span>{error}</span>
          </div>
        )}

        <div className="form-field">
          <label className="auth-label" htmlFor={emailId}>Email</label>
          <input
            id={emailId}
            className="auth-input"
            type="email"
            inputMode="email"
            autoComplete="username"
            placeholder="name@example.com"
            value={email}
            onChange={e => setEmail(e.target.value)}
            required
            aria-invalid={Boolean(error)}
            aria-describedby={error ? errorId : undefined}
          />
        </div>

        <div className="form-field password-group">
          <label className="auth-label" htmlFor={passwordId}>Password</label>
          <div className="password-wrapper">
            <input
              id={passwordId}
              className="auth-input password-input"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              placeholder="Enter your password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
              spellCheck="false"
              aria-invalid={Boolean(error)}
              aria-describedby={error ? errorId : undefined}
            />
            <button
              type="button"
              className="toggle-password"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              aria-controls={passwordId}
              aria-pressed={showPassword}
              onClick={() => setShowPassword(v => !v)}
            >
              {/* Inline simple eye icon to avoid dependencies */}
              {showPassword ? (
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M3 3l18 18" stroke="#3182ce" strokeWidth="2" strokeLinecap="round" />
                  <path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7c-1.7 0-3.3-.45-4.7-1.22" stroke="#3182ce" strokeWidth="2" fill="none" />
                  <circle cx="12" cy="12" r="3" stroke="#3182ce" strokeWidth="2" fill="none" />
                </svg>
              ) : (
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z" stroke="#3182ce" strokeWidth="2" fill="none"/>
                  <circle cx="12" cy="12" r="3" stroke="#3182ce" strokeWidth="2" fill="none" />
                </svg>
              )}
            </button>
          </div>
        </div>

        <button type="submit" disabled={loading}>
          {loading ? 'Logging in...' : 'Login'}
        </button>

      </form>

      <p>Don't have an account? <Link to="/register">Register</Link></p>
    </div>
    </div>
  );
}

export default Login;
