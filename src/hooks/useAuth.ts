import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import supabase from '@/lib/supaClient';
import { User, Session } from '@supabase/supabase-js';
import { onAuthStateChange, createSafeAuthEventHandler, safeRefreshToken } from '@/utils/supabaseEvents';

interface AuthState {
  user: User | null;
  session: Session | null;
  isLoading: boolean;
  error: string | null;
}

export const useAuth = () => {
  const navigate = useNavigate();
  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    session: null,
    isLoading: true,
    error: null,
  });

  // Check if JWT token is expired or about to expire
  const isTokenExpired = useCallback((session: Session | null): boolean => {
    if (!session?.expires_at) return true;
    
    const now = Math.floor(Date.now() / 1000);
    const expiresAt = session.expires_at;
    const fiveMinutes = 5 * 60; // 5 minutes buffer
    
    return (expiresAt - now) < fiveMinutes;
  }, []);

  // Refresh JWT token
  const refreshToken = useCallback(async (): Promise<boolean> => {
    try {
      const refreshResult = await safeRefreshToken();
      
      if (!refreshResult.success) {
        console.error('Token refresh failed:', refreshResult.error);
        setAuthState(prev => ({ ...prev, error: 'Session expired. Please sign in again.' }));
        return false;
      }

      if (refreshResult.session) {
        setAuthState(prev => ({
          ...prev,
          user: refreshResult.session.user,
          session: refreshResult.session,
          error: null,
        }));
        return true;
      }

      return false;
    } catch (error) {
      console.error('Unexpected error during token refresh:', error);
      return false;
    }
  }, []);

  // Check and validate current session
  const checkSession = useCallback(async () => {
    try {
      setAuthState(prev => ({ ...prev, isLoading: true, error: null }));

      const { data: { session }, error } = await supabase.auth.getSession();
      
      if (error) {
        console.error('Session check error:', error);
        await supabase.auth.signOut();
        setAuthState({
          user: null,
          session: null,
          isLoading: false,
          error: 'Session error. Please sign in again.',
        });
        return;
      }

      if (session) {
        // Check if token is expired
        if (isTokenExpired(session)) {
          // Try to refresh the token
          const refreshSuccess = await refreshToken();
          
          if (!refreshSuccess) {
            // Refresh failed, clear session and redirect to login
            await supabase.auth.signOut();
            setAuthState({
              user: null,
              session: null,
              isLoading: false,
              error: 'Your session has expired. Please sign in again.',
            });
            navigate('/login');
            return;
          }
        } else {
          // Token is valid — verify user still exists server-side
          try {
            const { data: userData, error: userError } = await supabase.auth.getUser();
            if (userError || !userData?.user) {
              await supabase.auth.signOut();
              setAuthState({
                user: null,
                session: null,
                isLoading: false,
                error: 'Session invalid. Please sign in again.',
              });
              navigate('/login');
              return;
            }
          } catch (e) {
            await supabase.auth.signOut();
            setAuthState({
              user: null,
              session: null,
              isLoading: false,
              error: 'Session invalid. Please sign in again.',
            });
            navigate('/login');
            return;
          }

          // All good
          setAuthState({
            user: session.user,
            session,
            isLoading: false,
            error: null,
          });
        }
      } else {
        // No session
        setAuthState({
          user: null,
          session: null,
          isLoading: false,
          error: null,
        });
      }
    } catch (error) {
      console.error('Unexpected error during session check:', error);
      setAuthState({
        user: null,
        session: null,
        isLoading: false,
        error: 'An unexpected error occurred.',
      });
    }
  }, [navigate, isTokenExpired, refreshToken]);

  // Sign out user
  const signOut = useCallback(async () => {
    try {
      await supabase.auth.signOut();
      setAuthState({
        user: null,
        session: null,
        isLoading: false,
        error: null,
      });
      navigate('/');
    } catch (error) {
      console.error('Error during sign out:', error);
    }
  }, [navigate]);

  // Clear error
  const clearError = useCallback(() => {
    setAuthState(prev => ({ ...prev, error: null }));
  }, []);

  // Set up auth state change listener
  useEffect(() => {
    const safeEventHandler = createSafeAuthEventHandler(
      // onTokenRefreshed
      (session) => {
        if (session) {
          setAuthState(prev => ({
            ...prev,
            session,
            user: session.user,
            error: null,
          }));
        }
      },
      // onTokenRefreshFailed
      async () => {
        console.error('Token refresh failed');
        setAuthState(prev => ({
          ...prev,
          error: 'Session expired. Please sign in again.',
        }));
        await signOut();
      },
      // onSignedIn
      (session) => {
        if (session) {
          setAuthState({
            user: session.user,
            session,
            isLoading: false,
            error: null,
          });
        }
      },
      // onSignedOut
      () => {
        setAuthState({
          user: null,
          session: null,
          isLoading: false,
          error: null,
        });
      },
      // onUserUpdated
      (session) => {
        if (session) {
          setAuthState(prev => ({
            ...prev,
            user: session.user,
            session,
          }));
        }
      },
      // onInitialSession
      (session) => {
        if (session) {
          setAuthState(prev => ({
            ...prev,
            session,
            user: session.user,
          }));
        }
      }
    );

    const subscription = onAuthStateChange(safeEventHandler, {
      onError: (error) => {
        console.error('Auth listener error:', error);
        setAuthState(prev => ({
          ...prev,
          error: 'Authentication error. Please try again.',
        }));
      }
    });

    // Initial session check
    checkSession();

    return () => subscription?.unsubscribe();
  }, [checkSession, signOut]);

  // Auto-refresh token before expiration
  useEffect(() => {
    if (!authState.session) return;

    const expiresAt = authState.session.expires_at;
    if (!expiresAt) return;

    const now = Math.floor(Date.now() / 1000);
    const timeUntilExpiry = expiresAt - now;
    const refreshTime = Math.max(timeUntilExpiry - (5 * 60), 0); // Refresh 5 minutes before expiry

    const refreshTimer = setTimeout(() => {
      if (isTokenExpired(authState.session)) {
        refreshToken();
      }
    }, refreshTime * 1000);

    return () => clearTimeout(refreshTimer);
  }, [authState.session, isTokenExpired, refreshToken]);

  return {
    ...authState,
    checkSession,
    refreshToken,
    signOut,
    clearError,
    isTokenExpired: () => isTokenExpired(authState.session),
  };
};
