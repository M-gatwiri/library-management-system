import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { hasUsableAuthToken } from '../services/api.js';

export default function ProtectedRoute({ children }) {
  const location = useLocation();
  if (!hasUsableAuthToken()) {
    return <Navigate to="/login" replace state={{ from: `${location.pathname}${location.search}${location.hash}` }} />;
  }
  return children;
}
