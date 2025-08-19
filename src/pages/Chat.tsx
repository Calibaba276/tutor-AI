import React, { useState } from 'react';
import genAI from '@/lib/geminiCall';
import { SidebarProvider, SidebarInset, SidebarTrigger } from '@/components/ui/sidebar';
import ChatSidebar from '@/components/chat/ChatSidebar';
import ChatHeader from '@/components/chat/ChatHeader';
import ConversationView from '@/components/chat/ConversationView';
import DocumentsView from '@/components/chat/DocumentsView';
import ChatInput from '@/components/chat/ChatInput';

let activeChatSession = null;

function Chat() {
  const [message, setMessage] = useState('');
  const [selectedDocument, setSelectedDocument] = useState<string | null>(null);
  const [activeView, setActiveView] = useState<'conversation' | 'documents'>('conversation');

  const handleSendMessage = () => {
    if (message.trim()) {
      console.log('Sending message:', message);
      setMessage('');
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleStartingMenuClick = (item: { title: string }) => {
    setMessage(item.title);
  };

  

  return (
    <SidebarProvider defaultOpen={true}>
      <div className="min-h-screen flex w-full bg-background">
        <ChatSidebar />
        
        <SidebarInset className="flex h-screen flex-1">
          <div className="border-b p-2">
            <SidebarTrigger />
          </div>
          
          {/* Files/Document area - Left side */}
          <div className="flex-1 border-r bg-background">
            <DocumentsView 
              selectedDocument={selectedDocument}
              onDocumentSelect={setSelectedDocument}
            />
          </div>

          {/* Chat area - Right side */}
          <div className="flex-1 flex flex-col">
            <ChatHeader />
            
            <div className="flex-1 overflow-hidden">
              <ConversationView onStartingMenuClick={handleStartingMenuClick} />
            </div>

            <ChatInput
              message={message}
              onMessageChange={setMessage}
              onSendMessage={handleSendMessage}
              onKeyPress={handleKeyPress}
            />
          </div>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
};

export default Chat;
