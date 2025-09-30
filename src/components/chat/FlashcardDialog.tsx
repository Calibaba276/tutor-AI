import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';


interface FlashcardDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreateSet: (data: FlashcardSetData) => void;
}

export interface FlashcardSetData {
  numberOfFlashcards: number;
  topics: string;
  focusArea: string;
}

const FlashcardDialog: React.FC<FlashcardDialogProps> = ({
  open,
  onOpenChange,
  onCreateSet
}) => {
  const [numberOfFlashcards, setNumberOfFlashcards] = useState<string>('10');
  const [topics, setTopics] = useState<string>('');
  const [focusArea, setFocusArea] = useState<string>('');

  const handleCreateSet = () => {
    const flashcardData: FlashcardSetData = {
      numberOfFlashcards: parseInt(numberOfFlashcards) || 10,
      topics: topics.trim(),
      focusArea: focusArea.trim()
    };
    
    onCreateSet(flashcardData);
    onOpenChange(false);
    
    // Reset form
    setNumberOfFlashcards('10');
    setTopics('');
    setFocusArea('');
  };

  const handleCancel = () => {
    onOpenChange(false);
    // Reset form
    setNumberOfFlashcards('10');
    setTopics('');
    setFocusArea('');
  };

  const isValid = numberOfFlashcards && parseInt(numberOfFlashcards) > 0;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-lg font-semibold">Create Flashcard Set</DialogTitle>
          <p className="text-sm text-gray-600 mt-2">
            Select specific concepts and customize your flashcard set
          </p>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Number of flashcards */}
          <div className="space-y-2">
            <Label htmlFor="numberOfFlashcards" className="text-sm font-medium">
              Number of flashcards <span className="text-red-500">*</span>
            </Label>
            <Input
              id="numberOfFlashcards"
              type="number"
              placeholder="e.g., 10"
              value={numberOfFlashcards}
              onChange={(e) => setNumberOfFlashcards(e.target.value)}
              min="1"
              max="100"
              className="w-full"
            />
          </div>

          {/* Select topics */}
          <div className="space-y-2">
            <Label htmlFor="topics" className="text-sm font-medium">
              Select topics
            </Label>
            <Input
              id="topics"
              placeholder="Optional: Select concepts to focus on"
              value={topics}
              onChange={(e) => setTopics(e.target.value)}
              className="w-full"
            />
          </div>

          {/* Focus area */}
          <div className="space-y-2">
            <Label htmlFor="focusArea" className="text-sm font-medium">
              What should the flashcard focus on?
            </Label>
            <Textarea
              id="focusArea"
              placeholder="Focus on the parts that are about..."
              value={focusArea}
              onChange={(e) => setFocusArea(e.target.value)}
              rows={3}
              className="w-full resize-none"
            />
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex justify-end space-x-2 pt-4">
          <Button
            variant="outline"
            onClick={handleCancel}
            className="px-6"
          >
            Cancel
          </Button>
          <Button
            onClick={handleCreateSet}
            disabled={!isValid}
            className="px-6 bg-blue-600 text-white hover:bg-blue-700 disabled:bg-gray-300"
          >
            Create Set
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default FlashcardDialog;