
import React from 'react';
import { Check, Circle } from 'lucide-react';

interface OnboardingHeaderProps {
  step: number;
  totalSteps: number;
  dense?: boolean; // reduce top/bottom padding when true
}

const OnboardingHeader = ({ step, totalSteps, dense = false }: OnboardingHeaderProps) => {
  return (
    <div className="sticky top-0 bg-background/80 backdrop-blur-sm border-b border-border z-10">
      <div className={`max-w-2xl mx-auto px-6 ${dense ? 'py-4' : 'py-8'}`}>
        {/* Step-based progress indicator */}
        <div className="flex items-center justify-center">
          {Array.from({ length: totalSteps }, (_, index) => {
            const stepNumber = index + 1;
            const isCompleted = stepNumber < step;
            const isCurrent = stepNumber === step;
            
            return (
              <div key={stepNumber} className="flex items-center">
                {/* Step circle */}
                <div
                  className={`w-3 h-3 rounded-full transition-all duration-300 ${
                    isCompleted
                      ? 'bg-blue-600'
                      : isCurrent
                      ? 'bg-blue-600'
                      : 'bg-gray-200'
                  }`}
                />
                
                {/* Connecting line */}
                {index < totalSteps - 1 && (
                  <div
                    className={`w-16 h-0.5 transition-colors duration-300 ${
                      stepNumber < step
                        ? 'bg-blue-600'
                        : 'bg-gray-200'
                    }`}
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default OnboardingHeader;
