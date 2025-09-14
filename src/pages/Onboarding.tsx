import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import WelcomeStep from '@/components/onboarding/WelcomeStep';
import NameStep from '@/components/onboarding/NameStep';
import EducationStep from '@/components/onboarding/EducationStep';
import ContentTypeStep from '@/components/onboarding/ContentTypeStep';
import SubjectStep from '@/components/onboarding/SubjectStep';
import LoadingStep from '@/components/onboarding/LoadingStep';
import UploadStep from '@/components/onboarding/UploadStep';
import LearningGoalsStep from '@/components/onboarding/LearningGoalsStep';
import ReadyToLearnStep from '@/components/onboarding/ReadyToLearnStep';
import OnboardingHeader from '@/components/onboarding/OnboardingHeader';
import supabase from '@/lib/supaClient';
import { getValidSession } from '@/utils/authUtils';
import { saveUserOnboarding } from '@/lib/onboardingRepo';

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
  // Persist uploaded files across steps so they remain when navigating back
  const [uploadedFiles, setUploadedFiles] = useState<any[]>([]);
  // Removed finalizing/loading after Ready; Ready goes straight to chat

  const totalSteps = 8; // Show 8 steps in header (Loading screens are transitional)

  // Check if user has already completed onboarding and handle Google OAuth data
  useEffect(() => {
    const checkOnboardingStatus = async () => {
      try {
        // ProtectedRoute ensures auth; still verify session validity for metadata reads
        const session = await getValidSession();
        const user = session?.user;
        if (!user) return; // ProtectedRoute will redirect if unauthenticated
        
  if (user) {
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
    // Special case: move from Loading (step 8) to Ready (step 9)
    if (step === 8) {
      setStep(9);
      return;
    }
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
      // Save structured onboarding into Supabase table
      await saveUserOnboarding({
        name: finalData.name,
        educationLevel: finalData.educationLevel,
        contentType: finalData.contentType,
        subjectFocus: finalData.subjectFocus,
        learningGoals: finalData.learningGoals,
        uploadMethod: finalData.uploadMethod
      });

      // Save onboarding completion status to user metadata
      const { data: { user }, error } = await supabase.auth.getUser();
      
      if (user && !error) {
        await supabase.auth.updateUser({
          data: {
            onboarding_completed: true,
            onboarding_data: finalData
          }
        });
      }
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
      case 4: return formData.contentType !== '';
      case 5: return formData.subjectFocus.trim() !== '';
      case 6: return true; // Upload step
      case 7: return formData.learningGoals.trim() !== '';
      case 8: return true; // Loading step
      case 9: return true; // Ready to learn step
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
        return (
          <ContentTypeStep
            contentType={formData.contentType}
            onContentTypeChange={(type) => updateFormData('contentType', type)}
            onBack={handleBack}
            onNext={handleNext}
          />
        );
      case 5:
        return (
          <SubjectStep
            subjectFocus={formData.subjectFocus}
            onSubjectFocusChange={(subject) => updateFormData('subjectFocus', subject)}
            onBack={handleBack}
            onComplete={handleNext}
          />
        );
      case 6:
        return (
          <UploadStep
            onBack={handleBack}
            onNext={handleNext}
            uploadedFiles={uploadedFiles}
            setUploadedFiles={setUploadedFiles}
          />
        );
      case 7:
        return (
          <LearningGoalsStep
            learningGoals={formData.learningGoals}
            onLearningGoalsChange={(goals) => updateFormData('learningGoals', goals)}
            onBack={handleBack}
            onNext={handleNext}
          />
        );
      case 8:
        return <LoadingStep onComplete={handleNext} learningGoals={formData.learningGoals} />;
      case 9:
        return (
          <ReadyToLearnStep
            onBack={handleBack}
            onStart={() => handleComplete('chat')}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {(() => {
        // Mark all steps as completed only when the main loading screen (step 8) is visible
        const isLoadingVisible = step === 8;
        const headerStep = isLoadingVisible ? totalSteps : step;
        return <OnboardingHeader step={headerStep} totalSteps={totalSteps} />;
      })()}

      <div className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="w-full">
          {renderStep()}
        </div>
      </div>
    </div>
  );
};

export default OnboardingPage;
