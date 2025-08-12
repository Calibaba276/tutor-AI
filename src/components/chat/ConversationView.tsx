import React from 'react';
import StartingMenu from './StartingMenu';

interface StartingMenuItem {
  id: number;
  title: string;
  icon: string;
  bgColor: string;
}

interface ConversationViewProps {
  onStartingMenuClick: (item: StartingMenuItem) => void;
}

const ConversationView: React.FC<ConversationViewProps> = ({ onStartingMenuClick }) => {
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
      <div className="flex-1 flex flex-col bg-background">
        <div className="flex-1 overflow-y-auto p-6">
          <div className="max-w-4xl mx-auto h-full">
            <StartingMenu items={startingMenuItems} onItemClick={onStartingMenuClick} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConversationView;