import React from 'react';
import { Button } from '@/components/ui/button';
import { 
  MessageCircle, 
  CreditCard,
  HelpCircle,
  Mic,
  FileText,
  BarChart3
} from 'lucide-react';

interface ChatHeaderProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

const ChatHeader: React.FC<ChatHeaderProps> = ({ activeTab, onTabChange }) => {
  const tabs = [
    { id: 'chat', label: 'Chat', icon: MessageCircle },
    { id: 'flashcards', label: 'Flashcards', icon: CreditCard },
    { id: 'quizzes', label: 'Quizzes', icon: HelpCircle },
    { id: 'podcast', label: 'Podcast', icon: Mic, isNew: true },
    { id: 'summary', label: 'Summary', icon: BarChart3 }
  ];

  return (
    <header className="sticky top-0 bg-white border-b border-gray-200 px-6 py-3 z-20">
      <div className="flex items-center space-x-6">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className={`flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                activeTab === tab.id 
                  ? 'bg-green-50 text-green-600' 
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
              {tab.isNew && (
                <span className="bg-green-500 text-white text-xs px-1.5 py-0.5 rounded-md">
                  New
                </span>
              )}
            </button>
          );
        })}
      </div>
    </header>
  );
};

export default ChatHeader;