
import React, { useEffect, useState } from 'react';
import logoPng from '@/images/tutor-ai.png';
import { AIService } from '@/lib/aiService';
// Header is rendered by the parent Onboarding page for consistency across steps

interface LoadingStepProps {
  onComplete: () => void;
  learningGoals: string;
}

// Change this value to control the speed (in milliseconds)
const PERCENTAGE_ANIMATION_DURATION = 2500; // 2.5 seconds

const LoadingStep = ({ onComplete, learningGoals }: LoadingStepProps) => {
  const [percentage, setPercentage] = useState(0);

  useEffect(() => {
    // Animate percentage from 0 to 100
    let start = 0;
    const intervalMs = 20; // update every 20ms for smoothness
    const steps = Math.ceil(PERCENTAGE_ANIMATION_DURATION / intervalMs);
    const increment = 100 / steps;
    const interval = setInterval(() => {
      start += increment;
      setPercentage(prev => {
        const next = Math.min(100, Math.round(start));
        return next;
      });
      if (start >= 100) {
        clearInterval(interval);
      }
    }, intervalMs);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    let isCancelled = false;

    const prepPromise = AIService
      .searchUploadedDocuments(learningGoals || 'overview')
      .catch(() => {
        // Non-blocking: ignore errors, still allow progression after minimum duration
      });
    const delayPromise = new Promise<void>((resolve) => {
      const t = setTimeout(() => resolve(), PERCENTAGE_ANIMATION_DURATION);
      // Cleanup in case component unmounts early
      return () => clearTimeout(t);
    });

    Promise.allSettled([prepPromise, delayPromise])
      .then(() => {
        if (!isCancelled) {
          onComplete();
        }
      });

    return () => {
      isCancelled = true;
    };
  }, [learningGoals, onComplete]);

  return (
    <div className="w-full">
      <div className="max-w-lg mx-auto flex flex-col items-center justify-center space-y-12 py-12">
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
                strokeDasharray="0, 100"
                d="M18 2.0845
                  a 15.9155 15.9155 0 0 1 0 31.831
                  a 15.9155 15.9155 0 0 1 0 -31.831"
              >
                <animate
                  attributeName="stroke-dasharray"
                  dur="2.5s"
                  values="0,100;100,100"
                  fill="freeze"
                />
              </path>
            </svg>
            
            {/* Percentage text */}
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-sm font-bold text-blue-600">
                {percentage}%
              </span>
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
    </div>
  );
};

export default LoadingStep;
