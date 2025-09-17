import { useState, useEffect } from 'react';
import supabase from '@/lib/supaClient';
import { useAuth } from './useAuth';

interface UserProfile {
  name: string | null;
  isLoading: boolean;
  error: string | null;
}

export const useUserProfile = (): UserProfile => {
  const { user } = useAuth();
  const [profile, setProfile] = useState<UserProfile>({
    name: null,
    isLoading: true,
    error: null,
  });

  useEffect(() => {
    const fetchUserProfile = async () => {
      if (!user) {
        setProfile({ name: null, isLoading: false, error: null });
        return;
      }

      try {
        setProfile(prev => ({ ...prev, isLoading: true, error: null }));

        // First, try to get name from onboarding data
        const { data: onboardingData, error: onboardingError } = await supabase
          .from('user_onboarding')
          .select('name')
          .eq('user_id', user.id)
          .maybeSingle();

        if (onboardingError && onboardingError.code !== 'PGRST116') {
          // PGRST116 is "not found" which is okay, any other error should be logged
          console.error('Error fetching onboarding data:', onboardingError);
        }

        let userName = onboardingData?.name;

        // If no name in onboarding data, fall back to auth metadata
        if (!userName) {
          const googleFirstName = user.user_metadata?.given_name;
          const firstName = user.user_metadata?.first_name;
          const fullName = user.user_metadata?.full_name;
          
          userName = googleFirstName || firstName || fullName || null;
        }

        // Final fallback to email username if available
        if (!userName && user.email) {
          userName = user.email.split('@')[0];
        }

        setProfile({
          name: userName,
          isLoading: false,
          error: null,
        });
      } catch (error) {
        console.error('Error in useUserProfile:', error);
        setProfile({
          name: null,
          isLoading: false,
          error: error instanceof Error ? error.message : 'Unknown error',
        });
      }
    };

    fetchUserProfile();
  }, [user]);

  return profile;
};