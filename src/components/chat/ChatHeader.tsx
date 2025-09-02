import React from 'react';
import { Button } from '@/components/ui/button';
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
          <div className="flex items-center space-x-3">
            <h1 className="text-lg font-semibold text-gray-900">YouLearn AI Tutor</h1>
            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
            <span className="text-sm text-gray-500">Ready to help</span>
          </div>
        </div>
        
        {/* Model indicator */}
        <div className="flex items-center space-x-2 text-sm text-gray-600">
          <span>Using:</span>
          <span className="font-medium text-blue-600">{modelName}</span>
        </div>
      </div>
    </div>
  );
};

export default ChatHeader;