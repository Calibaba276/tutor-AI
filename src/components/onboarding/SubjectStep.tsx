
import React from 'react';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Sparkles } from 'lucide-react';

interface SubjectStepProps {
  subjectFocus: string;
  onSubjectFocusChange: (subject: string) => void;
  onComplete: () => void;
  onBack: () => void;
}

const SubjectStep = ({ subjectFocus, onSubjectFocusChange, onComplete, onBack }: SubjectStepProps) => {
  return (
    <div className="max-w-lg mx-auto space-y-8">
      <div className="text-center space-y-4">
        <div className="w-12 h-12 bg-yellow-100 rounded-xl flex items-center justify-center mx-auto">
          <Sparkles className="w-6 h-6 text-yellow-600" />
        </div>
        <div className="space-y-2">
          <h2 className="text-2xl font-bold text-foreground">What subjects are you studying?</h2>
          <p className="text-muted-foreground">Tell us your focus areas so we can help better</p>
        </div>
      </div>
      
      <div className="space-y-2">
        <Label htmlFor="subjectFocus" className="text-sm font-medium">Subjects or topics</Label>
        <Textarea
          id="subjectFocus"
          value={subjectFocus}
          onChange={(e) => onSubjectFocusChange(e.target.value)}
          placeholder="e.g., Mathematics, Biology, Computer Science, History..."
          className="min-h-[100px] resize-none"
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
          onClick={onComplete}
          disabled={!subjectFocus.trim()}
          className="h-12 w-48 py-3 rounded-md bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-semibold text-lg shadow transition-all focus:outline-none focus:ring-2 focus:ring-blue-500"
          tabIndex={0}
          aria-label="Next"
          onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') onComplete(); }}
        >
          Next
        </button>
      </div>
    </div>
  );
};

export default SubjectStep;
