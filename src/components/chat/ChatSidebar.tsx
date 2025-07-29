import React from 'react';
import { Button } from '@/components/ui/button';
import { ResizablePanelGroup, ResizablePanel, ResizableHandle } from '@/components/ui/resizable';
import { 
  Sidebar, 
  SidebarContent, 
  SidebarHeader, 
  SidebarGroup, 
  SidebarGroupContent, 
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton
} from '@/components/ui/sidebar';
import { 
  MessageCircle, 
  Plus, 
  FileText, 
  Image as ImageIcon, 
  Video, 
  Link,
  BookOpen
} from 'lucide-react';

interface Conversation {
  id: number;
  title: string;
  time: string;
  active?: boolean;
}

interface Reference {
  id: number;
  name: string;
  type: string;
  icon: any;
}

const ChatSidebar: React.FC = () => {
  const recentConversations: Conversation[] = [
    { id: 1, title: 'Calculus Fundamentals', time: '2 hours ago', active: true },
    { id: 2, title: 'Biology Cell Structure', time: 'Yesterday' },
    { id: 3, title: 'Physics Motion Laws', time: '2 days ago' },
  ];

  const references: Reference[] = [
    { id: 1, name: 'Advanced Calculus.pdf', type: 'pdf', icon: FileText },
    { id: 2, name: 'Formula Sheet.png', type: 'image', icon: ImageIcon },
    { id: 3, name: 'Lecture 5 - Derivatives', type: 'video', icon: Video },
    { id: 4, name: 'Khan Academy - Limits', type: 'link', icon: Link },
  ];

  return (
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
  );
};

export default ChatSidebar;