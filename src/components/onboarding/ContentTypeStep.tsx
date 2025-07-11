
import React from 'react';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Target, Video, FileText, MessageSquare, Image as ImageIcon } from 'lucide-react';

interface ContentTypeStepProps {
  contentType: string;
  onContentTypeChange: (type: string) => void;
}

const ContentTypeStep = ({ contentType, onContentTypeChange }: ContentTypeStepProps) => {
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
      
      <div className="grid grid-cols-2 gap-4">
        {[
          { value: 'videos', icon: Video, title: 'Videos', desc: 'YouTube, lectures', color: 'red' },
          { value: 'pdfs', icon: FileText, title: 'Documents', desc: 'PDFs, textbooks', color: 'blue' },
          { value: 'text', icon: MessageSquare, title: 'Articles', desc: 'Web content, notes', color: 'green' },
          { value: 'all', icon: ImageIcon, title: 'Everything', desc: 'I\'m flexible', color: 'purple' }
        ].map((option) => (
          <div key={option.value} className="flex flex-col">
            <RadioGroupItem value={option.value} id={option.value} className="sr-only" />
            <Label htmlFor={option.value} className="cursor-pointer">
              <div className={`p-6 border-2 rounded-xl transition-all text-center space-y-3 h-full ${
                contentType === option.value 
                  ? 'border-primary bg-primary/5 shadow-sm' 
                  : 'border-border hover:border-primary/50 hover:bg-primary/5'
              }`}>
                <div className={`w-10 h-10 bg-${option.color}-100 rounded-lg flex items-center justify-center mx-auto`}>
                  <option.icon className={`w-5 h-5 text-${option.color}-600`} />
                </div>
                <div>
                  <div className="font-semibold">{option.title}</div>
                  <div className="text-sm text-muted-foreground">{option.desc}</div>
                </div>
              </div>
            </Label>
          </div>
        ))}
      </div>

      <RadioGroup 
        value={contentType} 
        onValueChange={onContentTypeChange}
        className="sr-only"
      />
    </div>
  );
};

export default ContentTypeStep;
