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
    <div className="auth-wrap">
      <div className="auth-container">
        <h2>Register for Secure+</h2>
        <p className="auth-subtitle">Create an account to join with us.</p>

        <form onSubmit={handleSubmit} noValidate>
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

          {error && (
            <p id={errorId} className="error" role="alert" aria-live="assertive">
              {error}
            </p>
          )}
          {success && (
            <p id={successId} className="success" role="status" aria-live="polite">
              {success}
            </p>
          )}
        </form>

        <p>Already have an account? <Link to="/login">Login</Link></p>
      </div>
    </div>
  );
}

export default Register;
