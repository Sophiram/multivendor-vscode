import React from 'react';
import { Navigate, useLocation } from 'react-router';
import { useAuth } from '../contexts/AuthContext';

/**
 * gatekeeper component that ensures only authorized users can access specific routes.
 */
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  // Show a loading state while checking authentication status
  if (loading) {
    return <div className="flex justify-center items-center h-screen text-gray-500">Verifying access...</div>;
  }

  if (!user) {
    // If not logged in, redirect to login and remember the intended destination
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    // If logged in but role is unauthorized (e.g., a Customer trying to access Admin)
    return <Navigate to="/" replace />;
  }

  return children;
};

export default ProtectedRoute;