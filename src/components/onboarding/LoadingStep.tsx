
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
    <div className="max-w-lg mx-auto flex flex-col items-center justify-center space-y-8 py-16">
      <div className="relative">
        <div className="w-20 h-20 bg-gradient-to-br from-purple-500 via-blue-500 to-indigo-600 rounded-full flex items-center justify-center animate-pulse">
          <Sparkles className="w-10 h-10 text-white animate-spin" />
        </div>
        <div className="absolute -top-1 -right-1 w-6 h-6 bg-yellow-400 rounded-full animate-bounce delay-300"></div>
        <div className="absolute -bottom-1 -left-1 w-4 h-4 bg-green-400 rounded-full animate-bounce delay-500"></div>
      </div>
      
      <div className="text-center space-y-4">
        <h2 className="text-3xl font-bold text-foreground animate-fade-in">
          Let's make a Space, shall we?
        </h2>
        <p className="text-muted-foreground animate-fade-in delay-300">
          Setting up your personalized learning environment...
        </p>
      </div>

      <div className="flex items-center space-x-2">
        <Loader2 className="w-5 h-5 animate-spin text-primary" />
        <div className="flex space-x-1">
          <div className="w-2 h-2 bg-primary rounded-full animate-bounce"></div>
          <div className="w-2 h-2 bg-primary rounded-full animate-bounce delay-100"></div>
          <div className="w-2 h-2 bg-primary rounded-full animate-bounce delay-200"></div>
        </div>
      </div>
    </div>
  );
};

export default LoadingStep;
