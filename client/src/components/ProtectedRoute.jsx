import React from 'react';
import { Navigate } from 'react-router-dom';
import useAuth from '../hooks/useAuth';

// Wraps any route that requires authentication.
// While the session is being restored (loading=true), renders nothing.
// Once resolved: authenticated then render children, not authenticated thwn go to /login.
function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100vh',
        background: '#0f0f0f',
        color: '#888',
        fontFamily: "'DM Sans', sans-serif",
        fontSize: '14px',
        letterSpacing: '0.04em',
      }}>
        Loading…
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

export default ProtectedRoute;