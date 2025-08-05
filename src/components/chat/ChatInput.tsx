import React from 'react';
import { Button } from '@/components/ui/button';
import { 
  Paperclip,
  Mic,
  Send
} from 'lucide-react';

interface ChatInputProps {
  message: string;
  onMessageChange: (message: string) => void;
  onSendMessage: () => void;
  onKeyPress: (e: React.KeyboardEvent) => void;
  isLoading?: boolean;
}

const ChatInput: React.FC<ChatInputProps> = ({ 
  message, 
  onMessageChange, 
  onSendMessage, 
  onKeyPress,
  isLoading = false
}) => {
  return (
    <div className="sticky bottom-0 bg-white border-t border-gray-200 p-6 shadow-lg z-10">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center space-x-3 bg-gray-50 rounded-full p-2 border border-gray-200 shadow-sm">
          <Button variant="ghost" size="sm" className="text-gray-500 ml-2">
            <Paperclip className="w-4 h-4" />
          </Button>
          <div className="flex-1 relative">
            <input
              type="text"
              value={message}
              onChange={(e) => onMessageChange(e.target.value)}
              onKeyPress={onKeyPress}
              placeholder="Ask me anything about your materials..."
              className="w-full bg-transparent border-0 outline-none px-2 py-2 text-gray-700 placeholder-gray-500"
            />
          </div>
          <Button variant="ghost" size="sm" className="text-gray-500">
            <Mic className="w-4 h-4" />
          </Button>
          <Button
            onClick={onSendMessage}
            disabled={!message.trim() || isLoading}
            className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 disabled:opacity-50 rounded-full w-10 h-10 p-0 mr-1"
            size="sm"
          >
            <Send className="w-4 h-4" />
          </Button>
        </div>
        <p className="text-xs text-gray-500 text-center mt-3">
          I focus exclusively on your uploaded materials and learning goals.
        </p>
      </div>
    </div>
  );
};

export default ChatInput;