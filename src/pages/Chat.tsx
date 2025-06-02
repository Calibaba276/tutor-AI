
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { ResizablePanelGroup, ResizablePanel, ResizableHandle } from '@/components/ui/resizable';
import { 
  SidebarProvider, 
  Sidebar, 
  SidebarContent, 
  SidebarHeader, 
  SidebarGroup, 
  SidebarGroupContent, 
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarInset
} from '@/components/ui/sidebar';
import { 
  MessageCircle, 
  Plus, 
  FileText, 
  Image as ImageIcon, 
  Video, 
  Link,
  Share,
  UserPlus,
  Paperclip,
  Mic,
  Send,
  BookOpen,
  Sparkles,
  Download,
  Eye,
  MoreHorizontal
} from 'lucide-react';

const Chat = () => {
  const [message, setMessage] = useState('');
  const [selectedDocument, setSelectedDocument] = useState<string | null>(null);
  const [activeView, setActiveView] = useState<'conversation' | 'documents'>('conversation');

  const recentConversations = [
    { id: 1, title: 'Calculus Fundamentals', time: '2 hours ago', active: true },
    { id: 2, title: 'Biology Cell Structure', time: 'Yesterday' },
    { id: 3, title: 'Physics Motion Laws', time: '2 days ago' },
  ];

  const references = [
    { id: 1, name: 'Advanced Calculus.pdf', type: 'pdf', icon: FileText },
    { id: 2, name: 'Formula Sheet.png', type: 'image', icon: ImageIcon },
    { id: 3, name: 'Lecture 5 - Derivatives', type: 'video', icon: Video },
    { id: 4, name: 'Khan Academy - Limits', type: 'link', icon: Link },
  ];

  const documents = [
    {
      id: 1,
      name: 'Advanced Calculus.pdf',
      size: '2.4 MB',
      pages: '156 pages',
      type: 'pdf'
    },
    {
      id: 2,
      name: 'Formula Sheet.png',
      size: '1.2 MB',
      pages: '1 pages',
      type: 'image'
    },
    {
      id: 3,
      name: 'Lecture 5 - Derivatives',
      size: '45.6 MB',
      pages: '12:34',
      type: 'video'
    },
    {
      id: 4,
      name: 'Khan Academy - Limits',
      external: true,
      type: 'link'
    },
    {
      id: 5,
      name: 'Practice Problems.pdf',
      size: '890 KB',
      pages: '24 pages',
      type: 'pdf'
    }
  ];

  const chatMessages = [
    {
      id: 1,
      type: 'user',
      content: 'Can you explain the concept of limits in calculus?',
      timestamp: '10:30 AM'
    },
    {
      id: 2,
      type: 'ai',
      content: 'Based on your Advanced Calculus.pdf, limits are fundamental to calculus. A limit describes the value that a function approaches as the input approaches some value. For example, the limit of f(x) = x² as x approaches 2 is 4.',
      timestamp: '10:31 AM',
      references: ['Advanced Calculus.pdf']
    },
    {
      id: 3,
      type: 'user',
      content: 'Can you show me some practice problems?',
      timestamp: '10:35 AM'
    },
    {
      id: 4,
      type: 'ai',
      content: 'I found several practice problems in your materials. From Practice Problems.pdf, here are some limit exercises you can work on: 1) Find lim(x→3) (x² - 9)/(x - 3), 2) Evaluate lim(x→0) sin(x)/x',
      timestamp: '10:36 AM',
      references: ['Practice Problems.pdf']
    }
  ];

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

  const renderConversationView = () => (
    <div className="flex-1 flex">
      {/* Chat Messages Area */}
      <div className="flex-1 flex flex-col bg-white">
        <div className="flex-1 overflow-y-auto p-6">
          <div className="max-w-4xl mx-auto space-y-6">
            {chatMessages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-3xl rounded-lg p-4 ${
                    msg.type === 'user'
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 text-gray-900'
                  }`}
                >
                  <p className="mb-2">{msg.content}</p>
                  {msg.references && (
                    <div className="flex flex-wrap gap-2 mt-3">
                      {msg.references.map((ref, index) => (
                        <span
                          key={index}
                          className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-blue-100 text-blue-800"
                        >
                          <FileText className="w-3 h-3 mr-1" />
                          {ref}
                        </span>
                      ))}
                    </div>
                  )}
                  <div className="flex justify-between items-center mt-2">
                    <span className={`text-xs ${msg.type === 'user' ? 'text-blue-200' : 'text-gray-500'}`}>
                      {msg.timestamp}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  const renderDocumentsView = () => (
    <div className="flex-1 flex">
      {/* Documents Panel */}
      <div className="w-1/2 border-r border-gray-200 bg-white">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-gray-900">Your Materials</h2>
            <span className="text-sm text-gray-500">5 documents uploaded</span>
          </div>

          <div className="space-y-3">
            {documents.map((doc) => (
              <div
                key={doc.id}
                className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors"
                onClick={() => setSelectedDocument(doc.name)}
              >
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
                    <FileText className="w-5 h-5 text-red-600" />
                  </div>
                  <div>
                    <h3 className="font-medium text-gray-900">{doc.name}</h3>
                    <div className="flex items-center space-x-2 text-sm text-gray-500">
                      {doc.size && <span>{doc.size}</span>}
                      {doc.pages && <span>{doc.pages}</span>}
                      {doc.external && (
                        <>
                          <span>External</span>
                          <span>Web</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>
                <Button variant="ghost" size="sm">
                  <MoreHorizontal className="w-4 h-4" />
                </Button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Document Preview */}
      <div className="w-1/2 bg-gray-50 flex flex-col">
        {selectedDocument ? (
          <div className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Advanced Calculus.pdf</h3>
              <div className="flex items-center space-x-2">
                <Button variant="ghost" size="sm">
                  <Eye className="w-4 h-4 mr-2" />
                  View
                </Button>
                <Button variant="ghost" size="sm">
                  <Download className="w-4 h-4 mr-2" />
                  Download
                </Button>
              </div>
            </div>
            <div className="bg-white rounded-lg border border-gray-200 p-8 text-center">
              <div className="text-gray-400 mb-4">
                <FileText className="w-16 h-16 mx-auto" />
              </div>
              <h4 className="text-lg font-medium text-gray-900 mb-2">Document Preview</h4>
              <p className="text-gray-600 mb-6">PDF content will be displayed here</p>
              <Button className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800">
                Open Full View
              </Button>
            </div>
          </div>
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <div className="w-24 h-24 bg-gray-200 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <FileText className="w-12 h-12 text-gray-400" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Select a Document</h3>
              <p className="text-gray-600">Choose a document from the list to preview it here</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-gray-50">
        <Sidebar className="border-r border-gray-200">
          <SidebarHeader className="p-4 border-b border-gray-200">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-purple-600 rounded-xl flex items-center justify-center">
                <span className="text-white font-bold text-lg">🧠</span>
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">tutor.AI</h1>
                <p className="text-sm text-gray-500">Your Learning Companion</p>
              </div>
            </div>
            <Button className="w-full mt-4 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800">
              <Plus className="w-4 h-4 mr-2" />
              New Chat
            </Button>
          </SidebarHeader>

          <SidebarContent className="flex-1 overflow-hidden">
            <ResizablePanelGroup direction="vertical" className="flex-1">
              <ResizablePanel defaultSize={60} minSize={30}>
                <SidebarGroup>
                  <SidebarGroupLabel className="flex items-center px-4 py-2">
                    <MessageCircle className="w-4 h-4 mr-2" />
                    Recent Conversations
                  </SidebarGroupLabel>
                  <SidebarGroupContent className="px-2">
                    <SidebarMenu>
                      {recentConversations.map((conversation) => (
                        <SidebarMenuItem key={conversation.id}>
                          <SidebarMenuButton 
                            isActive={conversation.active}
                            className="w-full justify-start p-3 rounded-lg"
                          >
                            <div className="flex flex-col items-start w-full">
                              <span className="font-medium text-sm">{conversation.title}</span>
                              <span className="text-xs text-gray-500">{conversation.time}</span>
                            </div>
                          </SidebarMenuButton>
                        </SidebarMenuItem>
                      ))}
                    </SidebarMenu>
                  </SidebarGroupContent>
                </SidebarGroup>
              </ResizablePanel>

              <ResizableHandle withHandle />

              <ResizablePanel defaultSize={40} minSize={20}>
                <SidebarGroup>
                  <SidebarGroupLabel className="flex items-center justify-between px-4 py-2">
                    <div className="flex items-center">
                      <BookOpen className="w-4 h-4 mr-2" />
                      References
                    </div>
                    <span className="text-xs bg-gray-200 px-2 py-1 rounded-full">4</span>
                  </SidebarGroupLabel>
                  <SidebarGroupContent className="px-2">
                    <SidebarMenu>
                      {references.map((ref) => (
                        <SidebarMenuItem key={ref.id}>
                          <SidebarMenuButton className="w-full justify-start p-2 rounded-lg">
                            <ref.icon className="w-4 h-4 mr-2 text-gray-500" />
                            <span className="text-sm truncate">{ref.name}</span>
                          </SidebarMenuButton>
                        </SidebarMenuItem>
                      ))}
                    </SidebarMenu>
                  </SidebarGroupContent>
                </SidebarGroup>
              </ResizablePanel>
            </ResizablePanelGroup>
          </SidebarContent>
        </Sidebar>

        <SidebarInset className="flex flex-col">
          {/* Header */}
          <header className="bg-white border-b border-gray-200 px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <Button 
                  variant={activeView === 'conversation' ? 'default' : 'ghost'} 
                  size="sm" 
                  className={activeView === 'conversation' ? 'bg-blue-600 text-white' : 'text-gray-600'}
                  onClick={() => setActiveView('conversation')}
                >
                  <MessageCircle className="w-4 h-4 mr-2" />
                  Conversation
                </Button>
                <Button 
                  variant={activeView === 'documents' ? 'default' : 'ghost'} 
                  size="sm" 
                  className={activeView === 'documents' ? 'bg-blue-600 text-white' : 'text-gray-600'}
                  onClick={() => setActiveView('documents')}
                >
                  <FileText className="w-4 h-4 mr-2" />
                  Documents
                </Button>
              </div>
              
              <div className="flex items-center space-x-2">
                <Button variant="ghost" size="sm" className="text-gray-600">
                  <Share className="w-4 h-4 mr-2" />
                  Share
                </Button>
                <Button className="bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white">
                  <UserPlus className="w-4 h-4 mr-2" />
                  Sign Up
                </Button>
              </div>
            </div>
          </header>

          {/* Main Content */}
          {activeView === 'conversation' ? renderConversationView() : renderDocumentsView()}

          {/* Chat Input - Only show in conversation view */}
          {activeView === 'conversation' && (
            <div className="bg-white border-t border-gray-200 p-6">
              <div className="max-w-4xl mx-auto">
                <div className="flex items-center space-x-3">
                  <Button variant="ghost" size="sm" className="text-gray-500">
                    <Paperclip className="w-4 h-4" />
                  </Button>
                  <div className="flex-1 relative">
                    <Textarea
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      onKeyPress={handleKeyPress}
                      placeholder="Ask me anything about your materials..."
                      className="min-h-[50px] resize-none pr-12 border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                    />
                    <Button
                      onClick={handleSendMessage}
                      disabled={!message.trim()}
                      className="absolute right-2 top-2 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 disabled:opacity-50"
                      size="sm"
                    >
                      <Send className="w-4 h-4" />
                    </Button>
                  </div>
                  <Button variant="ghost" size="sm" className="text-gray-500">
                    <Mic className="w-4 h-4" />
                  </Button>
                </div>
                <p className="text-xs text-gray-500 text-center mt-3">
                  I focus exclusively on your uploaded materials and learning goals.
                </p>
              </div>
            </div>
          )}
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
};

export default Chat;
