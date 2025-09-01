import React, { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { 
  Paperclip,
  Mic,
  Send,
  FileText
} from 'lucide-react';

interface ChatInputProps {
  message: string;
  onMessageChange: (message: string) => void;
  onSendMessage: () => void;
  onKeyPress: (e: React.KeyboardEvent) => void;
  onImagesChange?: (images: File[]) => void;
  images?: File[];
  currentModel?: string;
  onModelChange?: (model: string) => void;
}

const ChatInput: React.FC<ChatInputProps> = ({ 
  message, 
  onMessageChange, 
  onSendMessage, 
  onKeyPress,
  onImagesChange,
  images = [],
  currentModel = 'Script AI v1.3',
  onModelChange
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const maxLength = 3000;
  
  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    const imageFiles = files.filter(file => file.type.startsWith('image/'));
    
    if (onImagesChange) {
      onImagesChange([...images, ...imageFiles]);
    }
  };

  const handleAttachClick = () => {
    fileInputRef.current?.click();
  };

  const handleVoiceMessage = () => {
    // Voice message functionality
    console.log('Voice message clicked');
  };

  const handleBrowsePrompts = () => {
    // Browse prompts functionality
    console.log('Browse prompts clicked');
  };

  return (
    <div className="sticky bottom-0 bg-white p-6">
      <div className="max-w-4xl mx-auto">
        {/* Main Input Container */}
        <div className="relative">
          {/* Input Field */}
          <div className="relative bg-white border border-gray-200 rounded-2xl p-4 shadow-sm">
            <textarea
              value={message}
              onChange={(e) => onMessageChange(e.target.value)}
              onKeyDown={onKeyPress}
              placeholder="Summarize the latest"
              className="w-full bg-transparent border-0 outline-none text-gray-900 placeholder-gray-500 text-base resize-none min-h-[60px] max-h-[200px] pr-12 pb-2"
              style={{ fontFamily: 'inherit' }}
            />
            
            {/* Send Button */}
            <button
              onClick={onSendMessage}
              className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
              disabled={!message.trim()}
            >
              <Send className="w-5 h-5" />
            </button>

            {/* Action Buttons - Positioned at bottom corner of input */}
            <div className="absolute bottom-3 left-4 flex items-center space-x-4">
              <button
                onClick={handleAttachClick}
                className="flex items-center space-x-2 text-gray-600 hover:text-gray-800 transition-colors"
              >
                <Paperclip className="w-4 h-4" />
                <span className="text-sm">Attach</span>
              </button>

              <button
                onClick={handleVoiceMessage}
                className="flex items-center space-x-2 text-gray-600 hover:text-gray-800 transition-colors"
              >
                <Mic className="w-4 h-4" />
                <span className="text-sm">Voice Message</span>
              </button>

              <button
                onClick={handleBrowsePrompts}
                className="flex items-center space-x-2 text-gray-600 hover:text-gray-800 transition-colors"
              >
                <FileText className="w-4 h-4" />
                <span className="text-sm">Browse Prompts</span>
              </button>
            </div>
          </div>

          {/* Character Count */}
          <div className="absolute bottom-2 right-6 text-xs text-gray-400">
            {message.length}/{maxLength}
          </div>
        </div>

        {/* Hidden File Input */}
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="image/*"
          onChange={handleFileUpload}
          className="hidden"
        />

        {/* Disclaimer */}
        <div className="text-center mt-6 text-xs text-gray-500">
          Script may generate inaccurate information about people, places, or facts. Model: {currentModel}
        </div>
      </div>
    </div>
  );
};

export default ChatInput;
