import React from 'react';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { detectInputType, getModelDisplayName } from '@/lib/geminiCall';

interface ChatHeaderProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  currentMessage?: string;
  hasImages?: boolean;
}

const ChatHeader: React.FC<ChatHeaderProps> = ({ 
  activeTab, 
  onTabChange,
  currentMessage = '',
  hasImages = false
}) => {
  const inputType = detectInputType(currentMessage, hasImages);
  const modelName = getModelDisplayName(inputType === 'text' ? 'TEXT' : 'MULTIMODAL');

  return (
    <div className="border-b border-border bg-background">
      <div className="flex items-center justify-between p-4">
        <div className="flex items-center space-x-6">
          <span className="text-lg font-semibold text-primary">Chat</span>
          <span className="text-sm text-muted-foreground">Flashcards</span>
          <span className="text-sm text-muted-foreground">Quizzes</span>
          <span className="text-sm text-muted-foreground">Podcast</span>
          <span className="text-sm text-muted-foreground">Summary</span>
        </div>
        
        {/* Model indicator */}
        <div className="flex items-center space-x-2 text-sm text-muted-foreground">
          <span>Using:</span>
          <span className="font-medium text-primary">Gemini 2.0 Flash</span>
        </div>
      </div>
    </div>
  );
};

export default ChatHeader;