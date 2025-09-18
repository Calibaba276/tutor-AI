import React, { useRef } from 'react';
import { Button } from '@/components/ui/button';
import { 
  Paperclip,
  Send,
  FileText,
  FileUp
} from 'lucide-react';
import { ChatMessage } from '@/lib/aiService';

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
  isLoading?: boolean;
  isStreaming?: boolean;
  chatHistory?: ChatMessage[];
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
  currentModel = 'Gemini 2.0 Flash',
  onModelChange,
  isLoading = false,
  isStreaming = false,
  chatHistory = []
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const documentInputRef = useRef<HTMLInputElement>(null);
  const maxLength = 3000;
  
  const handleDocumentUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    
    if (files.length === 0) return;
    
    // Check file size (10MB limit per file)
    const maxFileSize = 10 * 1024 * 1024; // 10MB
    const oversizedFiles = files.filter(file => file.size > maxFileSize);
    
    if (oversizedFiles.length > 0) {
      alert(`Some files are too large. Maximum file size is 10MB. Files: ${oversizedFiles.map(f => f.name).join(', ')}`);
      return;
    }
    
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
    
    // Check if there are any unsupported files
    const supportedFiles = [...imageFiles, ...documentFiles];
    const unsupportedFiles = files.filter(file => !supportedFiles.includes(file));
    
    if (unsupportedFiles.length > 0) {
      alert(`Some files are not supported. Supported formats: Images (JPG, PNG, GIF, etc.), PDF, TXT, DOC, DOCX. Unsupported files: ${unsupportedFiles.map(f => f.name).join(', ')}`);
    }
    
    if (onImagesChange && imageFiles.length > 0) {
      onImagesChange([...images, ...imageFiles]);
    }
    if (onDocumentsChange && documentFiles.length > 0) {
      onDocumentsChange([...documents, ...documentFiles]);
    }
    
    // Clear the input so the same file can be selected again if needed
    event.target.value = '';
  };

  const handleAttachClick = () => {
    documentInputRef.current?.click();
  };

  const handleDocumentAttachClick = () => {
    documentInputRef.current?.click();
  };

  const handleBrowsePrompts = () => {
    let prompts: string[] = [];
    
    // Generate contextual prompts based on chat history
    if (chatHistory && chatHistory.length > 0) {
      const lastMessage = chatHistory[chatHistory.length - 1];
      const lastUserMessage = chatHistory.slice().reverse().find(msg => msg.role === 'user');
      
      // Contextual prompts based on conversation
      if (lastMessage.role === 'assistant') {
        prompts = [
          "Can you explain that in simpler terms?",
          "Give me a practical example of this",
          "How can I apply this concept?",
          "What are the next steps I should take?",
          "Can you elaborate on this point?"
        ];
      } else if (lastUserMessage) {
        const userMessageText = lastUserMessage.content.toLowerCase();
        
        if (userMessageText.includes('explain') || userMessageText.includes('what is')) {
          prompts = [
            "Can you provide more examples?",
            "How does this work in practice?",
            "What are the key benefits?",
            "Are there any limitations I should know about?"
          ];
        } else if (userMessageText.includes('how to')) {
          prompts = [
            "What tools do I need for this?",
            "What are common mistakes to avoid?",
            "Can you break this down into steps?",
            "How long does this typically take?"
          ];
        } else if (userMessageText.includes('problem') || userMessageText.includes('issue')) {
          prompts = [
            "What might be causing this?",
            "How can I troubleshoot this?",
            "Are there alternative solutions?",
            "What should I try first?"
          ];
        } else {
          prompts = [
            "Can you expand on this topic?",
            "What related concepts should I know?",
            "How does this connect to what we discussed earlier?",
            "What questions should I be asking about this?"
          ];
        }
      }
    }
    
    // Fallback to general prompts if no chat history
    if (prompts.length === 0) {
      prompts = [
        "Explain this concept to me",
        "Summarize the main points", 
        "What are the key takeaways?",
        "How does this relate to...?",
        "Can you give me examples?"
      ];
    }
    
    const randomPrompt = prompts[Math.floor(Math.random() * prompts.length)];
    onMessageChange(randomPrompt);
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
              placeholder={
                isLoading || isStreaming 
                  ? "AI is responding..." 
                  : images.length > 0 || documents.length > 0 
                    ? "Ask about your files or add a message..." 
                    : "Ask me anything..."
              }
              className="w-full bg-transparent border-0 outline-none text-gray-900 placeholder-gray-500 text-base resize-none min-h-[48px] max-h-[200px] pr-12 pb-1"
              style={{ fontFamily: 'inherit' }}
              maxLength={maxLength}
              disabled={isLoading || isStreaming}
            />
            
            {/* Send Button */}
            <button
              onClick={onSendMessage}
              className={`absolute right-3 top-1/2 transform -translate-y-1/2 transition-colors ${
                (message.trim() || images.length > 0 || documents.length > 0) && !isLoading && !isStreaming
                  ? 'text-blue-600 hover:text-blue-700 cursor-pointer' 
                  : 'text-gray-400 cursor-not-allowed'
              }`}
              disabled={(!message.trim() && images.length === 0 && documents.length === 0) || isLoading || isStreaming}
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
