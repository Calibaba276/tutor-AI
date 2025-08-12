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
}

const ChatInput: React.FC<ChatInputProps> = ({ 
  message, 
  onMessageChange, 
  onSendMessage, 
  onKeyPress 
}) => {
  return (
    <div className="sticky bottom-0 bg-background border-t border-border p-4 z-10">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-end space-x-3 bg-muted/50 rounded-lg p-3 border border-border">
          <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground p-2 h-9 w-9">
            <Paperclip className="w-4 h-4" />
          </Button>
          <div className="flex-1 relative">
            <input
              type="text"
              value={message}
              onChange={(e) => onMessageChange(e.target.value)}
              onKeyPress={onKeyPress}
              placeholder="Send a message..."
              className="w-full bg-transparent border-0 outline-none px-2 py-2 text-foreground placeholder-muted-foreground resize-none"
            />
          </div>
          <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground p-2 h-9 w-9">
            <Mic className="w-4 h-4" />
          </Button>
          <Button
            onClick={onSendMessage}
            disabled={!message.trim()}
            className="bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-50 rounded-lg h-9 w-9 p-0"
            size="sm"
          >
            <Send className="w-4 h-4" />
          </Button>
        </div>
        <p className="text-xs text-muted-foreground text-center mt-2">
          Script may generate inaccurate information about people, places, or facts.
        </p>
      </div>
    </div>
  );
};

export default ChatInput;