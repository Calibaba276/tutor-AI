import React from 'react';
import { Button } from '@/components/ui/button';
import { MessageSquare, HelpCircle, Brain, BookOpen } from 'lucide-react';

interface HighlightToolbarProps {
  position: { x: number; y: number };
  onAction: (action: 'explain' | 'chat' | 'quiz' | 'flashcards') => void;
  onClose: () => void;
}

export default function HighlightToolbar({ position, onAction, onClose }: HighlightToolbarProps) {
  const handleAction = (action: 'explain' | 'chat' | 'quiz' | 'flashcards') => {
    onAction(action);
    onClose();
  };

  return (
    <>
      {/* Invisible overlay to detect clicks outside */}
      <div 
        className="fixed inset-0 z-40"
        onClick={onClose}
      />
      
      {/* Floating Toolbar */}
      <div
        className="fixed z-50 bg-white rounded-lg shadow-lg border border-gray-200 p-2 flex items-center gap-2"
        style={{
          left: `${position.x}px`,
          top: `${position.y}px`,
          transform: 'translateY(-100%) translateY(-8px)', // Position above the selection
        }}
      >
        <Button
          variant="ghost"
          size="sm"
          className="flex items-center gap-2 hover:bg-blue-50 hover:text-blue-600"
          onClick={() => handleAction('explain')}
        >
          <BookOpen className="h-4 w-4" />
          <span className="text-sm">Explain</span>
        </Button>

        <div className="w-px h-6 bg-gray-200" />

        <Button
          variant="ghost"
          size="sm"
          className="flex items-center gap-2 hover:bg-green-50 hover:text-green-600"
          onClick={() => handleAction('chat')}
        >
          <MessageSquare className="h-4 w-4" />
          <span className="text-sm">Chat</span>
        </Button>

        <div className="w-px h-6 bg-gray-200" />

        <Button
          variant="ghost"
          size="sm"
          className="flex items-center gap-2 hover:bg-purple-50 hover:text-purple-600"
          onClick={() => handleAction('quiz')}
        >
          <HelpCircle className="h-4 w-4" />
          <span className="text-sm">Quiz</span>
        </Button>

        <div className="w-px h-6 bg-gray-200" />

        <Button
          variant="ghost"
          size="sm"
          className="flex items-center gap-2 hover:bg-orange-50 hover:text-orange-600"
          onClick={() => handleAction('flashcards')}
        >
          <Brain className="h-4 w-4" />
          <span className="text-sm">Flashcards</span>
        </Button>
      </div>
    </>
  );
}
