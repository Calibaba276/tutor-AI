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
  Moon,
  MoreHorizontal,
  Pencil,
  Trash2
} from 'lucide-react';
import { useUserProfile } from '@/hooks/useUserProfile';
import { useAuth } from '@/hooks/useAuth';
import { useSpaces } from '@/hooks/useSpaces';
import { ConversationSpace } from '@/lib/spacesRepo';
import { useTheme } from 'next-themes';

interface ChatSidebarProps {
  onNewChat?: () => void;
  onSearch?: () => void;
  onExplore?: () => void;
  onHistory?: () => void;
  onFeedback?: () => void;
  onSpaceSelect?: (space: ConversationSpace) => void;
  onOpenSettings?: () => void;
}

const ChatSidebar: React.FC<ChatSidebarProps> = ({
  onNewChat,
  onSearch,
  onExplore, 
  onHistory,
  onFeedback,
  onSpaceSelect,
  onOpenSettings
}) => {
  const sidebar = useSidebar();
  const collapsed = !sidebar?.open;
  const { name: userName, isLoading: userLoading } = useUserProfile();
  const { signOut } = useAuth();
  const { spaces, isLoading: spacesLoading, updateSpaceTitle, removeSpace } = useSpaces();
  const { theme, setTheme, resolvedTheme } = useTheme();
  const [isDarkMode, setIsDarkMode] = React.useState(false);
  const [editingSpaceId, setEditingSpaceId] = React.useState<string | null>(null);
  const [editingTitle, setEditingTitle] = React.useState('');
  
  const recentItems = spaces.slice(0, 10); // Show only recent 10 spaces

  const workspaces = [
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

  const handleSpaceClick = (space: ConversationSpace) => {
    if (onSpaceSelect) {
      onSpaceSelect(space);
    }
  };

  const handleEditSpace = (space: ConversationSpace, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingSpaceId(space.id);
    setEditingTitle(space.title);
  };

  const handleSaveEdit = async (spaceId: string) => {
    // Only save if title actually changed; find original
    const original = spaces.find(s => s.id === spaceId)?.title ?? '';
    if (editingTitle.trim() && editingTitle.trim() !== original.trim()) {
      await updateSpaceTitle(spaceId, editingTitle.trim());
    }
    setEditingSpaceId(null);
    setEditingTitle('');
  };

  const handleDeleteSpace = async (spaceId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    await removeSpace(spaceId);
    // Redirect to new chat after deletion
    if (onNewChat) {
      onNewChat();
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent, spaceId: string) => {
    if (e.key === 'Enter') {
      handleSaveEdit(spaceId);
    } else if (e.key === 'Escape') {
      setEditingSpaceId(null);
      setEditingTitle('');
    }
  };

  // Sync local switch state with current theme
  React.useEffect(() => {
    const isDark = (theme === 'dark') || (theme === 'system' && resolvedTheme === 'dark');
    setIsDarkMode(isDark);
  }, [theme, resolvedTheme]);

  const handleToggleDarkMode = (checked: boolean) => {
    setIsDarkMode(checked);
    setTheme(checked ? 'dark' : 'light');
  };

  return (
    <Sidebar className="bg-background border-r">
      <div className="border-b">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <img src='../src/images/tutor-ai-no-name.png' alt='Logo' className="w-24 h-24 -m-2" />
            {!collapsed && <span className="font-semibold">tutor.ai</span>}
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
                Recent Spaces
              </SidebarGroupLabel>
              <SidebarGroupContent className="px-2">
                <SidebarMenu>
                  {spacesLoading ? (
                    <SidebarMenuItem>
                      <SidebarMenuButton className="w-full justify-start">
                        <div className="w-2 h-2 bg-gray-300 rounded-full animate-pulse" />
                        <span className="text-sm text-gray-400">Loading spaces...</span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ) : recentItems.length > 0 ? (
                    recentItems.map((space) => (
                      <SidebarMenuItem key={space.id}>
                        <div className="group relative">
                          <SidebarMenuButton 
                            className="w-full justify-start pr-8 hover:bg-gray-100"
                            onClick={() => handleSpaceClick(space)}
                          >
                            <div className="w-2 h-2 bg-green-500 rounded-full" />
                            {editingSpaceId === space.id ? (
                              <input
                                type="text"
                                value={editingTitle}
                                onChange={(e) => setEditingTitle(e.target.value)}
                                onBlur={() => handleSaveEdit(space.id)}
                                onKeyDown={(e) => handleKeyPress(e, space.id)}
                                className="text-sm bg-transparent border-none outline-none flex-1"
                                autoFocus
                                onClick={(e) => e.stopPropagation()}
                              />
                            ) : (
                              <span className="text-sm truncate" title={space.title}>
                                {space.title}
                              </span>
                            )}
                          </SidebarMenuButton>
                          <div className="absolute right-2 top-1/2 transform -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity">
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button 
                                  variant="ghost" 
                                  size="sm" 
                                  className="h-8 w-8 p-0"
                                  onClick={(e) => e.stopPropagation()}
                                  aria-label={`More options for ${space.title}`}
                                >
                                  <MoreHorizontal className="w-4 h-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent 
                                align="end" 
                                className="w-48 p-1" 
                                onClick={(e) => e.stopPropagation()}
                              >
                                <DropdownMenuItem
                                  onClick={(e) => handleEditSpace(space, e)}
                                  className="group flex items-center gap-2 text-gray-700 focus:bg-gray-100 data-[highlighted]:bg-blue-50 data-[highlighted]:text-blue-600 data-[highlighted]:font-semibold"
                                >
                                  <Pencil className="w-4 h-4 text-gray-500 group-data-[highlighted]:text-blue-600" />
                                  <span>Rename</span>
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem 
                                  onClick={(e) => handleDeleteSpace(space.id, e)}
                                  className="group flex items-center gap-2 text-gray-700 focus:bg-gray-100 data-[highlighted]:bg-red-50 data-[highlighted]:text-red-600 data-[highlighted]:font-semibold"
                                >
                                  <Trash2 className="w-4 h-4 text-red-600 group-data-[highlighted]:text-red-600" />
                                  <span className="text-red-600">Delete</span>
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>
                        </div>
                      </SidebarMenuItem>
                    ))
                  ) : (
                    <SidebarMenuItem>
                      <SidebarMenuButton className="w-full justify-start">
                        <div className="w-2 h-2 bg-gray-300 rounded-full" />
                        <span className="text-sm text-gray-400">No spaces yet</span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  )}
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
                  <AvatarImage src="/default-avatar.svg" />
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
            <DropdownMenuItem onClick={() => onOpenSettings && onOpenSettings()}>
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
            <DropdownMenuItem className="justify-between opacity-60 cursor-not-allowed" disabled title="Change theme in Settings">
              <div className="flex items-center">
                <Moon className="w-4 h-4 mr-2" />
                Dark mode
              </div>
              <Switch checked={isDarkMode} onCheckedChange={handleToggleDarkMode} disabled aria-readonly />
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