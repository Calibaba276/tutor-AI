import React from 'react';
import { Search, Plus, MessageSquare, Clock, Settings, HelpCircle, Moon, Sun } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Sidebar, SidebarContent, SidebarHeader } from '@/components/ui/sidebar';

const ChatSidebar = () => {
  return (
    <Sidebar className="w-64 border-r border-border bg-background">
      <SidebarHeader className="p-4 border-b border-border">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
            <span className="text-primary-foreground font-semibold text-sm">S</span>
          </div>
          <span className="font-semibold text-foreground">Script</span>
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input 
            placeholder="Search" 
            className="pl-10 bg-muted border-0 focus-visible:ring-1"
          />
          <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-xs text-muted-foreground">⌘K</span>
        </div>
      </SidebarHeader>
      
      <SidebarContent className="p-4">
        <div className="space-y-1 mb-6">
          <Button variant="ghost" className="w-full justify-start gap-3 h-9 text-sm font-normal bg-accent text-accent-foreground">
            <MessageSquare className="w-4 h-4" />
            AI Chat
          </Button>
          <Button variant="ghost" className="w-full justify-start gap-3 h-9 text-sm font-normal">
            <Plus className="w-4 h-4" />
            Projects
          </Button>
          <Button variant="ghost" className="w-full justify-start gap-3 h-9 text-sm font-normal">
            <Plus className="w-4 h-4" />
            Templates
          </Button>
          <Button variant="ghost" className="w-full justify-start gap-3 h-9 text-sm font-normal">
            <Plus className="w-4 h-4" />
            Documents
          </Button>
          <Button variant="ghost" className="w-full justify-start gap-3 h-9 text-sm font-normal">
            <MessageSquare className="w-4 h-4" />
            Community
            <span className="ml-auto bg-primary text-primary-foreground text-xs px-1.5 py-0.5 rounded">NEW</span>
          </Button>
          <Button variant="ghost" className="w-full justify-start gap-3 h-9 text-sm font-normal">
            <Clock className="w-4 h-4" />
            History
          </Button>
        </div>

        <div className="border-t border-border pt-4">
          <p className="text-xs font-medium text-muted-foreground mb-2">Settings & Help</p>
          <div className="space-y-1">
            <Button variant="ghost" className="w-full justify-start gap-3 h-9 text-sm font-normal">
              <Settings className="w-4 h-4" />
              Settings
            </Button>
            <Button variant="ghost" className="w-full justify-start gap-3 h-9 text-sm font-normal">
              <HelpCircle className="w-4 h-4" />
              Help
            </Button>
          </div>
        </div>

        <div className="mt-auto pt-4 border-t border-border">
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" className="p-2">
              <Sun className="w-4 h-4" />
            </Button>
            <span className="text-sm text-muted-foreground">Light</span>
            <Button variant="ghost" size="sm" className="p-2">
              <Moon className="w-4 h-4" />
            </Button>
            <span className="text-sm text-muted-foreground">Dark</span>
          </div>
        </div>
      </SidebarContent>
    </Sidebar>
  );
};

export default ChatSidebar;