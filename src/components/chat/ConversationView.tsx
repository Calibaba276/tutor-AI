import React from 'react';
import { Button } from '@/components/ui/button';

interface StartingMenuItem {
  id: number;
  title: string;
  icon: string;
  bgColor: string;
}

interface ConversationViewProps {
  onStartingMenuClick: (item: StartingMenuItem) => void;
}

const ConversationView: React.FC<ConversationViewProps> = ({ onStartingMenuClick }) => {
  return (
    <div className="flex-1 flex flex-col bg-background">
      {/* Chat Tools */}
      <div className="p-6 border-b">
        <div className="flex flex-wrap gap-3 justify-center">
          <Button variant="outline" size="sm" className="h-8">
            📝 Quiz
          </Button>
          <Button variant="outline" size="sm" className="h-8">
            🧠 Mind Map
          </Button>
          <Button variant="outline" size="sm" className="h-8">
            🎤 Voice Mode
          </Button>
          <Button variant="outline" size="sm" className="h-8">
            📚 Flashcards
          </Button>
          <Button variant="outline" size="sm" className="h-8">
            🔍 Search
          </Button>
          <Button variant="outline" size="sm" className="h-8">
            📊 Timeline
          </Button>
        </div>
      </div>
      
      {/* Chat Messages Area */}
      <div className="flex-1 overflow-y-auto p-6">
        <div className="max-w-3xl mx-auto">
          <div className="flex justify-center mb-8">
            <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center">
              <span className="text-2xl">🤖</span>
            </div>
          </div>
          <div className="text-center text-muted-foreground">
            <p>Start a conversation with the AI tutor to learn about your materials.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConversationView;