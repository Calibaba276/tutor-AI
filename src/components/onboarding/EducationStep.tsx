
import React from 'react';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { GraduationCap } from 'lucide-react';

interface EducationStepProps {
  educationLevel: string;
  onEducationLevelChange: (level: string) => void;
  onBack: () => void;
  onNext: () => void;
}

const EducationStep = ({ educationLevel, onEducationLevelChange, onBack, onNext }: EducationStepProps) => {
  return (
    <div className="max-w-lg mx-auto space-y-8">
      <div className="text-center space-y-4">
        <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center mx-auto">
          <GraduationCap className="w-6 h-6 text-purple-600" />
        </div>
        <div className="space-y-2">
          <h2 className="text-2xl font-bold text-foreground">What's your education level?</h2>
          <p className="text-muted-foreground">This helps us match content to your needs</p>
        </div>
      </div>
      
      <RadioGroup 
        value={educationLevel} 
        onValueChange={onEducationLevelChange}
        className="space-y-3"
      >
        <div
          className={`flex items-center space-x-4 p-4 border-2 rounded-xl cursor-pointer transition-all ${
            educationLevel === 'secondary' 
              ? 'border-primary bg-primary/5' 
              : 'border-border hover:border-primary/50 hover:bg-primary/5'
          }`}
          onClick={() => onEducationLevelChange('secondary')}
          tabIndex={0}
          aria-label="Secondary School"
          onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') onEducationLevelChange('secondary'); }}
          role="button"
        >
          <RadioGroupItem value="secondary" id="secondary" />
          <Label htmlFor="secondary" className="flex-1 cursor-pointer">
            <div className="font-semibold">Secondary School</div>
            <div className="text-sm text-muted-foreground">High school, A-levels, GCSE</div>
          </Label>
        </div>
        
        <div
          className={`flex items-center space-x-4 p-4 border-2 rounded-xl cursor-pointer transition-all ${
            educationLevel === 'university' 
              ? 'border-primary bg-primary/5' 
              : 'border-border hover:border-primary/50 hover:bg-primary/5'
          }`}
          onClick={() => onEducationLevelChange('university')}
          tabIndex={0}
          aria-label="University"
          onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') onEducationLevelChange('university'); }}
          role="button"
        >
          <RadioGroupItem value="university" id="university" />
          <Label htmlFor="university" className="flex-1 cursor-pointer">
            <div className="font-semibold">University</div>
            <div className="text-sm text-muted-foreground">Bachelor's, Master's, PhD</div>
          </Label>
        </div>
        
        <div
          className={`flex items-center space-x-4 p-4 border-2 rounded-xl cursor-pointer transition-all ${
            educationLevel === 'other' 
              ? 'border-primary bg-primary/5' 
              : 'border-border hover:border-primary/50 hover:bg-primary/5'
          }`}
          onClick={() => onEducationLevelChange('other')}
          tabIndex={0}
          aria-label="Other"
          onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') onEducationLevelChange('other'); }}
          role="button"
        >
          <RadioGroupItem value="other" id="other" />
          <Label htmlFor="other" className="flex-1 cursor-pointer">
            <div className="font-semibold">Other</div>
            <div className="text-sm text-muted-foreground">Professional courses, self-study</div>
          </Label>
        </div>
      </RadioGroup>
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
          className="h-12 w-48 py-3 rounded-md bg-blue-600 hover:bg-blue-700 text-white font-semibold text-lg shadow transition-all focus:outline-none focus:ring-2 focus:ring-blue-500"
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

export default EducationStep;
