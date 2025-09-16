
import React, { useEffect } from 'react';
import { CheckCircle, Info } from 'lucide-react';
import confetti from 'canvas-confetti';

interface ReadyToLearnStepProps {
  onBack: () => void;
  onStart: () => void; // navigate directly to Chat
}

const ReadyToLearnStep = ({ onBack, onStart }: ReadyToLearnStepProps) => {
  // Trigger confetti effect when component mounts
  useEffect(() => {
    const fireConfetti = () => {
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6']
      });
    };

    // Small delay to ensure the component is fully rendered
    const timer = setTimeout(fireConfetti, 100);
    
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="max-w-lg mx-auto min-h-[70vh] flex flex-col justify-between py-6">
      <div className="text-center space-y-4">
        <h2 className="text-2xl font-bold text-foreground">Ready to Learn!</h2>
        <p className="text-muted-foreground">Your AI tutor is now personalized</p>
        
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto">
          <CheckCircle className="w-8 h-8 text-green-600" />
        </div>
        
        <div className="space-y-3">
          <h3 className="text-xl font-semibold text-foreground">You're all set!</h3>
          <p className="text-muted-foreground leading-relaxed">
            I've analyzed your materials and I'm ready to help you learn. I'll only answer 
            questions related to your uploaded content and learning goals.
          </p>
        </div>
        
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
          <div className="flex items-start gap-3">
            <Info className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
            <div className="text-left">
              <p className="font-medium text-blue-900">Remember:</p>
              <p className="text-sm text-blue-700">
                I'll focus exclusively on your materials. Questions outside this scope won't receive answers.
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-row justify-center items-center gap-6 mt-6">
        <button
          onClick={onStart}
          className="h-12 w-48 py-3 rounded-md bg-blue-600 hover:bg-blue-700 text-white font-semibold text-lg shadow transition-all focus:outline-none focus:ring-2 focus:ring-blue-500"
          tabIndex={0}
          aria-label="Start Learning"
          onKeyDown={e => { if ((e.key === 'Enter' || e.key === ' ')) { onStart(); } }}
        >
          <span>Start Learning</span>
          <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
          </svg>
        </button>
      </div>
    </div>
  );
};

export default ReadyToLearnStep;
