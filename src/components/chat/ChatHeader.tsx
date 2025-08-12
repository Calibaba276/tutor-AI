import React from 'react';
import { Button } from '@/components/ui/button';
import { 
  MessageCircle, 
  FileText,
  Share
} from 'lucide-react';

interface ChatHeaderProps {
  activeView: 'conversation' | 'documents';
  onViewChange: (view: 'conversation' | 'documents') => void;
}

const ChatHeader: React.FC<ChatHeaderProps> = ({ activeView, onViewChange }) => {
  return (
    <header className="sticky top-0 bg-background border-b border-border px-6 py-3 z-20">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-1">
          <Button 
            variant={activeView === 'conversation' ? 'default' : 'ghost'} 
            size="sm" 
            className={activeView === 'conversation' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'}
            onClick={() => onViewChange('conversation')}
          >
            <MessageCircle className="w-4 h-4 mr-2" />
            Conversation
          </Button>
          <Button 
            variant={activeView === 'documents' ? 'default' : 'ghost'} 
            size="sm" 
            className={activeView === 'documents' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'}
            onClick={() => onViewChange('documents')}
          >
            <FileText className="w-4 h-4 mr-2" />
            Documents
          </Button>
        </div>
        
        <div className="flex items-center">
          <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground">
            <Share className="w-4 h-4 mr-2" />
            Share
          </Button>
        </div>
      </div>
    </header>
  );
};

export default ChatHeader;