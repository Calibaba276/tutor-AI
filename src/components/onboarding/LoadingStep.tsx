
import React, { useEffect } from 'react';
import { Loader2, Sparkles } from 'lucide-react';

interface LoadingStepProps {
  onComplete: () => void;
}

const LoadingStep = ({ onComplete }: LoadingStepProps) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onComplete();
    }, 2500); // 2.5 second delay

    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <div className="max-w-lg mx-auto flex flex-col items-center justify-center space-y-12 py-20">
      {/* Combined Progress Indicators */}
      <div className="relative">
        {/* Outer rotating ring */}
        <div className="w-24 h-24 border-4 border-gray-200 rounded-full animate-spin">
          <div className="w-full h-full border-4 border-transparent border-t-blue-600 rounded-full"></div>
        </div>
        
        {/* Inner pulsing circle */}
        <div className="absolute inset-4 w-16 h-16 bg-gradient-to-br from-blue-500 via-purple-500 to-indigo-600 rounded-full flex items-center justify-center animate-pulse">
          <Sparkles className="w-8 h-8 text-white animate-pulse" />
        </div>
        
        {/* Floating dots */}
        <div className="absolute -top-2 -right-2 w-4 h-4 bg-blue-400 rounded-full animate-bounce delay-300"></div>
        <div className="absolute -bottom-2 -left-2 w-3 h-3 bg-purple-400 rounded-full animate-bounce delay-500"></div>
      </div>
      
      <div className="text-center space-y-6">
        <h2 className="text-3xl font-bold text-foreground animate-fade-in">
          Let's make a Space, shall we?
        </h2>
        <p className="text-muted-foreground animate-fade-in delay-300 max-w-md leading-relaxed">
          Creating your personalized learning environment and preparing everything for you...
        </p>
      </div>

      {/* Progress percentage with circular indicator */}
      <div className="flex flex-col items-center space-y-4">
        <div className="relative w-20 h-20">
          {/* Background circle */}
          <svg className="w-20 h-20 transform -rotate-90" viewBox="0 0 36 36">
            <path
              className="text-gray-200"
              stroke="currentColor"
              strokeWidth="2"
              fill="none"
              d="M18 2.0845
                a 15.9155 15.9155 0 0 1 0 31.831
                a 15.9155 15.9155 0 0 1 0 -31.831"
            />
            {/* Animated progress circle */}
            <path
              className="text-blue-600"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              fill="none"
              strokeDasharray="75, 100"
              d="M18 2.0845
                a 15.9155 15.9155 0 0 1 0 31.831
                a 15.9155 15.9155 0 0 1 0 -31.831"
            >
              <animate
                attributeName="stroke-dasharray"
                dur="2.5s"
                values="0,100;75,100"
                fill="freeze"
              />
            </path>
          </svg>
          
          {/* Percentage text */}
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-sm font-bold text-blue-600">75%</span>
          </div>
        </div>
        
        {/* Loading dots */}
        <div className="flex items-center space-x-1">
          <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce"></div>
          <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce delay-100"></div>
          <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce delay-200"></div>
        </div>
      </div>
    </div>
  );
};

export default LoadingStep;
