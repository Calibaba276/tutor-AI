
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import WelcomeStep from '@/components/onboarding/WelcomeStep';
import NameStep from '@/components/onboarding/NameStep';
import EducationStep from '@/components/onboarding/EducationStep';
import LoadingStep from '@/components/onboarding/LoadingStep';
import UploadStep from '@/components/onboarding/UploadStep';
import LearningGoalsStep from '@/components/onboarding/LearningGoalsStep';
import ReadyToLearnStep from '@/components/onboarding/ReadyToLearnStep';
import OnboardingHeader from '@/components/onboarding/OnboardingHeader';
import supabase from '@/lib/supaClient';

export interface OnboardingData {
  name: string;
  educationLevel: string;
  contentType: string;
  subjectFocus: string;
  learningGoals: string;
  uploadMethod?: string;
}

interface OnboardingPageProps {
  onComplete: (data: OnboardingData) => void;
}

const OnboardingPage = ({ onComplete }: OnboardingPageProps) => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState<OnboardingData>({
    name: '',
    educationLevel: '',
    contentType: '',
    subjectFocus: '',
    learningGoals: ''
  });

  const totalSteps = 6; // Welcome, Name, Education, Loading, Upload, Goals, Ready

  // Check if user has already completed onboarding and handle Google OAuth data
  useEffect(() => {
    const checkOnboardingStatus = async () => {
      try {
        const { data: { user }, error } = await supabase.auth.getUser();
        
        if (user && !error) {
          // Check if user has onboarding data in user_metadata
          const hasOnboardingData = user.user_metadata?.onboarding_completed;
          
          if (hasOnboardingData) {
            // User has completed onboarding, redirect to chat
            console.log('User has completed onboarding, redirecting to chat');
            navigate('/chat');
          } else {
            // User hasn't completed onboarding, check if we need to save Google data
            const isGoogleUser = user.app_metadata?.provider === 'google';
            
            if (isGoogleUser && !user.user_metadata?.first_name) {
              // This is a new Google user, save their Google profile data
              try {
                const googleFirstName = user.user_metadata?.given_name;
                const googleLastName = user.user_metadata?.family_name;
                
                if (googleFirstName) {
                  await supabase.auth.updateUser({
                    data: {
                      first_name: googleFirstName,
                      last_name: googleLastName || '',
                      google_profile_imported: true
                    }
                  });
                  console.log('Google profile data saved to user metadata');
                }
              } catch (updateError) {
                console.error('Error saving Google profile data:', updateError);
              }
            }
          }
        }
      } catch (error) {
        console.error('Error checking onboarding status:', error);
      }
    };

    checkOnboardingStatus();
  }, [navigate]);

  const handleNext = () => {
    if (step < totalSteps) {
      setStep(step + 1);
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  const handleComplete = async (uploadMethod?: string) => {
    const finalData = { ...formData, uploadMethod };

    try {
      const { data: { user }, error } = await supabase.auth.getUser();
      if (error) throw error;
      if (!user) throw new Error('No authenticated user');

      // Upsert onboarding data to a dedicated table for easy export/querying
      const { error: upsertError } = await supabase
        .from('onboarding')
        .upsert({
          user_id: user.id,
          name: finalData.name,
          education_level: finalData.educationLevel,
          content_type: finalData.contentType,
          subject_focus: finalData.subjectFocus,
          upload_method: finalData.uploadMethod,
          updated_at: new Date().toISOString()
        }, { onConflict: 'user_id' });

      if (upsertError) throw upsertError;

      // Also mark onboarding completed in user metadata
      await supabase.auth.updateUser({
        data: { onboarding_completed: true }
      });
    } catch (error) {
      console.error('Error saving onboarding data:', error);
    }

    onComplete(finalData);
    navigate('/chat');
  };

  const updateFormData = (field: keyof OnboardingData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const isStepValid = () => {
    switch (step) {
      case 1: return true;
      case 2: return formData.name.trim() !== '';
      case 3: return formData.educationLevel !== '';
      case 4: return true; // Loading step
      case 5: return true; // Upload step
      case 6: return formData.learningGoals.trim() !== '';
      case 7: return true; // Ready to learn step
      default: return false;
    }
  };

  const renderStep = () => {
    switch (step) {
      case 1:
        return <WelcomeStep onNext={handleNext} />;
      case 2:
        return (
          <NameStep
            name={formData.name}
            onNameChange={(name) => updateFormData('name', name)}
            onBack={handleBack}
            onNext={handleNext}
          />
        );
      case 3:
        return (
          <EducationStep
            educationLevel={formData.educationLevel}
            onEducationLevelChange={(level) => updateFormData('educationLevel', level)}
            onBack={handleBack}
            onNext={handleNext}
          />
        );
      case 4:
        return <LoadingStep onComplete={handleNext} />;
      case 5:
        return (
          <UploadStep
            onBack={handleBack}
            onNext={handleNext}
          />
        );
      case 6:
        return (
          <LearningGoalsStep
            learningGoals={formData.learningGoals}
            onLearningGoalsChange={(goals) => updateFormData('learningGoals', goals)}
            onBack={handleBack}
            onNext={handleNext}
          />
        );
      case 7:
        return (
          <ReadyToLearnStep
            onBack={handleBack}
            onComplete={handleComplete}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {step !== 4 && <OnboardingHeader step={step} totalSteps={totalSteps} />}

      <div className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="w-full">
          {renderStep()}
        </div>
      </div>
    </div>
  );
};

export default OnboardingPage;
