import supabase from '@/lib/supaClient';

// Define the auth events that exist in different Supabase versions
export const AUTH_EVENTS = {
  // Core events that exist in all versions
  SIGNED_IN: 'SIGNED_IN',
  SIGNED_OUT: 'SIGNED_OUT',
  USER_UPDATED: 'USER_UPDATED',
  INITIAL_SESSION: 'INITIAL_SESSION',
  
  // Events that may exist in newer versions
  TOKEN_REFRESHED: 'TOKEN_REFRESHED',
  TOKEN_REFRESHED_FAILED: 'TOKEN_REFRESHED_FAILED',
  PASSWORD_RECOVERY: 'PASSWORD_RECOVERY',
  MFA_CHALLENGE_VERIFIED: 'MFA_CHALLENGE_VERIFIED',
} as const;

// Type for auth events
export type AuthEvent = typeof AUTH_EVENTS[keyof typeof AUTH_EVENTS];

// Check if an event is supported in the current Supabase version
export const isEventSupported = (event: string): boolean => {
  // These are the core events that should always exist
  const coreEvents = [
    AUTH_EVENTS.SIGNED_IN,
    AUTH_EVENTS.SIGNED_OUT,
    AUTH_EVENTS.USER_UPDATED,
    AUTH_EVENTS.INITIAL_SESSION,
  ] as const;
  // Compare as strings to avoid union type narrowing issues
  return (coreEvents as readonly string[]).includes(event);
};

// Safe event handler that only handles supported events
export const createSafeAuthEventHandler = (
  onTokenRefreshed?: (session: any) => void,
  onTokenRefreshFailed?: () => void,
  onSignedIn?: (session: any) => void,
  onSignedOut?: () => void,
  onUserUpdated?: (session: any) => void,
  onInitialSession?: (session: any) => void,
) => {
  return async (event: string, session: any) => {
    console.log('Auth state change:', event);
    
    switch (event) {
      case AUTH_EVENTS.TOKEN_REFRESHED:
        onTokenRefreshed?.(session);
        if (!onTokenRefreshed) console.log('Token refreshed successfully');
        break;
      case AUTH_EVENTS.TOKEN_REFRESHED_FAILED:
        onTokenRefreshFailed?.();
        if (!onTokenRefreshFailed) console.log('Token refresh failed');
        break;
        
      case AUTH_EVENTS.SIGNED_IN:
        if (onSignedIn) {
          onSignedIn(session);
        } else {
          console.log('User signed in');
        }
        break;
        
      case AUTH_EVENTS.SIGNED_OUT:
        if (onSignedOut) {
          onSignedOut();
        } else {
          console.log('User signed out');
        }
        break;
        
      case AUTH_EVENTS.USER_UPDATED:
        if (onUserUpdated) {
          onUserUpdated(session);
        } else {
          console.log('User updated');
        }
        break;
        
      case AUTH_EVENTS.INITIAL_SESSION:
        if (onInitialSession) {
          onInitialSession(session);
        } else {
          console.log('Initial session');
        }
        break;
        
      default:
        // Handle unknown events gracefully
        console.log('Unhandled auth event:', event);
        break;
    }
  };
};

// Enhanced auth state change listener with error handling
export const onAuthStateChange = (
  callback: (event: string, session: any) => void,
  options?: {
    onError?: (error: Error) => void;
    onTokenRefreshFailed?: () => void;
  }
) => {
  try {
    const { data: { subscription } } = supabase.auth.onAuthStateChange(callback);
    return subscription;
  } catch (error) {
    console.error('Unexpected error setting up auth listener:', error);
    options?.onError?.(error as Error);
    return null;
  }
};

// Check if token refresh is supported
export const isTokenRefreshSupported = (): boolean => {
  try {
    // Try to access the refreshSession method
    return typeof supabase.auth.refreshSession === 'function';
  } catch {
    return false;
  }
};

// Safe token refresh with fallback
export const safeRefreshToken = async (): Promise<{ success: boolean; session?: any; error?: string }> => {
  if (!isTokenRefreshSupported()) {
    return {
      success: false,
      error: 'Token refresh not supported in this Supabase version'
    };
  }
  
  try {
    const { data, error } = await supabase.auth.refreshSession();
    
    if (error) {
      console.error('Token refresh failed:', error);
      return { success: false, error: error.message };
    }
    
    if (data.session) {
      return { success: true, session: data.session };
    }
    
    return { success: false, error: 'No session data received' };
  } catch (error) {
    console.error('Unexpected error during token refresh:', error);
    return { success: false, error: 'Unexpected error during token refresh' };
  }
};
