import supabase from '@/lib/supaClient';
import { safeRefreshToken } from './supabaseEvents';

// Check if JWT token is expired
export const isTokenExpired = (session: any): boolean => {
  if (!session?.expires_at) return true;
  
  const now = Math.floor(Date.now() / 1000);
  const expiresAt = session.expires_at;
  const fiveMinutes = 5 * 60; // 5 minutes buffer
  
  return (expiresAt - now) < fiveMinutes;
};

// Refresh JWT token
export const refreshToken = async (): Promise<{ success: boolean; session?: any; error?: string }> => {
  return await safeRefreshToken();
};

// Wrapper for Supabase API calls that handles JWT expiration
export const withAuthRetry = async <T>(
  apiCall: () => Promise<T>,
  maxRetries: number = 1
): Promise<T> => {
  try {
    return await apiCall();
  } catch (error: any) {
    // Check if error is due to JWT expiration
    if (error?.message?.includes('JWT expired') || 
        error?.message?.includes('Invalid JWT') ||
        error?.status === 401) {
      
      if (maxRetries > 0) {
        // Try to refresh token
        const refreshResult = await refreshToken();
        
        if (refreshResult.success) {
          // Retry the API call with fresh token
          return await withAuthRetry(apiCall, maxRetries - 1);
        } else {
          // Refresh failed, throw error
          throw new Error('Authentication failed. Please sign in again.');
        }
      }
    }
    
    // Re-throw the original error if not JWT-related or max retries exceeded
    throw error;
  }
};

// Get current session with automatic refresh if needed
export const getValidSession = async (): Promise<any | null> => {
  try {
    const { data: { session }, error } = await supabase.auth.getSession();
    
    if (error) {
      console.error('Error getting session:', error);
      return null;
    }

    if (!session) {
      return null;
    }

    // Check if token is expired
    if (isTokenExpired(session)) {
      const refreshResult = await refreshToken();
      
      if (refreshResult.success) {
        // After refresh, verify user exists server-side
        try {
          const { data: userData, error: userError } = await supabase.auth.getUser();
          if (userError || !userData?.user) {
            await supabase.auth.signOut();
            return null;
          }
        } catch (e) {
          await supabase.auth.signOut();
          return null;
        }
        return refreshResult.session;
      } else {
        // Refresh failed, sign out user
        await supabase.auth.signOut();
        return null;
      }
    }

    // Token is valid; still verify the user is valid (handles deleted accounts)
    try {
      const { data: userData, error: userError } = await supabase.auth.getUser();
      if (userError || !userData?.user) {
        await supabase.auth.signOut();
        return null;
      }
    } catch (e) {
      await supabase.auth.signOut();
      return null;
    }

    return session;
  } catch (error) {
    console.error('Unexpected error getting session:', error);
    return null;
  }
};

// Check if user is authenticated and has valid session
export const isAuthenticated = async (): Promise<boolean> => {
  const session = await getValidSession();
  return session !== null;
};

// Force sign out and clear all auth data
export const forceSignOut = async (): Promise<void> => {
  try {
    await supabase.auth.signOut();
    
    // Clear any local storage or cookies that might contain auth data
    localStorage.removeItem('supabase.auth.token');
    sessionStorage.clear();
    
    // Reload page to ensure clean state
    window.location.href = '/login';
  } catch (error) {
    console.error('Error during force sign out:', error);
    // Even if error occurs, try to reload
    window.location.href = '/login';
  }
};

// Handle network errors that might be related to auth
export const handleAuthError = (error: any): string => {
  if (error?.message?.includes('JWT expired')) {
    return 'Your session has expired. Please sign in again.';
  } else if (error?.message?.includes('Invalid JWT')) {
    return 'Invalid session. Please sign in again.';
  } else if (error?.status === 401) {
    return 'Authentication required. Please sign in again.';
  } else if (error?.status === 403) {
    return 'Access denied. You do not have permission for this action.';
  } else if (error?.message?.includes('Network error')) {
    return 'Network error. Please check your connection and try again.';
  } else {
    return error?.message || 'An unexpected error occurred.';
  }
};
