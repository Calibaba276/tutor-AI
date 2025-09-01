import React, { useState } from 'react';
import { SidebarProvider, SidebarInset, SidebarTrigger } from '@/components/ui/sidebar';
import ChatSidebar from '@/components/chat/ChatSidebar';
import ChatHeader from '@/components/chat/ChatHeader';
import ConversationView from '@/components/chat/ConversationView';
import DocumentsView from '@/components/chat/DocumentsView';
import ChatInput from '@/components/chat/ChatInput';
import { AIService, ChatMessage } from '@/lib/aiService';
import { GEMINI_MODELS } from '@/lib/geminiCall';

let activeChatSession = null;

function Chat() {
  const [message, setMessage] = useState('');
  const [images, setImages] = useState<File[]>([]);
  const [activeTab, setActiveTab] = useState('chat');
  const [isLoading, setIsLoading] = useState(false);
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [currentModel, setCurrentModel] = useState<keyof typeof GEMINI_MODELS>('TEXT');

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
        
        // Process with AI using the selected model
        const aiResponse = await AIService.processMessage(message, images, currentModel);
        
        // Add AI response to chat
        const assistantMessage: ChatMessage = {
          role: 'assistant',
          content: aiResponse.text,
          timestamp: new Date(),
        };
        
        setChatHistory(prev => [...prev, assistantMessage]);
        
        // Clear input
        setMessage('');
        setImages([]);
        
      } catch (error) {
        console.error('Error processing message:', error);
        // Handle error - maybe show a toast notification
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

  const handleModelChange = (model: keyof typeof GEMINI_MODELS) => {
    setCurrentModel(model);
  };

  const [selectedDocument, setSelectedDocument] = useState<string | null>(null);

  return (
    <SidebarProvider defaultOpen={true}>
      <div className="min-h-screen flex w-full bg-background">
        <ChatSidebar />
        
        <SidebarInset className="flex h-screen flex-1">
          {/* Document Viewer Section */}
          <div className="w-1/2 border-r border-border">
            <DocumentsView 
              selectedDocument={selectedDocument}
              onDocumentSelect={setSelectedDocument}
            />
          </div>

          {/* Chat Section */}
          <div className="w-1/2 flex flex-col">
            <ChatHeader 
              activeTab={activeTab} 
              onTabChange={setActiveTab}
              currentMessage={message}
              hasImages={images.length > 0}
            />

            <div className="flex-1 overflow-hidden">
              <ConversationView 
                onActionClick={handleActionClick}
                chatHistory={chatHistory}
                isLoading={isLoading}
              />
            </div>

            <ChatInput
              message={message}
              onMessageChange={setMessage}
              onSendMessage={handleSendMessage}
              onKeyPress={handleKeyPress}
              onImagesChange={handleImagesChange}
              images={images}
              currentModel={currentModel}
              onModelChange={handleModelChange}
            />
          </div>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
};

export default Chat;
