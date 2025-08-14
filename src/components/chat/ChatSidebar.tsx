import React from 'react';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { 
  Sidebar, 
  SidebarContent, 
  SidebarGroup, 
  SidebarGroupContent, 
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
  useSidebar
} from '@/components/ui/sidebar';
import { 
  Plus, 
  Search, 
  Compass, 
  History, 
  FileText, 
  Folder,
  HelpCircle,
  MessageSquare,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';

interface RecentItem {
  id: number;
  title: string;
  type: 'document' | 'chat';
}

const ChatSidebar: React.FC = () => {
  const sidebar = useSidebar();
  const collapsed = !sidebar?.open;
  
  const recentItems: RecentItem[] = [
    { id: 1, title: 'Matrices and Determinants', type: 'document' },
    { id: 2, title: 'Generative AI Full Course', type: 'chat' },
  ];

  const spaces = [
    { id: 1, name: 'Calebabs207@Gmail.Com' }
  ];

  return (
    <Sidebar className="bg-background border-r">
      <div className="p-4 border-b">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="w-6 h-6 bg-foreground rounded-sm flex items-center justify-center">
              <span className="text-background font-bold text-xs">🧠</span>
            </div>
            {!collapsed && <span className="font-semibold">YouLearn</span>}
          </div>
          {!collapsed && (
            <Button variant="ghost" size="sm">
              <ChevronLeft className="w-4 h-4" />
            </Button>
          )}
        </div>
      </div>

      <SidebarContent className="flex-1">
        <div className="p-2 space-y-1">
          <SidebarMenuButton className="w-full justify-start">
            <Plus className="w-4 h-4" />
            {!collapsed && <span>Add content</span>}
          </SidebarMenuButton>
          
          <SidebarMenuButton className="w-full justify-start">
            <Search className="w-4 h-4" />
            {!collapsed && <span>Search</span>}
          </SidebarMenuButton>
          
          <SidebarMenuButton className="w-full justify-start">
            <Compass className="w-4 h-4" />
            {!collapsed && <span>Explore</span>}
          </SidebarMenuButton>
          
          <SidebarMenuButton className="w-full justify-start">
            <History className="w-4 h-4" />
            {!collapsed && <span>History</span>}
          </SidebarMenuButton>
        </div>

        {!collapsed && (
          <>
            <SidebarGroup>
              <SidebarGroupLabel className="px-4 py-2 text-xs font-medium text-muted-foreground">
                Recents
              </SidebarGroupLabel>
              <SidebarGroupContent className="px-2">
                <SidebarMenu>
                  {recentItems.map((item) => (
                    <SidebarMenuItem key={item.id}>
                      <SidebarMenuButton className="w-full justify-start">
                        <div className="w-2 h-2 bg-green-500 rounded-full" />
                        <span className="text-sm truncate">{item.title}</span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>

            <div className="px-4 py-2">
              <SidebarMenuButton className="w-full justify-start">
                <Folder className="w-4 h-4" />
                <span>Files</span>
              </SidebarMenuButton>
            </div>

            <SidebarGroup>
              <SidebarGroupLabel className="px-4 py-2 text-xs font-medium text-muted-foreground">
                Spaces
              </SidebarGroupLabel>
              <SidebarGroupContent className="px-2">
                <SidebarMenu>
                  <SidebarMenuItem>
                    <SidebarMenuButton className="w-full justify-start">
                      <Plus className="w-4 h-4" />
                      <span className="text-sm">Create Space</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  {spaces.map((space) => (
                    <SidebarMenuItem key={space.id}>
                      <SidebarMenuButton className="w-full justify-start">
                        <div className="w-4 h-4 bg-muted rounded flex items-center justify-center">
                          <span className="text-xs">📧</span>
                        </div>
                        <span className="text-sm truncate">{space.name}</span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>

            <SidebarGroup>
              <SidebarGroupLabel className="px-4 py-2 text-xs font-medium text-muted-foreground">
                Help & Tools
              </SidebarGroupLabel>
              <SidebarGroupContent className="px-2">
                <SidebarMenu>
                  <SidebarMenuItem>
                    <SidebarMenuButton className="w-full justify-start">
                      <HelpCircle className="w-4 h-4" />
                      <span className="text-sm">Feedback</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton className="w-full justify-start">
                      <MessageSquare className="w-4 h-4" />
                      <span className="text-sm">Quick Guide</span>
                      <div className="ml-auto w-2 h-2 bg-green-500 rounded-full"></div>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </>
        )}
      </SidebarContent>

      <SidebarFooter className="p-4 border-t">
        <div className="flex items-center space-x-3">
          <Avatar className="w-8 h-8">
            <AvatarImage src="/placeholder.svg" />
            <AvatarFallback>CB</AvatarFallback>
          </Avatar>
          {!collapsed && (
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">Caleb Babatunde</p>
              <p className="text-xs text-muted-foreground">Free Plan</p>
            </div>
          )}
        </div>
      </SidebarFooter>
    </Sidebar>
  );
};

export default ChatSidebar;