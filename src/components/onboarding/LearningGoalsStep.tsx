
import React from 'react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Target } from 'lucide-react';

interface LearningGoalsStepProps {
  learningGoals: string;
  onLearningGoalsChange: (goals: string) => void;
  onBack: () => void;
  onNext: () => void;
}

const LearningGoalsStep = ({ learningGoals, onLearningGoalsChange, onBack, onNext }: LearningGoalsStepProps) => {
  return (
    <div className="max-w-lg mx-auto space-y-8">
      <div className="text-center space-y-4">
        <h2 className="text-2xl font-bold text-foreground">Set Learning Goals</h2>
        <p className="text-muted-foreground">Tell us what you want to achieve</p>
      </div>
      
      <div className="space-y-4">
        <div className="flex items-center gap-2 text-primary font-medium">
          <Target className="w-5 h-5" />
          <span>What are your learning goals?</span>
        </div>
        
        <div className="space-y-2">
          <Textarea
            value={learningGoals}
            onChange={(e) => onLearningGoalsChange(e.target.value)}
            placeholder="e.g., I want to understand calculus concepts, prepare for my biology exam, learn about machine learning..."
            className="min-h-[120px] resize-none border-2 focus:border-primary"
            autoFocus
          />
          <p className="text-sm text-muted-foreground">
            This helps me tailor my responses to your specific learning objectives.
          </p>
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
          onClick={onNext}
          disabled={!learningGoals.trim()}
          className="h-12 w-48 py-3 rounded-md bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-semibold text-lg shadow transition-all focus:outline-none focus:ring-2 focus:ring-blue-500"
          tabIndex={0}
          aria-label="Next"
          onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') onNext(); }}
        >
          Next
        </button>
      </div>
    </div>
  );
};

export default LearningGoalsStep;
