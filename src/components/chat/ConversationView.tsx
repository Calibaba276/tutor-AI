import React, { useEffect, useRef } from 'react';
import { ChatMessage } from '@/lib/aiService';
import { Button } from '@/components/ui/button';
import { FileText, Lightbulb, MessageCircle } from 'lucide-react';
import MarkdownRenderer from '@/utils/markdownRenderer';

interface ConversationViewProps {
  chatHistory: ChatMessage[];
  isLoading: boolean;
  onActionClick: (action: string) => void;
  streamingMessage?: string;
}

const ConversationView: React.FC<ConversationViewProps> = ({ 
  chatHistory, 
  isLoading, 
  onActionClick,
  streamingMessage 
}) => {
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const hasDocuments = chatHistory.some(msg => msg.documents && msg.documents.length > 0);

  // Auto-scroll to bottom when new messages or streaming content arrives
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory.length, streamingMessage]);

  if (chatHistory.length === 0) {
    return (
      <div className="h-full flex items-center justify-center p-8">
        <div className="text-center max-w-md">
          <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <MessageCircle className="w-8 h-8 text-blue-600" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">Welcome to YouLearn AI Tutor!</h3>
          <p className="text-gray-600 mb-6">
            Upload documents and start asking questions. Your AI tutor will analyze the content and provide personalized answers based on your materials.
          </p>
          
          <div className="space-y-3 text-left">
            <div className="flex items-start space-x-3">
              <div className="w-6 h-6 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                <FileText className="w-3 h-3 text-green-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-900">Upload Documents</p>
                <p className="text-xs text-gray-500">PDF, TXT, DOC, DOCX files supported</p>
              </div>
            </div>
            
            <div className="flex items-start space-x-3">
              <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                <Lightbulb className="w-3 h-3 text-blue-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-900">Ask Questions</p>
                <p className="text-xs text-gray-500">Get AI-powered answers based on your content</p>
              </div>
            </div>
            
            <div className="flex items-start space-x-3">
              <div className="w-6 h-6 bg-purple-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                <MessageCircle className="w-3 h-3 text-purple-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-900">Interactive Learning</p>
                <p className="text-xs text-gray-500">Have conversations and get explanations</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto p-4 space-y-4">
      {chatHistory.map((message, index) => (
        <div
          key={index}
          className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
        >
          <div
            className={`max-w-[80%] rounded-lg p-3 ${
              message.role === 'user'
                ? 'bg-blue-600 text-white'
                : message.isError
                  ? 'bg-red-50 border border-red-200 text-red-800'
                  : 'bg-white border border-gray-200 text-gray-900'
            }`}
          >
            <div className="flex items-start space-x-2">
              <div className="flex-1">
                {message.role === 'user' ? (
                  <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                ) : (
                  <MarkdownRenderer content={message.content} className="text-sm" />
                )}
                
                {/* Show attached files info */}
                {(message.images && message.images.length > 0 || message.documents && message.documents.length > 0) && (
                  <div className="mt-2 pt-2 border-t border-gray-200 border-opacity-20">
                    <p className="text-xs opacity-75 mb-1">Attached:</p>
                    <div className="flex flex-wrap gap-1">
                      {message.images && message.images.map((img, imgIndex) => (
                        <span key={`img-${imgIndex}`} className="text-xs bg-blue-200 text-blue-800 px-2 py-1 rounded">
                          📷 {img.name}
                        </span>
                      ))}
                      {message.documents && message.documents.map((doc, docIndex) => (
                        <span key={`doc-${docIndex}`} className="text-xs bg-green-200 text-green-800 px-2 py-1 rounded">
                          📄 {doc.name}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
            
            <div className="text-xs opacity-75 mt-2 flex justify-between items-center">
              <span>{message.timestamp.toLocaleTimeString()}</span>
            </div>
          </div>
        </div>
      ))}
      
      {/* Show streaming message */}
      {streamingMessage && (
        <div className="flex justify-start">
          <div className="bg-white border border-gray-200 rounded-lg p-3 max-w-[80%]">
            <div className="flex items-start space-x-2">
              <div className="flex-1">
                <MarkdownRenderer content={streamingMessage} className="text-sm" />
                <div className="flex items-center space-x-2 mt-2">
                  <div className="flex space-x-1">
                    <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce"></div>
                    <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                    <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                  </div>
                  <span className="text-xs text-gray-500">AI is typing...</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
      
      {isLoading && !streamingMessage && (
        <div className="flex justify-start">
          <div className="bg-white border border-gray-200 rounded-lg p-3">
            <div className="flex items-center space-x-2">
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
              <span className="text-sm text-gray-600">AI is thinking...</span>
            </div>
          </div>
        </div>
      )}
      
      {/* Auto-scroll anchor */}
      <div ref={messagesEndRef} />
    </div>
  );
};

export default ConversationView;