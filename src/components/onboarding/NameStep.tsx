
import React from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { BookOpen } from 'lucide-react';

interface NameStepProps {
  name: string;
  onNameChange: (name: string) => void;
  onBack: () => void;
  onNext: () => void;
}

const NameStep = ({ name, onNameChange, onBack, onNext }: NameStepProps) => {
  const isNameValid = /^[A-Za-z0-9]{3,}$/.test(name);
  return (
    <div className="max-w-md mx-auto space-y-8 relative pb-16">
      <div className="text-center space-y-4">
        <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center mx-auto">
          <BookOpen className="w-6 h-6 text-blue-600" />
        </div>
        <div className="space-y-2">
          <h2 className="text-2xl font-bold text-foreground">What should we call you?</h2>
          <p className="text-muted-foreground">This helps us personalize your experience</p>
        </div>
      </div>
      
      <div className="space-y-2">
        <Label htmlFor="name" className="text-sm font-medium">Your name</Label>
        <Input
          id="name"
          value={name}
          onChange={(e) => onNameChange(e.target.value)}
          placeholder="Enter your name"
          className="h-12 text-base"
          autoFocus
        />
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
          className={`h-12 w-48 py-3 rounded-md font-semibold text-lg shadow transition-all focus:outline-none focus:ring-2 focus:ring-blue-500 ${isNameValid ? 'bg-blue-600 hover:bg-blue-700 text-white' : 'bg-gray-300 text-gray-400 cursor-not-allowed'}`}
          tabIndex={0}
          aria-label="Next"
          onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') isNameValid && onNext(); }}
          disabled={!isNameValid}
        >
          Next
        </button>
      </div>
    </div>
  );
};

export default NameStep;
