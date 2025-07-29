import React from 'react';
import { Button } from '@/components/ui/button';
import { 
  MessageCircle, 
  FileText,
  Share,
  UserPlus
} from 'lucide-react';

interface ChatHeaderProps {
  activeView: 'conversation' | 'documents';
  onViewChange: (view: 'conversation' | 'documents') => void;
}

const ChatHeader: React.FC<ChatHeaderProps> = ({ activeView, onViewChange }) => {
  return (
    <header className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 z-20">
      <div className="flex items-center justify-between">
        <div className="flex items-center justify-center space-x-4 flex-1">
          <Button 
            variant={activeView === 'conversation' ? 'default' : 'ghost'} 
            size="sm" 
            className={activeView === 'conversation' ? 'bg-blue-600 text-white' : 'text-gray-600'}
            onClick={() => onViewChange('conversation')}
          >
            <MessageCircle className="w-4 h-4 mr-2" />
            Conversation
          </Button>
          <Button 
            variant={activeView === 'documents' ? 'default' : 'ghost'} 
            size="sm" 
            className={activeView === 'documents' ? 'bg-blue-600 text-white' : 'text-gray-600'}
            onClick={() => onViewChange('documents')}
          >
            <FileText className="w-4 h-4 mr-2" />
            Documents
          </Button>
        </div>
        
        <div className="flex items-center space-x-2">
          <Button variant="ghost" size="sm" className="text-gray-600">
            <Share className="w-4 h-4 mr-2" />
            Share
          </Button>
          <Button className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white">
            <UserPlus className="w-4 h-4 mr-2" />
            Sign Up
          </Button>
        </div>
      </div>
    </header>
  );
};

export default ChatHeader;