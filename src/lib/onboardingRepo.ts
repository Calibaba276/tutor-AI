import supabase from '@/lib/supaClient';
import { withAuthRetry } from '@/utils/authUtils';

export type OnboardingPayload = {
  name: string;
  educationLevel: string;
  contentType: string;
  subjectFocus: string;
  learningGoals: string;
  uploadMethod?: string;
};

export const saveUserOnboarding = async (data: OnboardingPayload): Promise<{ success: true }> => {
  return withAuthRetry(async () => {
    const { data: userResult, error: userError } = await supabase.auth.getUser();
    if (userError || !userResult?.user) {
      console.error('saveUserOnboarding: auth error', userError);
      throw new Error('Not authenticated');
    }

    const userId = userResult.user.id;

    const row = {
      user_id: userId,
      name: data.name,
      education_level: data.educationLevel,
      content_type: data.contentType,
      subject_focus: data.subjectFocus,
      learning_goals: data.learningGoals,
      upload_method: data.uploadMethod ?? null,
      raw_data: data as any
    };

    // Check if a row exists
    const { data: existing, error: selectErr } = await supabase
      .from('user_onboarding')
      .select('id, user_id')
      .eq('user_id', userId)
      .maybeSingle();

    if (selectErr) {
      console.error('saveUserOnboarding: select error', selectErr);
      throw new Error(selectErr.message);
    }

    if (existing?.user_id) {
      const { error: updateErr } = await supabase
        .from('user_onboarding')
        .update(row)
        .eq('user_id', userId);
      if (updateErr) {
        console.error('saveUserOnboarding: update error', updateErr);
        throw new Error(updateErr.message);
      }
      return { success: true as const };
    }

    const { error: insertErr } = await supabase
      .from('user_onboarding')
      .insert(row);
    if (insertErr) {
      console.error('saveUserOnboarding: insert error', insertErr);
      throw new Error(insertErr.message);
    }

    return { success: true as const };
  });
};

// Check if the current user already has an onboarding record
export const hasExistingUserOnboarding = async (): Promise<boolean> => {
  return withAuthRetry(async () => {
    const { data: userResult, error: userError } = await supabase.auth.getUser();
    if (userError || !userResult?.user) {
      console.error('hasExistingUserOnboarding: auth error', userError);
      throw new Error('Not authenticated');
    }

    const userId = userResult.user.id;

    const { data, error } = await supabase
      .from('user_onboarding')
      .select('user_id')
      .eq('user_id', userId)
      .maybeSingle();

    if (error) {
      // Log and treat as not onboarded except for auth-related errors handled by withAuthRetry
      console.error('hasExistingUserOnboarding: query error', error);
      return false;
    }

    return Boolean(data?.user_id);
  });
};

// Get user's learning goals and context from onboarding data
export const getUserLearningContext = async (): Promise<string | null> => {
  return withAuthRetry(async () => {
    const { data: userResult, error: userError } = await supabase.auth.getUser();
    if (userError || !userResult?.user) {
      console.error('getUserLearningContext: auth error', userError);
      return null; // Return null instead of throwing to handle gracefully
    }

    const userId = userResult.user.id;

    const { data, error } = await supabase
      .from('user_onboarding')
      .select('learning_goals, subject_focus, education_level')
      .eq('user_id', userId)
      .maybeSingle();

    if (error) {
      console.error('getUserLearningContext: query error', error);
      return null;
    }

    if (!data) {
      return null;
    }

    // Combine the learning goals with additional context
    const contextParts = [];
    if (data.learning_goals) {
      contextParts.push(`Learning Goals: ${data.learning_goals}`);
    }
    if (data.subject_focus) {
      contextParts.push(`Subject Focus: ${data.subject_focus}`);
    }
    if (data.education_level) {
      contextParts.push(`Education Level: ${data.education_level}`);
    }

    return contextParts.length > 0 ? contextParts.join('\n') : null;
  });
};