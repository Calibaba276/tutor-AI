
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import WelcomeStep from '@/components/onboarding/WelcomeStep';
import NameStep from '@/components/onboarding/NameStep';
import EducationStep from '@/components/onboarding/EducationStep';
import ContentTypeStep from '@/components/onboarding/ContentTypeStep';
import SubjectStep from '@/components/onboarding/SubjectStep';
import OnboardingHeader from '@/components/onboarding/OnboardingHeader';
import OnboardingNavigation from '@/components/onboarding/OnboardingNavigation';

export interface OnboardingData {
  name: string;
  educationLevel: string;
  contentType: string;
  subjectFocus: string;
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
    subjectFocus: ''
  });

  const totalSteps = 5;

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
      case 4: return formData.contentType !== '';
      case 5: return formData.subjectFocus.trim() !== '';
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
            onComplete={handleComplete}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <OnboardingHeader step={step} totalSteps={totalSteps} />

      <div className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="w-full">
          {renderStep()}
        </div>
      </div>

    </div>
  );
};

export default OnboardingPage;
