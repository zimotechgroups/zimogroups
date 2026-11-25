import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { LoadingState } from '../common/LoadingState';
import { Button } from '../common/Button';
import type { UserRole } from '../../../../shared/types';

interface ProtectedRouteProps {
  children: React.ReactElement;
  allowedRoles?: UserRole[];
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  allowedRoles,
}) => {
  const { user, isAuthenticated, isLoading, logout } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="py-24 flex items-center justify-center">
        <LoadingState message="Verifying administrative session..." />
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    const isNetworks = location.pathname.startsWith('/admin/networks') || location.pathname.startsWith('/hr');
    const portal = isNetworks ? 'networks' : 'estate';
    return <Navigate to={`/admin/login?portal=${portal}&returnUrl=${encodeURIComponent(location.pathname)}`} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return (
      <div className="py-20 px-4 max-w-2xl mx-auto text-center">
        <div className="bg-red-50 border border-red-200 rounded-lg p-8 shadow-sm">
          <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">403 - Access Forbidden</h1>
          <p className="text-gray-700 mb-6">
            Your user account (<strong>{user.email}</strong> with role <strong>{user.role}</strong>) does not have permission to access this administrative console.
          </p>
          <div className="flex justify-center gap-4">
            <Button variant="secondary" onClick={() => window.history.back()}>
              Return Back
            </Button>
            <Button variant="ghost" onClick={logout}>
              Sign Out
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return children;
};

export default ProtectedRoute;

