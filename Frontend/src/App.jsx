import Navbar from './components/Navbar';
import React, { useEffect, useRef, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Home from './pages/home';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import AnalyticsDashboard from './pages/AnalyticsDashboard';
import SelectPage from './pages/SelectSecurity';
import Aurora from './components/aurora/aurora';
import Result from './pages/result';
import ErrorBoundary from './components/ErrorBoundary';
import './App.css';

function useHideOnScroll(threshold = 80, throttleMs = 120) {
  const [hidden, setHidden] = useState(false);
  const lastY = useRef(typeof window !== 'undefined' ? window.pageYOffset : 0);
  const lastRun = useRef(0);

  useEffect(() => {
    const onScroll = () => {
      const now = Date.now();
      if (now - lastRun.current < throttleMs) return;
      lastRun.current = now;

      const y = window.pageYOffset || document.documentElement.scrollTop || 0;
      const delta = y - lastY.current;

      if (Math.abs(delta) > 3) {
        if (y > threshold && delta > 0) setHidden(true);  // scrolling down, past threshold
        else if (delta < 0) setHidden(false);             // scrolling up
      }
      lastY.current = y;
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [threshold, throttleMs]);

  return hidden;
}

/**
 * GuestRoute — redirects authenticated users away from login/register.
 */
function GuestRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return null;
  if (isAuthenticated) return <Navigate to="/dashboard" replace />;
  return children;
}

function AppContent() {
  const location = useLocation();
  const navHidden = useHideOnScroll(80, 120);

  const showNavbar = location.pathname !== "/select" && location.pathname !== "/result";

  return (
    <>
      {/* Aurora WebGL Background - Global for all pages */}
      <div style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        zIndex: 0,
        overflow: 'hidden',
        pointerEvents: 'none'
      }}>
        <Aurora />
      </div>

      {showNavbar && (
        <div className={`navbar-wrap ${navHidden ? 'navbar--hidden' : ''}`}>
          <Navbar />
        </div>
      )}

      <ErrorBoundary>
        <Routes>
          <Route path="/" element={<Home />} />

          {/* Guest-only routes — redirect to dashboard if already logged in */}
          <Route path="/login" element={
            <GuestRoute><Login /></GuestRoute>
          } />
          <Route path="/register" element={
            <GuestRoute><Register /></GuestRoute>
          } />

          {/* Protected routes — redirect to login if not authenticated */}
          <Route path="/dashboard" element={
            <ProtectedRoute><Dashboard /></ProtectedRoute>
          } />
          <Route path="/analytics" element={
            <ProtectedRoute><AnalyticsDashboard /></ProtectedRoute>
          } />
          <Route path="/select" element={
            <ProtectedRoute><SelectPage /></ProtectedRoute>
          } />
          <Route path="/result" element={
            <ProtectedRoute><Result /></ProtectedRoute>
          } />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </ErrorBoundary>
    </>
  );
}

function App() {
  return (
    <Router>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </Router>
  );
}

export default App;
