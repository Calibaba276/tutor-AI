import React, { useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Paperclip, Send, X } from 'lucide-react';

interface ChatInputProps {
  message: string;
  onMessageChange: (message: string) => void;
  onSendMessage: () => void;
  onKeyPress: (e: React.KeyboardEvent) => void;
  onImagesChange?: (images: File[]) => void;
  images?: File[];
  currentModel?: keyof typeof import('@/lib/geminiCall').GEMINI_MODELS;
  onModelChange?: (model: keyof typeof import('@/lib/geminiCall').GEMINI_MODELS) => void;
}

const ChatInput: React.FC<ChatInputProps> = ({ 
  message, 
  onMessageChange, 
  onSendMessage, 
  onKeyPress,
  onImagesChange,
  images = []
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    const imageFiles = files.filter(file => file.type.startsWith('image/'));
    
    if (onImagesChange) {
      onImagesChange([...images, ...imageFiles]);
    }
  };

  const handleRemoveImage = (index: number) => {
    if (onImagesChange) {
      const newImages = images.filter((_, i) => i !== index);
      onImagesChange(newImages);
    }
  };

  const handlePaperclipClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="border-t border-gray-200 bg-white p-4">
      <div className="mx-auto max-w-3xl">
        {/* Action buttons row */}
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Button 
              variant="outline" 
              size="sm" 
              className="h-7 border-gray-300 bg-white px-3 text-xs font-medium text-gray-700 hover:bg-gray-50"
              onClick={handlePaperclipClick}
            >
              📎 Attach
            </Button>
            <Button 
              variant="outline" 
              size="sm" 
              className="h-7 border-gray-300 bg-white px-3 text-xs font-medium text-gray-700 hover:bg-gray-50"
            >
              📝 New Message
            </Button>
            <Button 
              variant="outline" 
              size="sm" 
              className="h-7 border-gray-300 bg-white px-3 text-xs font-medium text-gray-700 hover:bg-gray-50"
            >
              🔊 Browse Prompts
            </Button>
          </div>
          <div className="text-xs text-gray-400">
            ⌘J ♪
          </div>
        </div>

        {/* Image previews */}
        {images.length > 0 && (
          <div className="mb-3 flex flex-wrap gap-2">
            {images.map((image, index) => (
              <div key={index} className="relative">
                <img
                  src={URL.createObjectURL(image)}
                  alt={`Uploaded image ${index + 1}`}
                  className="h-16 w-16 rounded-lg border object-cover"
                />
                <button
                  onClick={() => handleRemoveImage(index)}
                  className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-xs text-white hover:bg-red-600"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Input container */}
        <div className="relative rounded-lg border border-gray-200 bg-gray-50">
          <div className="flex items-center gap-3 p-3">
            <div className="flex-1">
              <input
                type="text"
                value={message}
                onChange={(e) => onMessageChange(e.target.value)}
                onKeyPress={onKeyPress}
                placeholder="Summarize this lesson!"
                className="w-full border-0 bg-transparent text-sm outline-none placeholder:text-gray-500"
              />
            </div>
            <Button
              onClick={onSendMessage}
              disabled={!message.trim() && images.length === 0}
              className="h-8 rounded-md bg-blue-600 px-3 text-xs font-medium text-white hover:bg-blue-700 disabled:opacity-50"
            >
              <Send className="h-3 w-3" />
            </Button>
          </div>
          <div className="px-3 pb-2 text-xs text-gray-400">
            Sang may generate inaccurate information about people, places, or facts Model Sang AI v1.0
          </div>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="image/*"
          onChange={handleFileUpload}
          className="hidden"
        />
      </div>
    </div>
  );
};

export default ChatInput;