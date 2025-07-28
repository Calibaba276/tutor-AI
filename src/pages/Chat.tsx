import React, { useState } from 'react';
import genAI  from '@/lib/geminiCall';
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

function Chat() {

  const [prompt, setPrompt] = useState('');
  const [response, setResponse] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  async function handleSubmit(e)
  {
    e.preventDefault();
    setLoading(true);
    setResponse("");
    setError(null);
  }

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

  const startingMenuItems = [
    {
      id: 1,
      title: 'Explain key concepts',
      icon: '📚',
      bgColor: 'bg-gradient-to-br from-blue-400 to-blue-600'
    },
    {
      id: 2,
      title: 'Generate practice questions',
      icon: '✨',
      bgColor: 'bg-gradient-to-br from-purple-400 to-pink-500'
    },
    {
      id: 3,
      title: 'Summarize my materials',
      icon: '📝',
      bgColor: 'bg-gradient-to-br from-green-400 to-green-600'
    },
    {
      id: 4,
      title: 'Create a study plan',
      icon: '🧠',
      bgColor: 'bg-gradient-to-br from-orange-400 to-red-500'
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

  const handleStartingMenuClick = (item: typeof startingMenuItems[0]) => {
    setMessage(item.title);
  };

  const renderConversationView = () => (
    <div className="flex-1 flex">
      {/* Chat Messages Area */}
      <div className="flex-1 flex flex-col bg-white">
        <div className="flex-1 overflow-y-auto p-6">
          <div className="max-w-4xl mx-auto h-full">
            {/* Starting Menu */}
            <div className="flex flex-col items-center justify-center h-full space-y-6">
              {/* Brain Icon */}
              <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-600 rounded-3xl flex items-center justify-center shadow-lg">
                <span className="text-3xl">🧠</span>
              </div>
              
              {/* Main Heading */}
              <div className="text-center space-y-2">
                <h2 className="text-3xl font-bold text-gray-900">Ready to learn together?</h2>
                <p className="text-lg text-gray-600">I've analyzed your materials. Ask me anything!</p>
              </div>

              {/* Menu Items Grid */}
              <div className="grid grid-cols-2 gap-6 w-full max-w-2xl">
                {startingMenuItems.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => handleStartingMenuClick(item)}
                    className="flex flex-col items-center space-y-3 p-6 bg-white rounded-2xl shadow-sm hover:shadow-md transition-all duration-200 hover:-translate-y-1 border border-gray-100"
                  >
                    <div className={`w-16 h-16 ${item.bgColor} rounded-2xl flex items-center justify-center shadow-md`}>
                      <span className="text-2xl">{item.icon}</span>
                    </div>
                    <span className="text-gray-700 font-medium text-center">{item.title}</span>
                  </button>
                ))}
              </div>
            </div>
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
                            className="w-full justify-start p-4 rounded-lg mb-3"
                          >
                            <div className="flex flex-col items-start w-full">
                              <span className="font-medium text-sm">{conversation.title}</span>
                              <span className="text-xs text-gray-500 mt-1">{conversation.time}</span>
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

        <SidebarInset className="flex flex-col h-screen">
          {/* Header - Now sticky */}
          <header className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 z-20">
            <div className="flex items-center justify-between">
              <div className="flex items-center justify-center space-x-4 flex-1">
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
                <Button className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white">
                  <UserPlus className="w-4 h-4 mr-2" />
                  Sign Up
                </Button>
              </div>
            </div>
          </header>

          {/* Main Content - Adjusted height to account for sticky header and footer */}
          <div className="flex-1 overflow-hidden">
            {activeView === 'conversation' ? renderConversationView() : renderDocumentsView()}
          </div>

          {/* Chat Input - Only show in conversation view - Now sticky */}
          {activeView === 'conversation' && (
            <div className="sticky bottom-0 bg-white border-t border-gray-200 p-6 shadow-lg z-10">
              <div className="max-w-4xl mx-auto">
                <div className="flex items-center space-x-3 bg-gray-50 rounded-full p-2 border border-gray-200 shadow-sm">
                  <Button variant="ghost" size="sm" className="text-gray-500 ml-2">
                    <Paperclip className="w-4 h-4" />
                  </Button>
                  <div className="flex-1 relative">
                    <input
                      type="text"
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      onKeyPress={handleKeyPress}
                      placeholder="Ask me anything about your materials..."
                      className="w-full bg-transparent border-0 outline-none px-2 py-2 text-gray-700 placeholder-gray-500"
                    />
                  </div>
                  <Button variant="ghost" size="sm" className="text-gray-500">
                    <Mic className="w-4 h-4" />
                  </Button>
                  <Button
                    onClick={handleSendMessage}
                    disabled={!message.trim()}
                    className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 disabled:opacity-50 rounded-full w-10 h-10 p-0 mr-1"
                    size="sm"
                  >
                    <Send className="w-4 h-4" />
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
