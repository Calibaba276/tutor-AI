import React from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Send, Paperclip, Mic } from 'lucide-react';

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
    <div className="border-t bg-background p-4">
      <div className="max-w-3xl mx-auto">
        {/* Model and Context Options */}
        <div className="flex items-center gap-3 mb-3 text-sm text-muted-foreground">
          <span>Gemini 2.5 Flash</span>
          <Button variant="ghost" size="sm" className="h-6 text-xs">
            📎 Add Context
          </Button>
        </div>
        
        <div className="relative">
          <Textarea
            value={message}
            onChange={(e) => onMessageChange(e.target.value)}
            onKeyDown={onKeyPress}
            placeholder="Learn anything"
            className="min-h-[60px] pr-24 resize-none border-muted"
          />
          <div className="absolute bottom-3 right-3 flex items-center space-x-2">
            <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
              <Paperclip className="w-4 h-4" />
            </Button>
            <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
              <Mic className="w-4 h-4" />
            </Button>
            <Button 
              onClick={onSendMessage}
              size="sm"
              className="h-8 bg-primary hover:bg-primary/90"
            >
              <Send className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatInput;