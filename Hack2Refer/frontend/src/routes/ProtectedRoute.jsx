import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { ROLES } from '../utils/constants';

const ProtectedRoute = ({ children, allowedRoles = [] }) => {
  const { isAuthenticated, currentUser, logout } = useAuth();
  const location = useLocation();

  if (!isAuthenticated || !currentUser) {
    // Redirect unauthenticated users to login with the attempted destination
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Check if account has been deactivated by administrator
  if (currentUser.status === 'deactivated') {
    logout();
    return (
      <Navigate
        to="/login"
        state={{
          from: location,
          error: 'Your account has been deactivated by the platform administrator. Access denied.',
        }}
        replace
      />
    );
  }

  // If specific roles are required, verify user has permission
  if (allowedRoles.length > 0 && !allowedRoles.includes(currentUser.role)) {
    // Redirect to the user's correct home dashboard based on their role
    switch (currentUser.role) {
      case ROLES.ADMIN:
        return <Navigate to="/admin/dashboard" replace />;
      case ROLES.REFERRER:
        return <Navigate to="/referrer/dashboard" replace />;
      case ROLES.CANDIDATE:
      default:
        return <Navigate to="/candidate/dashboard" replace />;
    }
  }

  return children;
};

export default ProtectedRoute;
