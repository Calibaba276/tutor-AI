
import React, { useEffect, useState } from 'react';
import { Sparkles, BookOpen, Brain, Zap } from 'lucide-react';

interface LoadingStepProps {
  onComplete: () => void;
}

// Change this value to control the speed (in milliseconds)
const PERCENTAGE_ANIMATION_DURATION = 2500; // 2.5 seconds

const LoadingStep = ({ onComplete }: LoadingStepProps) => {
  const [percentage, setPercentage] = useState(0);
  const [currentPhase, setCurrentPhase] = useState(0);

  const loadingPhases = [
    { text: "Initializing your learning space...", icon: BookOpen },
    { text: "Preparing AI tutoring system...", icon: Brain },
    { text: "Customizing your experience...", icon: Sparkles },
    { text: "Almost ready to learn...", icon: Zap }
  ];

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
    // Change loading phase based on percentage
    const phaseInterval = setInterval(() => {
      const phase = Math.floor((percentage / 100) * loadingPhases.length);
      setCurrentPhase(Math.min(phase, loadingPhases.length - 1));
    }, 100);

    return () => clearInterval(phaseInterval);
  }, [percentage, loadingPhases.length]);

  useEffect(() => {
    const timer = setTimeout(() => {
      onComplete();
    }, PERCENTAGE_ANIMATION_DURATION);
    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center px-6">
      <div className="max-w-lg mx-auto flex flex-col items-center justify-center space-y-12 py-20">
        
        {/* Main heading with gradient text */}
        <div className="text-center space-y-6 animate-fade-in">
          <div className="relative">
            <h2 className="text-4xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 bg-clip-text text-transparent leading-tight">
              Let's make a Space, shall we?
            </h2>
            {/* Floating sparkles */}
            <div className="absolute -top-4 -right-4">
              <Sparkles className="w-6 h-6 text-yellow-400 animate-bounce delay-300" />
            </div>
            <div className="absolute -bottom-2 -left-2">
              <div className="w-3 h-3 bg-gradient-to-r from-pink-400 to-purple-400 rounded-full animate-pulse delay-700"></div>
            </div>
          </div>
          
          <p className="text-muted-foreground animate-fade-in delay-300 max-w-md leading-relaxed text-lg">
            Creating your personalized learning environment and preparing everything for you...
          </p>
        </div>

        {/* Enhanced progress section */}
        <div className="flex flex-col items-center space-y-8 w-full">
          
          {/* Current phase indicator */}
          <div className="flex items-center space-x-3 animate-fade-in delay-500">
            {React.createElement(loadingPhases[currentPhase].icon, {
              className: "w-5 h-5 text-blue-600 animate-pulse"
            })}
            <span className="text-sm font-medium text-gray-600">
              {loadingPhases[currentPhase].text}
            </span>
          </div>

          {/* Modern progress bar */}
          <div className="w-full max-w-sm space-y-3">
            <div className="relative">
              {/* Background bar */}
              <div className="w-full h-3 bg-gray-200 rounded-full overflow-hidden shadow-inner">
                {/* Animated progress fill */}
                <div 
                  className="h-full bg-gradient-to-r from-blue-500 via-purple-500 to-indigo-500 rounded-full transition-all duration-200 ease-out relative overflow-hidden"
                  style={{ width: `${percentage}%` }}
                >
                  {/* Shimmer effect */}
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-pulse"></div>
                </div>
              </div>
              
              {/* Percentage indicator */}
              <div className="flex justify-between items-center mt-2">
                <span className="text-xs text-gray-500">Progress</span>
                <span className="text-sm font-bold text-blue-600 tabular-nums">
                  {percentage}%
                </span>
              </div>
            </div>
          </div>

          {/* Enhanced loading dots with different animations */}
          <div className="flex items-center justify-center space-x-2">
            <div className="flex space-x-1">
              <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce"></div>
              <div className="w-2 h-2 bg-purple-500 rounded-full animate-bounce delay-75"></div>
              <div className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce delay-150"></div>
              <div className="w-2 h-2 bg-pink-500 rounded-full animate-bounce delay-225"></div>
            </div>
          </div>

          {/* Feature highlights that appear based on progress */}
          <div className="grid grid-cols-3 gap-4 w-full max-w-sm opacity-50">
            <div className={`text-center space-y-2 transition-opacity duration-500 ${percentage > 25 ? 'opacity-100' : 'opacity-30'}`}>
              <div className="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center mx-auto">
                <BookOpen className="w-4 h-4 text-red-600" />
              </div>
              <span className="text-xs text-gray-600">Study Materials</span>
            </div>
            
            <div className={`text-center space-y-2 transition-opacity duration-500 ${percentage > 50 ? 'opacity-100' : 'opacity-30'}`}>
              <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center mx-auto">
                <Brain className="w-4 h-4 text-green-600" />
              </div>
              <span className="text-xs text-gray-600">AI Tutor</span>
            </div>
            
            <div className={`text-center space-y-2 transition-opacity duration-500 ${percentage > 75 ? 'opacity-100' : 'opacity-30'}`}>
              <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center mx-auto">
                <Zap className="w-4 h-4 text-purple-600" />
              </div>
              <span className="text-xs text-gray-600">Smart Learning</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoadingStep;
