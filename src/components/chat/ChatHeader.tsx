import React from 'react';
import { Button } from '@/components/ui/button';
import { Copy, Share, RotateCcw } from 'lucide-react';

interface ChatHeaderProps {
  activeView: 'conversation' | 'documents';
  onViewChange: (view: 'conversation' | 'documents') => void;
}

const ChatHeader: React.FC<ChatHeaderProps> = ({ activeView, onViewChange }) => {
  return (
    <header className="flex items-center justify-between p-4 border-b border-border bg-background">
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center">
          <span className="text-sm">👤</span>
        </div>
        <span className="font-medium text-sm">Generate 5 attention-grabbing headlines</span>
        <span className="text-muted-foreground text-sm">for an article about</span>
        <span className="font-medium text-sm">AI Chat Copywriter</span>
      </div>
      
      <div className="flex items-center gap-1">
        <Button variant="ghost" size="sm" className="h-8 px-2">
          <Copy className="w-4 h-4" />
        </Button>
        <Button variant="ghost" size="sm" className="h-8 px-2">
          <Share className="w-4 h-4" />
        </Button>
        <Button variant="outline" size="sm" className="h-8 px-3 ml-2">
          <RotateCcw className="w-3 h-3 mr-1" />
          Regenerate
        </Button>
      </div>
    </header>
  );
};

export default ChatHeader;