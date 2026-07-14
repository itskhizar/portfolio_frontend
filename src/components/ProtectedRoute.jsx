import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center text-white">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-cyan-400 font-semibold tracking-wider animate-pulse">Initializing Portal...</p>
        </div>
      </div>
    );
  }

  // If not authenticated, redirect to appropriate login portal
  if (!isAuthenticated) {
    const isAdminRoute = location.pathname.startsWith('/admin');
    return <Navigate to={isAdminRoute ? '/admin/login' : '/client/login'} state={{ from: location }} replace />;
  }

  // If first login is not complete, client must reset their password.
  // We exclude the forced reset route itself to prevent redirect loops.
  if (user && !user.first_login_complete && location.pathname !== '/client/forced-password-reset') {
    return <Navigate to="/client/forced-password-reset" replace />;
  }

  // Role authorization check
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    // If user's role is not authorized, redirect to their default dashboard
    if (user.role === 'admin') {
      return <Navigate to="/admin/dashboard" replace />;
    } else {
      return <Navigate to="/client/dashboard" replace />;
    }
  }

  return children;
};
