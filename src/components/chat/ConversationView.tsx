import React from 'react';
import StartingMenu from './StartingMenu';
import { ChatMessage } from '@/services/chatService';

interface StartingMenuItem {
  id: number;
  title: string;
  icon: string;
  bgColor: string;
}

interface ConversationViewProps {
  messages?: ChatMessage[];
  isLoading?: boolean;
  onStartingMenuClick: (item: StartingMenuItem) => void;
}

const ConversationView: React.FC<ConversationViewProps> = ({ 
  messages = [], 
  isLoading = false, 
  onStartingMenuClick 
}) => {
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

  return (
    <div className="flex-1 flex">
      <div className="flex-1 flex flex-col bg-white">
        <div className="flex-1 overflow-y-auto p-6">
          <div className="max-w-4xl mx-auto h-full">
            {messages.length === 0 ? (
              <StartingMenu items={startingMenuItems} onItemClick={onStartingMenuClick} />
            ) : (
              <div className="space-y-4">
                {messages.map((message) => (
                  <div 
                    key={message.id} 
                    className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div 
                      className={`max-w-[80%] p-4 rounded-lg ${
                        message.sender === 'user' 
                          ? 'bg-blue-500 text-white' 
                          : 'bg-gray-100 text-gray-800'
                      }`}
                    >
                      <p className="whitespace-pre-wrap">{message.content}</p>
                      <p className="text-xs mt-2 opacity-70">
                        {message.timestamp.toLocaleTimeString()}
                      </p>
                    </div>
                  </div>
                ))}
                {isLoading && (
                  <div className="flex justify-start">
                    <div className="bg-gray-100 text-gray-800 max-w-[80%] p-4 rounded-lg">
                      <div className="flex items-center space-x-2">
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConversationView;