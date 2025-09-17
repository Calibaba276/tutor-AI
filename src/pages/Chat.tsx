import React, { useState, useRef, useCallback, useEffect } from 'react';
import { toast } from 'sonner';
import { SidebarProvider, SidebarInset, SidebarTrigger } from '@/components/ui/sidebar';
import ChatSidebar from '@/components/chat/ChatSidebar';
import ChatHeader from '@/components/chat/ChatHeader';
import ConversationView from '@/components/chat/ConversationView';
import DocumentsView from '@/components/chat/DocumentsView';
import ChatInput from '@/components/chat/ChatInput';
import { AIService, ChatMessage } from '@/lib/aiService';
import MemoryService from '@/lib/memoryService';
import { getUserLearningContext } from '@/lib/onboardingRepo';

let activeChatSession = null;

function Chat() {
  const [message, setMessage] = useState('');
  const [images, setImages] = useState<File[]>([]);
  const [documents, setDocuments] = useState<File[]>([]);
  const [activeTab, setActiveTab] = useState('chat');
  const [isLoading, setIsLoading] = useState(false);
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [selectedDocument, setSelectedDocument] = useState<string | null>(null);
  const [leftPanelWidth, setLeftPanelWidth] = useState(50); // Percentage
  const [isResizing, setIsResizing] = useState(false);
  const [conversationId] = useState(() => {
    const id = crypto.randomUUID();
    console.log('🧠 Memory enabled for conversation:', id);
    return id;
  }); // Generate unique conversation ID
  const containerRef = useRef<HTMLDivElement>(null);

  const handleSendMessage = async () => {
    if (message.trim() || images.length > 0) {
      setIsLoading(true);
      
      try {
        // Add user message to chat
        const userMessage: ChatMessage = {
          role: 'user',
          content: message,
          images: images.length > 0 ? images : undefined,
          timestamp: new Date(),
        };
        
        setChatHistory(prev => [...prev, userMessage]);
        
        // Process with AI using the appropriate model based on input type
        // Get user learning context from onboarding data
        const userContext = await getUserLearningContext();
        
        // Pass conversationId to enable memory functionality
        const aiResponse = await AIService.processMessage(
          message, 
          images, 
          documents, 
          'TEXT', 
          true, // useUploadedDocuments
          conversationId, // Enable memory for this conversation
          userContext || undefined // Pass user learning context
        );
        
        // Add AI response to chat
        const assistantMessage: ChatMessage = {
          role: 'assistant',
          content: aiResponse.text,
          timestamp: new Date(),
          model: aiResponse.model,
        };
        
        setChatHistory(prev => [...prev, assistantMessage]);
        
        // Check if AI response should be saved to memory
        const memoryCheck = MemoryService.shouldSaveAIResponse(aiResponse.text, message);
        console.log('🧠 Memory check:', memoryCheck);
        
        if (memoryCheck.shouldSave) {
          try {
            const memoryResult = await MemoryService.storeAIResponse(
              conversationId,
              aiResponse.text,
              memoryCheck.isUserRequested,
              memoryCheck.isLongResponse
            );
            
            if (memoryResult.success) {
              console.log('✅ AI response saved to memory:', memoryResult.summaryId);
              
              // Show success toast with different messages based on criteria
              if (memoryCheck.isUserRequested) {
                toast.success('💾 Saved to memory as requested!', {
                  description: 'This AI response has been stored for future reference.'
                });
              } else {
                toast.success('🧠 Detailed response saved to memory', {
                  description: 'This comprehensive response has been automatically stored.'
                });
              }
            } else {
              console.warn('⚠️ Failed to save AI response to memory:', memoryResult.error);
              toast.error('Failed to save response to memory');
            }
          } catch (error) {
            console.error('❌ Error saving AI response to memory:', error);
            toast.error('Error saving response to memory');
          }
        } else {
          console.log('ℹ️ AI response not saved to memory:', memoryCheck.reason);
        }
        
        // Clear input
        setMessage('');
        setImages([]);
        setDocuments([]);
        
      } catch (error) {
        console.error('Error processing message:', error);
        
        // User-friendly error messages
        let errorMessage = 'Sorry, I encountered an error. Please try again.';
        const errorString = error instanceof Error ? error.message : String(error);
        
        if (errorString.includes('overloaded') || errorString.includes('503')) {
          errorMessage = '🔄 AI service is busy. I tried backup models but they\'re all overloaded. Please try again in a moment.';
        } else if (errorString.includes('rate limit')) {
          errorMessage = '⏱️ Rate limit reached. Please wait a moment and try again.';
        } else if (errorString.includes('API_KEY') || errorString.includes('permission')) {
          errorMessage = '🔑 API configuration issue. Please contact support.';
        } else if (errorString.includes('All models failed')) {
          errorMessage = '❌ All AI models are currently unavailable. Please try again in a few minutes.';
        } else if (errorString.includes('quota exceeded')) {
          errorMessage = '📊 API quota exceeded. Please try again later.';
        }

        // Add error message to chat
        const errorMessage_chat: ChatMessage = {
          role: 'assistant',
          content: errorMessage,
          timestamp: new Date(),
          isError: true
        };

        setChatHistory(prev => [...prev, errorMessage_chat]);
        toast.error(errorMessage);
      } finally {
        setIsLoading(false);
      }
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleActionClick = (action: string) => {
    console.log('Action clicked:', action);
  };

  const handleImagesChange = (newImages: File[]) => {
    setImages(newImages);
  };

  const handleDocumentsChange = (newDocuments: File[]) => {
    setDocuments(newDocuments);
  };

  const handleDocumentSelect = (documentName: string) => {
    setSelectedDocument(documentName);
  };

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    setIsResizing(true);
  }, []);

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!isResizing || !containerRef.current) return;

    const containerRect = containerRef.current.getBoundingClientRect();
    const newLeftWidth = ((e.clientX - containerRect.left) / containerRect.width) * 100;
    
    // Limit the width between 35% and 60% - ensures files panel has adequate space
    const clampedWidth = Math.max(35, Math.min(60, newLeftWidth));
    setLeftPanelWidth(clampedWidth);
  }, [isResizing]);

  const handleMouseUp = useCallback(() => {
    setIsResizing(false);
  }, []);

  React.useEffect(() => {
    if (isResizing) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      
      return () => {
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [isResizing, handleMouseMove, handleMouseUp]);

  return (
    <SidebarProvider defaultOpen={true}>
      <div className="min-h-screen flex w-full bg-background">
        <ChatSidebar />
        
        <SidebarInset className="flex flex-col h-screen flex-1">
          <ChatHeader 
            activeTab={activeTab} 
            onTabChange={setActiveTab}
            currentMessage={message}
            hasImages={images.length > 0}
          />

          {/* Split Screen Layout */}
          <div 
            ref={containerRef}
            className="flex-1 flex overflow-hidden relative"
            style={{ cursor: isResizing ? 'col-resize' : 'default' }}
          >
            {/* Left Side - Files/Documents */}
            <div 
              className="bg-white"
              style={{ width: `${leftPanelWidth}%` }}
            >
              <DocumentsView 
                selectedDocument={selectedDocument}
                onDocumentSelect={handleDocumentSelect}
              />
            </div>

            {/* Resizable Divider */}
            <div
              className="w-1 bg-gray-300 hover:bg-blue-500 cursor-col-resize relative group"
              onMouseDown={handleMouseDown}
            >
              <div className="absolute inset-y-0 -left-1 -right-1 bg-transparent group-hover:bg-blue-100 transition-colors" />
              <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-1 h-8 bg-gray-400 group-hover:bg-blue-500 rounded transition-colors" />
            </div>

            {/* Right Side - Chat Interface */}
            <div 
              className="flex flex-col bg-gray-50"
              style={{ width: `${100 - leftPanelWidth}%` }}
            >
              <div className="flex-1 overflow-hidden">
                <ConversationView 
                  onActionClick={handleActionClick}
                  chatHistory={chatHistory}
                  isLoading={isLoading}
                />
              </div>

              <div className="border-t border-gray-200">
                <ChatInput
                  message={message}
                  onMessageChange={setMessage}
                  onSendMessage={handleSendMessage}
                  onKeyPress={handleKeyPress}
                  onImagesChange={handleImagesChange}
                  onDocumentsChange={handleDocumentsChange}
                  images={images}
                  documents={documents}
                  currentModel="Script AI v1.3"
                />
              </div>
            </div>
          </div>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
};

export default Chat;
