import React from 'react';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Switch } from '@/components/ui/switch';
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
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
  Settings,
  CreditCard,
  LogOut,
  ChevronUp,
  Moon
} from 'lucide-react';
import { useUserProfile } from '@/hooks/useUserProfile';
import { useAuth } from '@/hooks/useAuth';

interface RecentItem {
  id: number;
  title: string;
  type: 'document' | 'chat';
}

interface ChatSidebarProps {
  onNewChat?: () => void;
  onSearch?: () => void;
  onExplore?: () => void;
  onHistory?: () => void;
  onFeedback?: () => void;
}

const ChatSidebar: React.FC<ChatSidebarProps> = ({
  onNewChat,
  onSearch,
  onExplore, 
  onHistory,
  onFeedback
}) => {
  const sidebar = useSidebar();
  const collapsed = !sidebar?.open;
  const { name: userName, isLoading: userLoading } = useUserProfile();
  const { signOut } = useAuth();
  const [isDarkMode, setIsDarkMode] = React.useState(false);
  
  const recentItems: RecentItem[] = [
    { id: 1, title: 'Matrices and Determinants', type: 'document' },
    { id: 2, title: 'Generative AI Full Course', type: 'chat' },
  ];

  const spaces = [
    { id: 1, name: 'Calebabs207@Gmail.Com' }
  ];

  // Generate initials from user name
  const getInitials = (name: string | null): string => {
    if (!name) return 'U';
    return name
      .split(' ')
      .map(n => n.charAt(0))
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const handleLogout = async () => {
    try {
      await signOut();
    } catch (error) {
      console.error('Error logging out:', error);
    }
  };

  return (
    <Sidebar className="bg-background border-r">
      <div className="border-b">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <img src='../src/images/tutor-ai-no-name.png' alt='Logo' className="w-24 h-24 -m-2" />
            {!collapsed && <span className="font-semibold">tutor.AI</span>}
          </div>

        </div>
      </div>

      <SidebarContent className="flex-1">
        <div className="p-2 space-y-1">
          <SidebarMenuButton 
            className="w-full justify-start"
            onClick={onNewChat}
          >
            <Plus className="w-4 h-4" />
            {!collapsed && <span>New Chat</span>}
          </SidebarMenuButton>
          
          <SidebarMenuButton 
            className="w-full justify-start"
            onClick={onSearch}
          >
            <Search className="w-4 h-4" />
            {!collapsed && <span>Search</span>}
          </SidebarMenuButton>
          
          <SidebarMenuButton 
            className="w-full justify-start"
            onClick={onExplore}
          >
            <Compass className="w-4 h-4" />
            {!collapsed && <span>Explore</span>}
          </SidebarMenuButton>
          
          <SidebarMenuButton 
            className="w-full justify-start"
            onClick={onHistory}
          >
            <History className="w-4 h-4" />
            {!collapsed && <span>History</span>}
          </SidebarMenuButton>
        </div>

        {!collapsed && (
          <>
            <SidebarGroup>
              <SidebarGroupLabel className="px-4 py-2 text-xs font-medium text-muted-foreground">
                Spaces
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

            <div className="flex-1"></div>

            <SidebarGroup>
              <SidebarGroupLabel className="px-4 py-2 text-xs font-medium text-muted-foreground">
                Help Improve the App
              </SidebarGroupLabel>
              <SidebarGroupContent className="px-2">
                <SidebarMenu>
                  <SidebarMenuItem>
                    <SidebarMenuButton 
                      className="w-full justify-start"
                      onClick={onFeedback}
                    >
                      <HelpCircle className="w-4 h-4" />
                      <span className="text-sm">Feedback</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </>
        )}
      </SidebarContent>

      <SidebarFooter className="p-4 border-t">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="w-full justify-between p-2">
              <div className="flex items-center space-x-3">
                <Avatar className="w-8 h-8">
                  <AvatarImage src="/placeholder.svg" />
                  <AvatarFallback>{getInitials(userName)}</AvatarFallback>
                </Avatar>
                {!collapsed && (
                  <div className="flex-1 min-w-0 text-left">
                    <p className="text-sm font-medium truncate">
                      {userLoading ? 'Loading...' : (userName || 'User')}
                    </p>
                    <p className="text-xs text-muted-foreground">Free Plan</p>
                  </div>
                )}
              </div>
              {!collapsed && <ChevronUp className="w-4 h-4" />}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuItem>
              <Settings className="w-4 h-4 mr-2" />
              Settings
            </DropdownMenuItem>
            <DropdownMenuItem>
              <CreditCard className="w-4 h-4 mr-2" />
              Pricing
            </DropdownMenuItem>
            <DropdownMenuItem>
              <History className="w-4 h-4 mr-2" />
              History
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="justify-between">
              <div className="flex items-center">
                <Moon className="w-4 h-4 mr-2" />
                Dark mode
              </div>
              <Switch
                checked={isDarkMode}
                onCheckedChange={setIsDarkMode}
              />
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={handleLogout} className="text-red-600">
              <LogOut className="w-4 h-4 mr-2" />
              Log out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarFooter>
    </Sidebar>
  );
};

export default ChatSidebar;