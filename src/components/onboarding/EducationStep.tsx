
import React from 'react';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { GraduationCap } from 'lucide-react';

interface EducationStepProps {
  educationLevel: string;
  onEducationLevelChange: (level: string) => void;
}

const EducationStep = ({ educationLevel, onEducationLevelChange }: EducationStepProps) => {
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
        <div className={`flex items-center space-x-4 p-4 border-2 rounded-xl cursor-pointer transition-all ${
          educationLevel === 'secondary' 
            ? 'border-primary bg-primary/5' 
            : 'border-border hover:border-primary/50 hover:bg-primary/5'
        }`}>
          <RadioGroupItem value="secondary" id="secondary" />
          <Label htmlFor="secondary" className="flex-1 cursor-pointer">
            <div className="font-semibold">Secondary School</div>
            <div className="text-sm text-muted-foreground">High school, A-levels, GCSE</div>
          </Label>
        </div>
        
        <div className={`flex items-center space-x-4 p-4 border-2 rounded-xl cursor-pointer transition-all ${
          educationLevel === 'university' 
            ? 'border-primary bg-primary/5' 
            : 'border-border hover:border-primary/50 hover:bg-primary/5'
        }`}>
          <RadioGroupItem value="university" id="university" />
          <Label htmlFor="university" className="flex-1 cursor-pointer">
            <div className="font-semibold">University</div>
            <div className="text-sm text-muted-foreground">Bachelor's, Master's, PhD</div>
          </Label>
        </div>
        
        <div className={`flex items-center space-x-4 p-4 border-2 rounded-xl cursor-pointer transition-all ${
          educationLevel === 'other' 
            ? 'border-primary bg-primary/5' 
            : 'border-border hover:border-primary/50 hover:bg-primary/5'
        }`}>
          <RadioGroupItem value="other" id="other" />
          <Label htmlFor="other" className="flex-1 cursor-pointer">
            <div className="font-semibold">Other</div>
            <div className="text-sm text-muted-foreground">Professional courses, self-study</div>
          </Label>
        </div>
      </RadioGroup>
    </div>
  );
};

export default EducationStep;
