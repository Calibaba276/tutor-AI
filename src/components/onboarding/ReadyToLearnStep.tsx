
import React from 'react';
import { CheckCircle, Info } from 'lucide-react';

interface ReadyToLearnStepProps {
  onBack: () => void;
  onComplete: (uploadMethod?: string) => void;
}

const ReadyToLearnStep = ({ onBack, onComplete }: ReadyToLearnStepProps) => {
  return (
    <div className="max-w-lg mx-auto space-y-8 py-8">
      <div className="text-center space-y-6">
        <h2 className="text-2xl font-bold text-foreground">Ready to Learn!</h2>
        <p className="text-muted-foreground">Your AI tutor is now personalized</p>
        
        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto">
          <CheckCircle className="w-10 h-10 text-green-600" />
        </div>
        
        <div className="space-y-4">
          <h3 className="text-xl font-semibold text-foreground">You're all set!</h3>
          <p className="text-muted-foreground leading-relaxed">
            I've analyzed your materials and I'm ready to help you learn. I'll only answer 
            questions related to your uploaded content and learning goals.
          </p>
        </div>
        
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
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

      <div className="flex flex-row justify-center items-center gap-12 mt-12">
        <button
          type="button"
          onClick={onBack}
          className="h-10 w-28 py-2 rounded-md bg-gradient-to-r from-gray-100 to-blue-50 hover:from-blue-100 hover:to-blue-200 text-blue-700 font-semibold text-base shadow-md transition-all flex items-center justify-center gap-2 border border-blue-200 hover:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-400"
          tabIndex={0}
          aria-label="Back"
          onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') onBack(); }}
        >
          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
          <span className="tracking-wide">Back</span>
        </button>
        <button
          onClick={() => onComplete('chat')}
          className="h-12 w-48 py-3 rounded-md bg-black hover:bg-gray-800 text-white font-semibold text-lg shadow transition-all focus:outline-none focus:ring-2 focus:ring-gray-500 flex items-center justify-center gap-2"
          tabIndex={0}
          aria-label="Start Learning"
          onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') onComplete('chat'); }}
        >
          Start Learning
          <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
          </svg>
        </button>
      </div>
    </div>
  );
};

export default ReadyToLearnStep;
