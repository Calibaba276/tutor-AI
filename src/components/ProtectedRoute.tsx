import React, { useEffect } from 'react';
import logoPng from '@/images/tutor-ai.png';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { isTokenExpired } from '@/utils/authUtils';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requireAuth?: boolean;
  redirectTo?: string;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  requireAuth = true,
  redirectTo = '/login'
}) => {
  const { user, session, isLoading, error, checkSession, signOut } = useAuth();
  const location = useLocation();

  useEffect(() => {
    // Check session when component mounts
    checkSession();
  }, [checkSession]);

  // Handle JWT expiration
  useEffect(() => {
    if (session && isTokenExpired(session)) {
      console.log('JWT expired, signing out user');
      signOut();
    }
  }, [session, signOut]);

  // Show loading state while checking authentication
  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <img src={logoPng} alt="Tutor AI Logo" className="w-32 h-32 mx-auto animate-pulse" />
          <p className="text-muted-foreground text-xl">Loading...</p>
        </div>
      </div>
    );
  }

  // Show error state if authentication check failed
  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white flex items-center justify-center p-4">
        <div className="text-center max-w-md">
          <div className="w-16 h-16 bg-gradient-to-r from-red-500 to-red-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <span className="text-2xl">⚠️</span>
          </div>
          <h1 className="text-xl font-bold text-gray-900 mb-2">Authentication Error</h1>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={() => window.location.href = redirectTo}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Sign In Again
          </button>
        </div>
      </div>
    );
  }

  // If authentication is required but user is not authenticated
  if (requireAuth && !user) {
    // Save the attempted location for redirect after login
    const currentPath = location.pathname + location.search;
    return <Navigate to={`${redirectTo}?redirect=${encodeURIComponent(currentPath)}`} replace />;
  }

  // If user is authenticated but trying to access login/signup pages
  if (!requireAuth && user) {
    const completed = !!user?.user_metadata?.onboarding_completed;
    return <Navigate to={completed ? "/chat" : "/onboarding"} replace />;
  }

  // Render children if authentication requirements are met
  return <>{children}</>;
};

export default ProtectedRoute;
