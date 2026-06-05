// src/routes/RoleRoute.jsx
import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import Loader from '../components/Loader';

const RoleRoute = ({ children, moduleName }) => {
  const { isAuthenticated, loading, canAccess } = useAuth();

  if (loading) {
    return <Loader fullPage />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Check if role has access to specific module
  const hasAccess = canAccess(moduleName);

  return hasAccess ? children : <Navigate to="/" replace />;
};

export default RoleRoute;
