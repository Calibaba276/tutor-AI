import React, { useRef } from 'react';
import { Button } from '@/components/ui/button';
import { 
  Paperclip,
  Mic,
  Send,
  FileText,
  FileUp
} from 'lucide-react';

interface ChatInputProps {
  message: string;
  onMessageChange: (message: string) => void;
  onSendMessage: () => void;
  onKeyPress: (e: React.KeyboardEvent) => void;
  onImagesChange?: (images: File[]) => void;
  onDocumentsChange?: (documents: File[]) => void;
  images?: File[];
  documents?: File[];
  currentModel?: string;
  onModelChange?: (model: string) => void;
}

const ChatInput: React.FC<ChatInputProps> = ({ 
  message, 
  onMessageChange, 
  onSendMessage, 
  onKeyPress,
  onImagesChange,
  onDocumentsChange,
  images = [],
  documents = [],
  currentModel = 'Script AI v1.3',
  onModelChange
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const documentInputRef = useRef<HTMLInputElement>(null);
  const maxLength = 3000;
  
  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    const imageFiles = files.filter(file => file.type.startsWith('image/'));
    
    if (onImagesChange) {
      onImagesChange([...images, ...imageFiles]);
    }
  };

  const handleDocumentUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    const documentFiles = files.filter(file => 
      file.type === 'application/pdf' || 
      file.type === 'text/plain' || 
      file.type === 'application/msword' ||
      file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
      file.name.endsWith('.txt') ||
      file.name.endsWith('.pdf') ||
      file.name.endsWith('.doc') ||
      file.name.endsWith('.docx')
    );
    
    if (onDocumentsChange) {
      onDocumentsChange([...documents, ...documentFiles]);
    }
  };

  const handleAttachClick = () => {
    fileInputRef.current?.click();
  };

  const handleDocumentAttachClick = () => {
    documentInputRef.current?.click();
  };

  const handleVoiceMessage = () => {
    // Voice message functionality
    console.log('Voice message clicked');
  };

  const handleBrowsePrompts = () => {
    // Browse prompts functionality
    console.log('Browse prompts clicked');
  };

  const removeImage = (index: number) => {
    if (onImagesChange) {
      const newImages = images.filter((_, i) => i !== index);
      onImagesChange(newImages);
    }
  };

  const removeDocument = (index: number) => {
    if (onDocumentsChange) {
      const newDocuments = documents.filter((_, i) => i !== index);
      onDocumentsChange(newDocuments);
    }
  };

  return (
    <div className="sticky bottom-0 bg-white p-4">
      <div className="max-w-4xl mx-auto">
        {/* Main Input Container */}
        <div className="relative">
          {/* Input Field */}
          <div className="relative bg-white border border-gray-200 rounded-2xl p-3 shadow-sm">
            <textarea
              value={message}
              onChange={(e) => onMessageChange(e.target.value)}
              onKeyDown={onKeyPress}
              placeholder="Summarize the latest"
              className="w-full bg-transparent border-0 outline-none text-gray-900 placeholder-gray-500 text-base resize-none min-h-[48px] max-h-[200px] pr-12 pb-1"
              style={{ fontFamily: 'inherit' }}
            />
            
            {/* Send Button */}
            <button
              onClick={onSendMessage}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
              disabled={!message.trim()}
            >
              <Send className="w-5 h-5" />
            </button>

            {/* Action Buttons - Positioned at bottom corner of input */}
            <div className="absolute bottom-2 left-3 flex items-center space-x-3">
              <button
                onClick={handleAttachClick}
                className="flex items-center space-x-1.5 text-gray-600 hover:text-gray-800 transition-colors"
              >
                <Paperclip className="w-3.5 h-3.5" />
                <span className="text-xs">Attach</span>
              </button>

              <button
                onClick={handleVoiceMessage}
                className="flex items-center space-x-1.5 text-gray-600 hover:text-gray-800 transition-colors"
              >
                <Mic className="w-3.5 h-3.5" />
                <span className="text-xs">Voice Message</span>
              </button>

              <button
                onClick={handleBrowsePrompts}
                className="flex items-center space-x-1.5 text-gray-600 hover:text-gray-800 transition-colors"
              >
                <FileText className="w-3.5 h-3.5" />
                <span className="text-xs">Browse Prompts</span>
              </button>
            </div>
          </div>

          {/* Character Count */}
          <div className="absolute bottom-1 right-4 text-xs text-gray-400">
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
        <div className="text-center mt-4 text-xs text-gray-500">
          Script may generate inaccurate information about people, places, or facts. Model: {currentModel}
        </div>
      </div>
    </div>
  );
};

export default ChatInput;
