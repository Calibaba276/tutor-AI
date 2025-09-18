import React, { useEffect, useState } from 'react';
import logoPng from '@/images/tutor-ai.png';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { isTokenExpired } from '@/utils/authUtils';
import { hasExistingUserOnboarding } from '@/lib/onboardingRepo';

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

  // Show error state if authentication check failed - redirect silently to login
  if (error) {
    return <Navigate to={redirectTo} replace />;
  }

  // If authentication is required but user is not authenticated
  if (requireAuth && !user) {
    // Save the attempted location for redirect after login
    const currentPath = location.pathname + location.search;
    return <Navigate to={`${redirectTo}?redirect=${encodeURIComponent(currentPath)}`} replace />;
  }

  // If user is authenticated but trying to access login/signup pages, route based on onboarding table
  if (!requireAuth && user) {
    const PublicRedirect: React.FC = () => {
      const [dest, setDest] = useState<string | null>(null);

      useEffect(() => {
        let mounted = true;
        (async () => {
          try {
            const exists = await hasExistingUserOnboarding().catch(() => false);
            if (!mounted) return;
            setDest(exists ? '/chat' : '/onboarding');
          } catch {
            if (!mounted) return;
            setDest('/onboarding');
          }
        })();
        return () => { mounted = false; };
      }, []);

      if (!dest) {
        return (
          <div className="min-h-screen bg-background flex items-center justify-center">
            <div className="text-center">
              <img src={logoPng} alt="Tutor AI Logo" className="w-32 h-32 mx-auto animate-pulse" />
              <p className="text-muted-foreground text-xl">Preparing your workspace...</p>
            </div>
          </div>
        );
      }
      return <Navigate to={dest} replace />;
    };

    return <PublicRedirect />;
  }

  // Render children if authentication requirements are met
  return <>{children}</>;
};

export default ProtectedRoute;
