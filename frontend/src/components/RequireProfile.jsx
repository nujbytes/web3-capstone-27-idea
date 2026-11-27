import React from 'react';
import { Navigate } from 'react-router-dom';
import { useProfile } from '../context/ProfileContext';

const RequireProfile = ({ children, requiredRole }) => {
  const { activeProfile, loading } = useProfile();

  if (loading) {
    return <div className="container">Loading profile...</div>;
  }

  if (!activeProfile) {
    return <Navigate to="/profiles" replace />;
  }

  if (requiredRole && activeProfile.role !== requiredRole) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

export default RequireProfile;
