
import React from 'react';
import { Progress } from '@/components/ui/progress';

interface OnboardingHeaderProps {
  step: number;
  totalSteps: number;
}

const OnboardingHeader = ({ step, totalSteps }: OnboardingHeaderProps) => {
  const progress = (step / totalSteps) * 100;

  return (
    <div className="sticky top-0 bg-background/80 backdrop-blur-sm border-b border-border z-10">
      <div className="max-w-4xl mx-auto px-6 py-4">
        <div className="flex items-center justify-between mb-4">
          <div className="text-sm text-muted-foreground">
            Step {step} of {totalSteps}
          </div>
          <div className="text-sm font-medium text-foreground">
            {Math.round(progress)}% complete
          </div>
        </div>
        <Progress value={progress} className="h-2" />
      </div>
    </div>
  );
};

export default OnboardingHeader;
