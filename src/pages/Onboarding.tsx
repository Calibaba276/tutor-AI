
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import WelcomeStep from '@/components/onboarding/WelcomeStep';
import NameStep from '@/components/onboarding/NameStep';
import EducationStep from '@/components/onboarding/EducationStep';
import LoadingStep from '@/components/onboarding/LoadingStep';
import ContentTypeStep from '@/components/onboarding/ContentTypeStep';
import SubjectStep from '@/components/onboarding/SubjectStep';
import UploadStep from '@/components/onboarding/UploadStep';
import LearningGoalsStep from '@/components/onboarding/LearningGoalsStep';
import ReadyToLearnStep from '@/components/onboarding/ReadyToLearnStep';
import OnboardingHeader from '@/components/onboarding/OnboardingHeader';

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

  const totalSteps = 9;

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

  const handleComplete = (uploadMethod?: string) => {
    const finalData = { ...formData, uploadMethod };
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
      case 5: return formData.contentType !== '';
      case 6: return formData.subjectFocus.trim() !== '';
      case 7: return true; // Upload step
      case 8: return formData.learningGoals.trim() !== '';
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
        return <LoadingStep onComplete={handleNext} />;
      case 5:
        return (
          <ContentTypeStep
            contentType={formData.contentType}
            onContentTypeChange={(type) => updateFormData('contentType', type)}
            onBack={handleBack}
            onNext={handleNext}
          />
        );
      case 6:
        return (
          <SubjectStep
            subjectFocus={formData.subjectFocus}
            onSubjectFocusChange={(subject) => updateFormData('subjectFocus', subject)}
            onBack={handleBack}
            onComplete={() => handleNext()}
          />
        );
      case 7:
        return (
          <UploadStep
            onBack={handleBack}
            onNext={handleNext}
          />
        );
      case 8:
        return (
          <LearningGoalsStep
            learningGoals={formData.learningGoals}
            onLearningGoalsChange={(goals) => updateFormData('learningGoals', goals)}
            onBack={handleBack}
            onNext={handleNext}
          />
        );
      case 9:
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
