import React from 'react';
import { Button } from '@/components/ui/button';
import { 
  ChevronDown,
  Plus,
  Paperclip,
  Mic,
  MessageSquare
} from 'lucide-react';

interface ChatInputProps {
  message: string;
  onMessageChange: (message: string) => void;
  onSendMessage: () => void;
  onKeyPress: (e: React.KeyboardEvent) => void;
}

const ChatInput: React.FC<ChatInputProps> = ({ 
  message, 
  onMessageChange, 
  onSendMessage, 
  onKeyPress 
}) => {
  return (
    <div className="sticky bottom-0 bg-white border-t border-gray-200 p-6">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center space-x-3 bg-white border border-gray-200 rounded-xl p-3 shadow-sm">
          {/* Gemini dropdown */}
          <Button variant="ghost" size="sm" className="text-gray-600 hover:bg-gray-50 px-2">
            <span className="text-sm">Gemini 2.5 Flash</span>
            <ChevronDown className="w-4 h-4 ml-1" />
          </Button>

          {/* Add Context button */}
          <Button variant="ghost" size="sm" className="text-gray-600 hover:bg-gray-50">
            <Plus className="w-4 h-4 mr-1" />
            <span className="text-sm">Add Context</span>
          </Button>

          {/* Input field */}
          <div className="flex-1">
            <input
              type="text"
              value={message}
              onChange={(e) => onMessageChange(e.target.value)}
              onKeyPress={onKeyPress}
              placeholder="Learn anything"
              className="w-full bg-transparent border-0 outline-none text-gray-900 placeholder-gray-500 text-sm"
            />
          </div>

          {/* Action buttons */}
          <div className="flex items-center space-x-2">
            <Button variant="ghost" size="sm" className="text-gray-500 hover:bg-gray-50 p-2">
              <MessageSquare className="w-4 h-4" />
            </Button>
            <Button variant="ghost" size="sm" className="text-gray-500 hover:bg-gray-50 p-2">
              <Paperclip className="w-4 h-4" />
            </Button>
            <Button variant="ghost" size="sm" className="text-gray-500 hover:bg-gray-50 p-2">
              <Mic className="w-4 h-4" />
            </Button>
            
            {/* Voice button */}
            <Button 
              className="bg-black text-white hover:bg-gray-800 rounded-full px-4 py-2 text-sm font-medium"
              size="sm"
            >
              Voice
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatInput;