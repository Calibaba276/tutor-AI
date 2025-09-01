import React from 'react';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { detectInputType, getModelDisplayName } from '@/lib/geminiCall';

interface ChatHeaderProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  currentMessage?: string;
  hasImages?: boolean;
}

const ChatHeader: React.FC<ChatHeaderProps> = ({ 
  activeTab, 
  onTabChange,
  currentMessage = '',
  hasImages = false
}) => {
  const inputType = detectInputType(currentMessage, hasImages);
  const modelName = getModelDisplayName(inputType === 'text' ? 'TEXT' : 'MULTIMODAL');

  return (
    <div className="border-b bg-white">
      <div className="flex items-center justify-between p-4">
        <div className="flex items-center space-x-4">
          <SidebarTrigger className="mr-2" />
          <Tabs value={activeTab} onValueChange={onTabChange}>
            <TabsList>
              <TabsTrigger value="chat">Chat</TabsTrigger>
              <TabsTrigger value="documents">Documents</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
        
        {/* Model indicator */}
        <div className="flex items-center space-x-2 text-sm text-gray-600">
          <span>Using:</span>
          <span className="font-medium text-blue-600">Gemini 2.0 Flash</span>
        </div>
      </div>
    </div>
  );
};

export default ChatHeader;