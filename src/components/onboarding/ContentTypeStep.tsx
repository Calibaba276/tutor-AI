
import React from 'react';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Target, Video, FileText, MessageSquare, Image as ImageIcon } from 'lucide-react';

interface ContentTypeStepProps {
  contentType: string;
  onContentTypeChange: (type: string) => void;
  onBack: () => void;
  onNext: () => void;
}

const ContentTypeStep = ({ contentType, onContentTypeChange, onBack, onNext }: ContentTypeStepProps) => {
  const COLOR_MAP: Record<string, { bg: string; text: string; border: string; hoverBorder: string; hoverBg: string }> = {
    red:    { bg: 'bg-red-50',    text: 'text-red-600',    border: 'border-red-600',    hoverBorder: 'hover:border-red-600',    hoverBg: 'hover:bg-red-50' },
    blue:   { bg: 'bg-blue-50',   text: 'text-blue-600',   border: 'border-blue-600',   hoverBorder: 'hover:border-blue-600',   hoverBg: 'hover:bg-blue-50' },
    green:  { bg: 'bg-green-50',  text: 'text-green-600',  border: 'border-green-600',  hoverBorder: 'hover:border-green-600',  hoverBg: 'hover:bg-green-50' },
    purple: { bg: 'bg-purple-50', text: 'text-purple-600', border: 'border-purple-600', hoverBorder: 'hover:border-purple-600', hoverBg: 'hover:bg-purple-50' },
  };
  const isValid = !!contentType;
  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <div className="text-center space-y-4">
        <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center mx-auto">
          <Target className="w-6 h-6 text-green-600" />
        </div>
        <div className="space-y-2">
          <h2 className="text-2xl font-bold text-foreground">What's your preferred learning style?</h2>
          <p className="text-muted-foreground">Choose how you like to consume content</p>
        </div>
      </div>
      
      <RadioGroup 
        value={contentType} 
        onValueChange={onContentTypeChange}
        className="grid grid-cols-2 gap-4"
      >
        {[
          { value: 'videos', icon: Video, title: 'Videos', desc: 'YouTube, lectures', color: 'red' },
          { value: 'pdfs', icon: FileText, title: 'Documents', desc: 'PDFs, textbooks', color: 'blue' },
          { value: 'text', icon: MessageSquare, title: 'Articles', desc: 'Web content, notes', color: 'green' },
          { value: 'all', icon: ImageIcon, title: 'Everything', desc: "I'm flexible", color: 'purple' }
        ].map((option) => (
          <div key={option.value} className="flex flex-col">
            <RadioGroupItem value={option.value} id={option.value} className="sr-only" />
            <Label htmlFor={option.value} className="cursor-pointer">
              {(() => {
                const c = COLOR_MAP[option.color];
                const selected = contentType === option.value;
                const containerClass = `p-6 border-2 rounded-xl transition-all text-center space-y-3 h-full ${
                  selected ? `${c.border} ${c.bg} shadow-sm` : `border-border ${c.hoverBorder} ${c.hoverBg}`
                }`;
                return (
                  <div className={containerClass}>
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center mx-auto ${c.bg}`}>
                      <option.icon className={`w-5 h-5 ${c.text}`} />
                    </div>
                    <div>
                      <div className="font-semibold">{option.title}</div>
                      <div className="text-sm text-muted-foreground">{option.desc}</div>
                    </div>
                  </div>
                );
              })()}
            </Label>
          </div>
        ))}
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
          disabled={!isValid}
          aria-disabled={!isValid}
          className="h-12 w-48 py-3 rounded-md bg-blue-600 hover:bg-blue-700 text-white font-semibold text-lg shadow transition-all focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
          tabIndex={0}
          aria-label="Next"
          onKeyDown={e => { if ((e.key === 'Enter' || e.key === ' ') && isValid) onNext(); }}
        >
          Next
        </button>
      </div>
    </div>
  );
};

export default ContentTypeStep;
