import React from 'react';
import { Button } from '@/components/ui/button';
import { 
  Paperclip,
  Mic,
  ArrowUp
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
    <div className="border-t border-border bg-background p-4">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-end gap-3 bg-background border border-border rounded-xl p-3">
          <Button variant="ghost" size="sm" className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground">
            <Paperclip className="w-4 h-4" />
          </Button>
          
          <Button variant="ghost" size="sm" className="h-8 px-3 text-muted-foreground hover:text-foreground">
            <Mic className="w-4 h-4 mr-2" />
            Voice Message
          </Button>
          
          <Button variant="outline" size="sm" className="h-8 px-3">
            Browse Prompts
          </Button>
          
          <div className="flex-1 relative">
            <input
              type="text"
              value={message}
              onChange={(e) => onMessageChange(e.target.value)}
              onKeyPress={onKeyPress}
              placeholder="Send a message"
              className="w-full bg-transparent border-0 outline-none px-2 py-1 text-foreground placeholder-muted-foreground"
            />
          </div>
          
          <div className="text-xs text-muted-foreground">
            0 / 3,000
          </div>
          
          <Button
            onClick={onSendMessage}
            disabled={!message.trim()}
            size="sm"
            className="h-8 w-8 p-0 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
          >
            <ArrowUp className="w-4 h-4" />
          </Button>
        </div>
        
        <p className="text-xs text-muted-foreground text-center mt-3">
          Script may generate inaccurate information about people, places, or facts. Model: Script AI v1.3
        </p>
      </div>
    </div>
  );
};

export default ChatInput;