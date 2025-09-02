import React, { useEffect, useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { isTokenExpired } from '@/utils/authUtils';
import { safeRefreshToken } from '@/utils/supabaseEvents';

interface WithAuthProps {
  onAuthError?: (error: string) => void;
  onTokenRefresh?: () => void;
  requireAuth?: boolean;
}

export const withAuth = <P extends object>(
  WrappedComponent: React.ComponentType<P>,
  options: WithAuthProps = {}
) => {
  const WithAuthComponent: React.FC<P> = (props) => {
    const { session, signOut } = useAuth();
    const [isRefreshing, setIsRefreshing] = useState(false);

    // Check for JWT expiration and handle refresh
    useEffect(() => {
      const checkAndRefreshToken = async () => {
        if (!session) return;

        if (isTokenExpired(session)) {
          setIsRefreshing(true);
          
          try {
            const refreshResult = await safeRefreshToken();
            
            if (refreshResult.success) {
              options.onTokenRefresh?.();
            } else {
              // Refresh failed, sign out user
              options.onAuthError?.('Your session has expired. Please sign in again.');
              await signOut();
            }
          } catch (error) {
            console.error('Error refreshing token:', error);
            options.onAuthError?.('Failed to refresh session. Please sign in again.');
            await signOut();
          } finally {
            setIsRefreshing(false);
          }
        }
      };

      // Check immediately
      checkAndRefreshToken();

      // Set up interval to check token expiration every minute
      const interval = setInterval(checkAndRefreshToken, 60000);

      return () => clearInterval(interval);
    }, [session, signOut]);

    // Show loading state while refreshing token
    if (isRefreshing) {
      return (
        <div className="flex items-center justify-center p-4">
          <div className="text-center">
            <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
            <p className="text-sm text-gray-600">Refreshing session...</p>
          </div>
        </div>
      );
    }

    // Render wrapped component with auth props
    return <WrappedComponent {...props} />;
  };

  // Set display name for debugging
  WithAuthComponent.displayName = `withAuth(${WrappedComponent.displayName || WrappedComponent.name})`;

  return WithAuthComponent;
};

// Hook for components that need to handle auth errors
export const useAuthError = () => {
  const [authError, setAuthError] = useState<string | null>(null);

  const handleAuthError = (error: string) => {
    setAuthError(error);
    
    // Auto-clear error after 5 seconds
    setTimeout(() => setAuthError(null), 5000);
  };

  const clearAuthError = () => setAuthError(null);

  return {
    authError,
    handleAuthError,
    clearAuthError,
  };
};

// Hook for components that need to handle token refresh
export const useTokenRefresh = () => {
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleTokenRefresh = async () => {
    setIsRefreshing(true);
    
    try {
      const refreshResult = await safeRefreshToken();
      
      if (!refreshResult.success) {
        throw new Error(refreshResult.error || 'Token refresh failed');
      }
      
      return refreshResult.session;
    } catch (error) {
      console.error('Token refresh error:', error);
      throw error;
    } finally {
      setIsRefreshing(false);
    }
  };

  return {
    isRefreshing,
    handleTokenRefresh,
  };
};
