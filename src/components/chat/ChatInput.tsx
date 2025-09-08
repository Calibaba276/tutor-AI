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
  
  const handleDocumentUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    const imageFiles = files.filter(file => file.type.startsWith('image/'));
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
    
    if (onImagesChange && imageFiles.length > 0) {
      onImagesChange([...images, ...imageFiles]);
    }
    if (onDocumentsChange) {
      onDocumentsChange([...documents, ...documentFiles]);
    }
  };

  const handleAttachClick = () => {
    documentInputRef.current?.click();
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

            {/* Toolbar moved inside the bordered container */}
            <div className="mt-2 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <button
                  onClick={handleAttachClick}
                  className="flex items-center gap-2 text-gray-700 hover:text-gray-900"
                  aria-label="Attach files"
                >
                  <Paperclip className="w-4 h-4" />
                  <span className="text-sm">Attach</span>
                </button>

                <button
                  onClick={handleVoiceMessage}
                  className="flex items-center gap-2 text-gray-700 hover:text-gray-900"
                  aria-label="Voice message"
                >
                  <Mic className="w-4 h-4" />
                  <span className="text-sm">Voice Message</span>
                </button>

                <button
                  onClick={handleBrowsePrompts}
                  className="flex items-center gap-2 text-gray-700 hover:text-gray-900"
                  aria-label="Browse prompts"
                >
                  <FileText className="w-4 h-4" />
                  <span className="text-sm">Browse Prompts</span>
                </button>
              </div>
              <div className="text-xs text-gray-500">
                {message.length}/{maxLength}
              </div>
            </div>
          </div>
        </div>

        {/* Attached Files Display */}
        {(images.length > 0 || documents.length > 0) && (
          <div className="mt-3 space-y-2">
            {/* Images */}
            {images.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {images.map((image, index) => (
                  <div key={index} className="relative group">
                    <img
                      src={URL.createObjectURL(image)}
                      alt={`Attached image ${index + 1}`}
                      className="w-16 h-16 object-cover rounded-lg border border-gray-200"
                    />
                    <button
                      onClick={() => removeImage(index)}
                      className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center text-xs opacity-0 group-hover:opacity-100 transition-opacity"
                      title="Remove image"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}
            
            {/* Documents */}
            {documents.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {documents.map((doc, index) => (
                  <div key={index} className="relative group">
                    <div className="w-16 h-16 bg-blue-100 rounded-lg border border-gray-200 flex items-center justify-center">
                      <FileText className="w-8 h-8 text-blue-600" />
                    </div>
                    <div className="absolute -bottom-1 left-0 right-0 text-xs text-center truncate px-1">
                      {doc.name.length > 8 ? doc.name.substring(0, 8) + '...' : doc.name}
                    </div>
                    <button
                      onClick={() => removeDocument(index)}
                      className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center text-xs opacity-0 group-hover:opacity-100 transition-opacity"
                      title="Remove document"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Hidden File Inputs */}
        <input
          ref={documentInputRef}
          type="file"
          multiple
          accept="image/*,.pdf,.txt,.doc,.docx,application/pdf,text/plain,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
          onChange={handleDocumentUpload}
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
