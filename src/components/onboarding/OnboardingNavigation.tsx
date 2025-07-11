
import React from 'react';
import { Button } from '@/components/ui/button';
import { ArrowLeft, ArrowRight } from 'lucide-react';

interface OnboardingNavigationProps {
  step: number;
  totalSteps: number;
  isStepValid: boolean;
  onBack: () => void;
  onNext: () => void;
}

const OnboardingNavigation = ({ step, totalSteps, isStepValid, onBack, onNext }: OnboardingNavigationProps) => {
  if (step === totalSteps) return null;

  return (
    <div className="sticky bottom-0 bg-background/80 backdrop-blur-sm border-t border-border">
      <div className="max-w-4xl mx-auto px-6 py-4">
        <div className="flex justify-between">
          <Button
            onClick={onBack}
            variant="outline"
            disabled={step === 1}
            className="flex items-center px-6"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>

          <Button
            onClick={onNext}
            disabled={!isStepValid}
            className="flex items-center px-6"
          >
            {step === 1 ? "Let's Start" : "Continue"}
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </div>
      </div>
    </div>
  );
};

export default OnboardingNavigation;
