import React, { useState, useRef, useCallback, useEffect } from 'react';
import { toast } from 'sonner';
import { SidebarProvider, SidebarInset, SidebarTrigger } from '@/components/ui/sidebar';
import ChatSidebar from '@/components/chat/ChatSidebar';
import ChatHeader from '@/components/chat/ChatHeader';
import ConversationView from '@/components/chat/ConversationView';
import DocumentsView from '@/components/chat/DocumentsView';
import ChatInput from '@/components/chat/ChatInput';
import WelcomeScreen from '@/components/chat/WelcomeScreen';
import SettingsDialog from '@/components/settings/SettingsDialog';
import { AIService, ChatMessage } from '@/lib/aiService';
import MemoryService from '@/lib/memoryService';
import { getUserLearningContext } from '@/lib/onboardingRepo';
import { useSpaces } from '@/hooks/useSpaces';
import { ConversationSpace } from '@/lib/spacesRepo';

let activeChatSession = null;

function Chat() {
  const [message, setMessage] = useState('');
  const [images, setImages] = useState<File[]>([]);
  const [documents, setDocuments] = useState<File[]>([]);
  const [activeTab, setActiveTab] = useState('chat');
  const [isLoading, setIsLoading] = useState(false);
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [streamingMessage, setStreamingMessage] = useState('');
  const [currentStreamingModel, setCurrentStreamingModel] = useState('');
  const [isNewChat, setIsNewChat] = useState(true); // Track if this is a new chat
  const [selectedDocument, setSelectedDocument] = useState<string | null>(null);
  const [leftPanelWidth, setLeftPanelWidth] = useState(50); // Percentage
  const [isResizing, setIsResizing] = useState(false);
  const [currentSpace, setCurrentSpace] = useState<ConversationSpace | null>(null);
  const [conversationId, setConversationId] = useState(() => crypto.randomUUID()); // Generate unique conversation ID
  const containerRef = useRef<HTMLDivElement>(null);
  const { createNewSpace, createNewSpaceFromConversation, updateSpaceChatHistory, markSpaceAccessed } = useSpaces();
  const [openSettings, setOpenSettings] = useState(false);

  const handleSendMessage = async () => {
    if (!message.trim() && images.length === 0 && documents.length === 0) return;
    if (isLoading || streamingMessage) return; // Prevent sending while already processing
    
    setIsLoading(true);
    setStreamingMessage('');
    setCurrentStreamingModel('');
    setIsNewChat(false); // Switch out of new chat mode when user sends first message
    
    try {
      // Add user message to chat
      const userMessage: ChatMessage = {
        role: 'user',
        content: message,
        images: images.length > 0 ? images : undefined,
        timestamp: new Date(),
      };
      
      setChatHistory(prev => [...prev, userMessage]);
      
      // Get user learning context from onboarding data
      const userContext = await getUserLearningContext();
      
      // Clear input immediately
      const currentMessage = message;
      const currentImages = [...images];
      const currentDocuments = [...documents];
      setMessage('');
      setImages([]);
      setDocuments([]);
      
      // Start streaming
      let fullResponse = '';
      let responseModel = '';
      
      // Process with AI using streaming
      const stream = AIService.processMessageStream(
        currentMessage, 
        currentImages, 
        currentDocuments, 
        'TEXT', 
        true, // useUploadedDocuments
        conversationId, // Enable memory for this conversation
        userContext || undefined // Pass user learning context
      );
      
      for await (const chunk of stream) {
        if (chunk.isComplete) {
          responseModel = chunk.model;
          setStreamingMessage('');
          setCurrentStreamingModel('');
          break;
        } else {
          fullResponse += chunk.text;
          setStreamingMessage(fullResponse);
          setCurrentStreamingModel(chunk.model);
        }
      }
      
      // Add final AI response to chat
      const assistantMessage: ChatMessage = {
        role: 'assistant',
        content: fullResponse,
        timestamp: new Date(),
        model: responseModel,
      };
      
      setChatHistory(prev => [...prev, assistantMessage]);
      
      // Clear streaming/loading states immediately after response is complete
      setStreamingMessage('');
      setCurrentStreamingModel('');
      setIsLoading(false);
      
      // Create or update space if this is a new conversation
      if (isNewChat && currentMessage.trim()) {
        try {
          const newSpace = await createNewSpaceFromConversation(
            currentMessage, 
            fullResponse, 
            [userMessage, assistantMessage]
          );
          if (newSpace) {
            setCurrentSpace(newSpace);
            console.log('✅ Created new conversation space with AI summary:', newSpace.title);
          }
        } catch (error) {
          console.error('Error creating space:', error);
          // Don't show error to user for space creation failure
        }
      } else if (currentSpace) {
        // Update existing space with new chat history
        try {
          const updatedHistory = [...chatHistory, userMessage, assistantMessage];
          await updateSpaceChatHistory(currentSpace.id, updatedHistory);
          console.log('✅ Updated space chat history');
        } catch (error) {
          console.error('Error updating space:', error);
          // Don't show error to user for space update failure
        }
      }
      
      // Check if AI response should be saved to memory (run silently in background)
      const memoryCheck = MemoryService.shouldSaveAIResponse(fullResponse, currentMessage);
      console.log('🧠 Memory check:', memoryCheck);
      
      if (memoryCheck.shouldSave) {
        // Run memory operations in background without showing success toasts
        MemoryService.storeAIResponse(
          conversationId,
          fullResponse,
          memoryCheck.isUserRequested,
          memoryCheck.isLongResponse
        ).then(memoryResult => {
          if (memoryResult.success) {
            console.log('✅ AI response saved to memory:', memoryResult.summaryId);
            // No toast for successful memory operations - they should be silent
          } else {
            console.warn('⚠️ Failed to save AI response to memory:', memoryResult.error);
            toast.error('Failed to save response to memory');
          }
        }).catch(error => {
          console.error('❌ Error saving AI response to memory:', error);
          toast.error('Error saving response to memory');
        });
      } else {
        console.log('ℹ️ AI response not saved to memory:', memoryCheck.reason);
      }
      
    } catch (error) {
      console.error('Error processing message:', error);
      
      // Clear streaming state on error
      setStreamingMessage('');
      setCurrentStreamingModel('');
      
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
      // Only set loading to false if it wasn't already set earlier
      // This handles the error case where loading states weren't cleared
      if (isLoading) {
        setIsLoading(false);
        setStreamingMessage('');
        setCurrentStreamingModel('');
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
    
    switch (action) {
      case 'create-flashcards':
        // TODO: Implement flashcard creation logic
        toast.info('Flashcard creation coming soon!');
        break;
      case 'create-quiz':
        // TODO: Implement quiz creation logic
        toast.info('Quiz creation coming soon!');
        break;
      case 'create-test':
        // TODO: Implement test creation logic
        toast.info('Test creation coming soon!');
        break;
      default:
        console.log('Unknown action:', action);
    }
  };

  const handleNewChat = () => {
    // Clear current chat and start fresh
    setChatHistory([]);
    setMessage('');
    setImages([]);
    setDocuments([]);
    setStreamingMessage('');
    setCurrentStreamingModel('');
    setIsNewChat(true); // Set to new chat mode
    setCurrentSpace(null); // Clear current space
    setConversationId(crypto.randomUUID()); // Generate new conversation ID
    console.log('🧠 Memory enabled for new conversation:', conversationId);
  };

  const handleSpaceSelect = async (space: ConversationSpace) => {
    // Load the selected space's conversation
    console.log('🔄 Loading space:', space.title);
    console.log('📝 Chat history length:', space.chat_history?.length || 0);
    console.log('💬 Chat history:', space.chat_history);
    
    setChatHistory(space.chat_history || []);
    setCurrentSpace(space);
    setIsNewChat(false);
    setMessage('');
    setImages([]);
    setDocuments([]);
    setStreamingMessage('');
    setCurrentStreamingModel('');
    setConversationId(crypto.randomUUID()); // Generate new conversation ID for continued chat
    
    // Mark space as accessed
    try {
      await markSpaceAccessed(space.id);
    } catch (error) {
      console.error('Error marking space as accessed:', error);
    }
    
    console.log('✅ Loaded space:', space.title);
    console.log('🧠 Memory enabled for continued conversation:', conversationId);
  };

  const handleSearch = () => {
    // TODO: Implement search functionality
    toast.info('Search functionality coming soon!');
  };

  const handleExplore = () => {
    // TODO: Implement explore functionality  
    toast.info('Explore functionality coming soon!');
  };

  const handleHistory = () => {
    // TODO: Implement history functionality
    toast.info('Chat history functionality coming soon!');
  };

  const handleFeedback = () => {
    // TODO: Implement feedback functionality
    toast.info('Thanks for wanting to give feedback! Feature coming soon.');
  };

  const handlePromptSelect = (prompt: string) => {
    // Set the selected prompt as the message and automatically send it
    setMessage(prompt);
    // Use setTimeout to ensure state is updated before sending
    setTimeout(() => {
      handleSendMessage();
    }, 0);
  };

  const handleHighlightAction = async (
    action: 'explain' | 'chat' | 'quiz' | 'flashcards',
    selectedText: string,
    documentContext: string,
    documentName: string
  ) => {
    console.log('Highlight action:', action, 'Text:', selectedText, 'Doc:', documentName);

    // Switch to chat tab if not already there
    if (activeTab !== 'chat') {
      setActiveTab('chat');
    }

    let prompt = '';
    
    switch (action) {
      case 'explain':
        prompt = `Please explain the following text from "${documentName}":\n\n"${selectedText}"`;
        break;
      case 'chat':
        // For chat, just populate the input with context, let user add their question
        setMessage(`Regarding this text from "${documentName}": "${selectedText}"\n\n`);
        return; // Don't auto-send for chat
      case 'quiz':
        prompt = `Create a quiz with 5 questions based on the following text from "${documentName}":\n\n"${selectedText}"`;
        break;
      case 'flashcards':
        prompt = `Create flashcards (question and answer pairs) based on the following text from "${documentName}":\n\n"${selectedText}"`;
        break;
    }

    // Set the message and send it
    setMessage(prompt);
    
    // Use setTimeout to ensure state is updated before sending
    setTimeout(() => {
      handleSendMessage();
    }, 100);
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
        <ChatSidebar 
          onNewChat={handleNewChat}
          onSearch={handleSearch}
          onExplore={handleExplore}
          onHistory={handleHistory}
          onFeedback={handleFeedback}
          onSpaceSelect={handleSpaceSelect}
          onOpenSettings={() => setOpenSettings(true)}
        />
        
        <SidebarInset className="flex flex-col h-screen flex-1">
          <ChatHeader 
            activeTab={activeTab} 
            onTabChange={setActiveTab}
            currentMessage={message}
            hasImages={images.length > 0}
          />

          {/* Conditional Layout based on chat state */}
          {isNewChat ? (
            /* New Chat Layout - Clean and Centered */
            <div className="flex-1 flex flex-col">
              <WelcomeScreen onPromptSelect={handlePromptSelect} />

              {/* Chat Input - Always at bottom */}
              <div className="border-t border-gray-200 bg-white">
                <ChatInput
                  message={message}
                  onMessageChange={setMessage}
                  onSendMessage={handleSendMessage}
                  onKeyPress={handleKeyPress}
                  onImagesChange={handleImagesChange}
                  onDocumentsChange={handleDocumentsChange}
                  images={images}
                  documents={documents}
                  currentModel={currentStreamingModel || "Gemini 2.0 Flash"}
                  isLoading={isLoading}
                  isStreaming={!!streamingMessage}
                  chatHistory={chatHistory}
                />
              </div>
            </div>
          ) : (
            /* Existing Split Screen Layout for Active Conversations */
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
                  onHighlightAction={handleHighlightAction}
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
                    streamingMessage={streamingMessage}
                    activeTab={activeTab}
                    onTabChange={setActiveTab}
                  />
                </div>

                {/* Only show ChatInput when on the Chat tab */}
                {activeTab === 'chat' && (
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
                      currentModel={currentStreamingModel || "Gemini 2.0 Flash"}
                      isLoading={isLoading}
                      isStreaming={!!streamingMessage}
                      chatHistory={chatHistory}
                    />
                  </div>
                )}
              </div>
            </div>
          )}
        </SidebarInset>
        {/* Settings Modal */}
        <SettingsDialog open={openSettings} onOpenChange={setOpenSettings} />
      </div>
    </SidebarProvider>
  );
};

export default Chat;
