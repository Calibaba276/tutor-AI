import React, { useState, useEffect } from 'react';
import { SidebarProvider, SidebarInset } from '@/components/ui/sidebar';
import ChatSidebar from '@/components/chat/ChatSidebar';
import ChatHeader from '@/components/chat/ChatHeader';
import ConversationView from '@/components/chat/ConversationView';
import DocumentsView from '@/components/chat/DocumentsView';
import ChatInput from '@/components/chat/ChatInput';
import { chatService, ChatMessage } from '@/services/chatService';
import { fileProcessingService } from '@/services/fileProcessingService';

function Chat() {
  const [message, setMessage] = useState('');
  const [selectedDocument, setSelectedDocument] = useState<string | null>(null);
  const [activeView, setActiveView] = useState<'conversation' | 'documents'>('conversation');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    console.log('🎯 [Chat] Component mounted, initializing...');
    
    // Initialize file processing and chat services
    const initializeChat = async () => {
      console.log('📁 [Chat] Processing uploaded files...');
      
      // Simulate getting folder ID from onboarding/session
      const mockFolderId = 'session-' + Date.now();
      await fileProcessingService.processUploadedFiles(mockFolderId);
      
      console.log('💬 [Chat] Chat initialized and ready');
    };

    initializeChat();
  }, []);

  const handleSendMessage = async () => {
    if (message.trim() && !isLoading) {
      console.log('📤 [Chat] Sending message:', message);
      
      setIsLoading(true);
      const userMessage = message;
      setMessage('');
      
      // Add user message to local state immediately
      const newUserMessage: ChatMessage = {
        id: Date.now().toString(),
        content: userMessage,
        sender: 'user',
        timestamp: new Date()
      };
      
      setMessages(prev => [...prev, newUserMessage]);
      
      try {
        // Send message through chat service
        const response = await chatService.sendMessage(userMessage);
        
        // Add AI response to local state
        const aiMessage: ChatMessage = {
          id: (Date.now() + 1).toString(),
          content: response,
          sender: 'ai',
          timestamp: new Date()
        };
        
        setMessages(prev => [...prev, aiMessage]);
        console.log('✅ [Chat] Message exchange completed');
        
      } catch (error) {
        console.error('❌ [Chat] Error sending message:', error);
        
        // Add error message
        const errorMessage: ChatMessage = {
          id: (Date.now() + 1).toString(),
          content: 'I apologize, but I encountered an error. Please try again.',
          sender: 'ai',
          timestamp: new Date()
        };
        
        setMessages(prev => [...prev, errorMessage]);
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

  const handleStartingMenuClick = (item: { title: string }) => {
    console.log('🎯 [Chat] Starting menu item clicked:', item.title);
    setMessage(item.title);
  };

  

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-gray-50">
        <ChatSidebar />
        
        <SidebarInset className="flex flex-col h-screen">
          <ChatHeader 
            activeView={activeView} 
            onViewChange={setActiveView} 
          />

          <div className="flex-1 overflow-hidden">
            {activeView === 'conversation' ? (
              <ConversationView 
                messages={messages}
                isLoading={isLoading}
                onStartingMenuClick={handleStartingMenuClick} 
              />
            ) : (
              <DocumentsView 
                selectedDocument={selectedDocument}
                onDocumentSelect={setSelectedDocument}
              />
            )}
          </div>

          {activeView === 'conversation' && (
            <ChatInput
              message={message}
              onMessageChange={setMessage}
              onSendMessage={handleSendMessage}
              onKeyPress={handleKeyPress}
              isLoading={isLoading}
            />
          )}
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
};

export default Chat;
