import React from 'react';
import { Button } from '@/components/ui/button';
import { 
  MessageCircle, 
  FileText,
  Share,
  UserPlus
} from 'lucide-react';

const ChatHeader: React.FC = () => {
  return (
    <header className="border-b bg-background px-6 py-4">
      <div className="flex items-center justify-center">
        <h1 className="text-lg font-medium text-muted-foreground">Learn with the AI Tutor</h1>
      </div>
    </header>
  );
};

export default ChatHeader;