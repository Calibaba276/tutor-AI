
import React from 'react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Sparkles, Upload, Link, Youtube, MessageSquare } from 'lucide-react';

interface SubjectStepProps {
  subjectFocus: string;
  onSubjectFocusChange: (subject: string) => void;
  onComplete: (uploadMethod?: string) => void;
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
      
      <div className="space-y-6">
        <div className="text-center">
          <h3 className="text-lg font-semibold text-foreground mb-4">How would you like to start?</h3>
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
          <div className="flex flex-row gap-4">
            {[
              { method: 'upload', icon: Upload, title: 'Upload Files', desc: 'PDFs, images', color: 'bg-blue-50 hover:bg-blue-100 text-blue-700' },
              { method: 'link', icon: Link, title: 'Add Link', desc: 'Web articles', color: 'bg-green-50 hover:bg-green-100 text-green-700' },
              { method: 'youtube', icon: Youtube, title: 'YouTube Video', desc: 'Video content', color: 'bg-red-50 hover:bg-red-100 text-red-700' },
              { method: 'chat', icon: MessageSquare, title: 'Just Chat', desc: 'Ask questions', color: 'bg-purple-50 hover:bg-purple-100 text-purple-700' }
            ].map((option) => (
              <Button
                key={option.method}
                onClick={() => onComplete(option.method)}
                className={`h-auto p-4 flex flex-col items-center space-y-2 ${option.color} border-0 transition-all`}
                variant="outline"
              >
                <option.icon className="w-5 h-5" />
                <div className="text-center">
                  <div className="font-medium text-sm">{option.title}</div>
                  <div className="text-xs opacity-75">{option.desc}</div>
                </div>
              </Button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SubjectStep;
