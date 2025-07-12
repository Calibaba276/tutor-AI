
import React from 'react';
import { Check, Circle } from 'lucide-react';

interface OnboardingHeaderProps {
  step: number;
  totalSteps: number;
}

const OnboardingHeader = ({ step, totalSteps }: OnboardingHeaderProps) => {
  const stepLabels = [
    'Welcome',
    'Name', 
    'Education',
    'Loading',
    'Content',
    'Subject',
    'Upload',
    'Goals',
    'Ready'
  ];

  return (
    <div className="sticky top-0 bg-background/80 backdrop-blur-sm border-b border-border z-10">
      <div className="max-w-4xl mx-auto px-6 py-6">
        <div className="flex items-center justify-between mb-4">
          <div className="text-sm text-muted-foreground">
            Step {step} of {totalSteps}
          </div>
          <div className="text-sm font-medium text-foreground">
            {Math.round((step / totalSteps) * 100)}% complete
          </div>
        </div>
        
        {/* Step-based progress indicator */}
        <div className="flex items-center justify-between">
          {stepLabels.slice(0, totalSteps).map((label, index) => {
            const stepNumber = index + 1;
            const isCompleted = stepNumber < step;
            const isCurrent = stepNumber === step;
            const isUpcoming = stepNumber > step;
            
            return (
              <div key={stepNumber} className="flex items-center">
                {/* Step circle */}
                <div className="flex flex-col items-center">
                  <div
                    className={`w-10 h-10 rounded-full border-2 flex items-center justify-center transition-all duration-300 ${
                      isCompleted
                        ? 'bg-blue-600 border-blue-600 text-white'
                        : isCurrent
                        ? 'border-blue-600 bg-white text-blue-600 shadow-md'
                        : 'border-gray-300 bg-gray-100 text-gray-400'
                    }`}
                  >
                    {isCompleted ? (
                      <Check className="w-5 h-5" />
                    ) : isCurrent ? (
                      <Circle className="w-4 h-4 fill-current" />
                    ) : (
                      <span className="text-sm font-medium">{stepNumber}</span>
                    )}
                  </div>
                  <span
                    className={`text-xs mt-2 font-medium transition-colors duration-300 ${
                      isCompleted || isCurrent
                        ? 'text-blue-600'
                        : 'text-gray-400'
                    }`}
                  >
                    {label}
                  </span>
                </div>
                
                {/* Connecting line */}
                {index < totalSteps - 1 && (
                  <div
                    className={`flex-1 h-0.5 mx-4 transition-colors duration-300 ${
                      stepNumber < step
                        ? 'bg-blue-600'
                        : 'bg-gray-300'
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
