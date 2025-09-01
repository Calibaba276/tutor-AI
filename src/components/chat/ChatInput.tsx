import React, { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { 
  ChevronDown,
  Plus,
  Paperclip,
  Mic,
  MessageSquare,
  X
} from 'lucide-react';
import { detectInputType, getModelDisplayName } from '@/lib/geminiCall';
import ModelSelector from './ModelSelector';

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
  images = [],
  currentModel = 'TEXT',
  onModelChange
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const inputType = detectInputType(message, images.length > 0);
  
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
    <div className="sticky bottom-0 bg-white border-t border-gray-200 p-6">
      <div className="max-w-4xl mx-auto">
        {/* Model indicator and selector */}
        <div className="mb-2 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <span className="text-xs text-gray-500">Using:</span>
            <span className="text-sm font-medium text-blue-600">
              Gemini 2.0 Flash
            </span>
          </div>
          
          {images.length > 0 && (
            <span className="text-xs text-gray-500">
              {images.length} image{images.length > 1 ? 's' : ''} attached
            </span>
          )}
        </div>

        {/* Image previews */}
        {images.length > 0 && (
          <div className="mb-3 flex flex-wrap gap-2">
            {images.map((image, index) => (
              <div key={index} className="relative">
                <img
                  src={URL.createObjectURL(image)}
                  alt={`Uploaded image ${index + 1}`}
                  className="w-16 h-16 object-cover rounded-lg border"
                />
                <button
                  onClick={() => handleRemoveImage(index)}
                  className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs hover:bg-red-600"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        )}

        <div className="flex items-center space-x-3 bg-white border border-gray-200 rounded-xl p-3 shadow-sm">
          {/* Model Selector */}
          {onModelChange && (
            <ModelSelector 
              currentModel={currentModel} 
              onModelChange={onModelChange} 
            />
          )}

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
              placeholder={images.length > 0 ? "Describe what you see or ask about the images..." : "Learn anything"}
              className="w-full bg-transparent border-0 outline-none text-gray-900 placeholder-gray-500 text-sm"
            />
          </div>

          {/* Action buttons */}
          <div className="flex items-center space-x-2">
            <Button variant="ghost" size="sm" className="text-gray-500 hover:bg-gray-50 p-2">
              <MessageSquare className="w-4 h-4" />
            </Button>
            
            <Button 
              variant="ghost" 
              size="sm" 
              className="text-gray-500 hover:bg-gray-50 p-2"
              onClick={handlePaperclipClick}
            >
              <Paperclip className="w-4 h-4" />
            </Button>
            
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept="image/*"
              onChange={handleFileUpload}
              className="hidden"
            />
            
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