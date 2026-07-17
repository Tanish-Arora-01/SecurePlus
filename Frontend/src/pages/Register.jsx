import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Auth.css';

function Register() {
  const { register } = useAuth();
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    
    if (!username.trim() || !email.trim() || !password.trim()) {
      setError('Please fill in all fields.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    setLoading(true);

    const result = await register(username, email, password);

    if (result.success) {
      setSuccess('Registration successful! Redirecting…');
      setTimeout(() => navigate('/login'), 1500);
    } else {
      // Show field-level validation errors if present
      if (result.details && Array.isArray(result.details)) {
        setError(result.details.map(d => d.message).join('. '));
      } else {
        setError(result.error);
      }
    }

    setLoading(false);
  };

  const usernameId = 'register-username';
  const emailId = 'register-email';
  const passwordId = 'register-password';
  const errorId = 'register-error';
  const successId = 'register-success';

  return (
    <div className="auth-wrap auth-wrap--register">
      <div className="auth-container auth-container--register">
        <div className="auth-kicker" aria-hidden="true">
          <span className="auth-kicker-mark" />
          Polaris / Secure workspace
        </div>
        <h2>Register for Polaris</h2>
        <p className="auth-subtitle">Create an account to join with us.</p>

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
          {success && (
            <div className="alert-box alert-success" id={successId} role="status" aria-live="polite">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                <polyline points="22 4 12 14.01 9 11.01"></polyline>
              </svg>
              <span>{success}</span>
            </div>
          )}

          <div className="form-field">
            <label className="auth-label" htmlFor={usernameId}>Username</label>
            <input
              id={usernameId}
              className="auth-input"
              type="text"
              autoComplete="username"
              placeholder="Choose a username"
              value={username}
              onChange={e => setUsername(e.target.value)}
              required
              aria-invalid={Boolean(error)}
              aria-describedby={error ? errorId : undefined}
            />
          </div>

          <div className="form-field">
            <label className="auth-label" htmlFor={emailId}>Email</label>
            <input
              id={emailId}
              className="auth-input"
              type="email"
              inputMode="email"
              autoComplete="email"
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
                autoComplete="new-password"
                placeholder="Create a password"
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
            {loading ? 'Registering...' : 'Register'}
          </button>

        </form>

        <p>Already have an account? <Link to="/login">Login</Link></p>
      </div>
    </div>
  );
}

export default Register;
