
import React from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { BookOpen } from 'lucide-react';

interface NameStepProps {
  name: string;
  onNameChange: (name: string) => void;
}

const NameStep = ({ name, onNameChange }: NameStepProps) => {
  return (
    <div className="max-w-md mx-auto space-y-8">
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
    </div>
  );
};

export default NameStep;
