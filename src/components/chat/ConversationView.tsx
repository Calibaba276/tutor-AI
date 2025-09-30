import React, { useEffect, useRef, useState } from 'react';
import { ChatMessage } from '@/lib/aiService';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { FileText, Lightbulb, MessageCircle, CreditCard, HelpCircle, ClipboardList } from 'lucide-react';
import MarkdownRenderer from '@/utils/markdownRenderer';
import FlashcardDialog, { FlashcardSetData } from './FlashcardDialog';

interface ConversationViewProps {
  chatHistory: ChatMessage[];
  isLoading: boolean;
  onActionClick: (action: string) => void;
  streamingMessage?: string;
  activeTab?: string;
  onTabChange?: (tab: string) => void;
}

const ConversationView: React.FC<ConversationViewProps> = ({ 
  chatHistory, 
  isLoading, 
  onActionClick,
  streamingMessage,
  activeTab = 'chat',
  onTabChange
}) => {
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const hasDocuments = chatHistory.some(msg => msg.documents && msg.documents.length > 0);
  
  const [currentTab, setCurrentTab] = useState(activeTab);
  const [showFlashcardDialog, setShowFlashcardDialog] = useState(false);

  // Sync with prop changes
  useEffect(() => {
    setCurrentTab(activeTab);
  }, [activeTab]);

  // Handle tab change
  const handleTabChange = (tab: string) => {
    setCurrentTab(tab);
    onTabChange?.(tab);
  };

  // Handle flashcard creation
  const handleCreateFlashcardSet = (data: FlashcardSetData) => {
    console.log('Creating flashcard set:', data);
    // TODO: Implement flashcard creation logic
    onActionClick('create-flashcards');
  };

  // Auto-scroll to bottom when new messages or streaming content arrives
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory.length, streamingMessage]);

  // Render chat content
  const renderChatContent = () => {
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

  // Render flashcards content
  const renderFlashcardsContent = () => {
    return (
      <div className="h-full flex items-center justify-center p-8">
        <div className="text-center max-w-md">
          <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <CreditCard className="w-8 h-8 text-blue-600" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">Flashcards</h3>
          <p className="text-gray-600 mb-4">
            Create and review flashcards based on your uploaded materials.
          </p>
          <Button onClick={() => setShowFlashcardDialog(true)} className="bg-blue-600 hover:bg-blue-700">
            Create Flashcards
          </Button>
        </div>
      </div>
    );
  };

  // Render quizzes content
  const renderQuizzesContent = () => {
    return (
      <div className="h-full flex items-center justify-center p-8">
        <div className="text-center max-w-md">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <HelpCircle className="w-8 h-8 text-green-600" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">Quizzes</h3>
          <p className="text-gray-600 mb-4">
            Test your knowledge with AI-generated quizzes from your study materials.
          </p>
          <Button onClick={() => onActionClick('create-quiz')} className="bg-green-600 hover:bg-green-700">
            Create Quiz
          </Button>
        </div>
      </div>
    );
  };

  // Render tests content
  const renderTestsContent = () => {
    return (
      <div className="h-full flex items-center justify-center p-8">
        <div className="text-center max-w-md">
          <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <ClipboardList className="w-8 h-8 text-purple-600" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">Tests</h3>
          <p className="text-gray-600 mb-4">
            Take comprehensive tests to evaluate your understanding.
          </p>
          <Button onClick={() => onActionClick('create-test')} className="bg-purple-600 hover:bg-purple-700">
            Create Test
          </Button>
        </div>
      </div>
    );
  };

  return (
    <Tabs value={currentTab} onValueChange={handleTabChange} className="h-full flex flex-col">
      {/* Fixed Header with Tabs */}
      <div className="sticky top-0 z-10 border-b bg-white px-4 py-2 shadow-sm">
        <TabsList className="grid w-full max-w-md grid-cols-4 bg-gray-100 mx-auto">
          <TabsTrigger value="chat" className="flex items-center gap-2">
            <MessageCircle className="w-4 h-4" />
            <span className="hidden sm:inline">Chat</span>
          </TabsTrigger>
          <TabsTrigger value="flashcards" className="flex items-center gap-2">
            <CreditCard className="w-4 h-4" />
            <span className="hidden sm:inline">Flashcards</span>
          </TabsTrigger>
          <TabsTrigger value="quizzes" className="flex items-center gap-2">
            <HelpCircle className="w-4 h-4" />
            <span className="hidden sm:inline">Quizzes</span>
          </TabsTrigger>
          <TabsTrigger value="tests" className="flex items-center gap-2">
            <ClipboardList className="w-4 h-4" />
            <span className="hidden sm:inline">Tests</span>
          </TabsTrigger>
        </TabsList>
      </div>

      {/* Tab Content */}
      <TabsContent value="chat" className="flex-1 mt-0 overflow-hidden">
        {renderChatContent()}
      </TabsContent>
      
      <TabsContent value="flashcards" className="flex-1 mt-0 overflow-hidden">
        {renderFlashcardsContent()}
      </TabsContent>
      
      <TabsContent value="quizzes" className="flex-1 mt-0 overflow-hidden">
        {renderQuizzesContent()}
      </TabsContent>
      
      <TabsContent value="tests" className="flex-1 mt-0 overflow-hidden">
        {renderTestsContent()}
      </TabsContent>

      {/* Flashcard Dialog */}
      <FlashcardDialog
        open={showFlashcardDialog}
        onOpenChange={setShowFlashcardDialog}
        onCreateSet={handleCreateFlashcardSet}
      />
    </Tabs>
  );
};

export default ConversationView;