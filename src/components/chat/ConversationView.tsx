import React from 'react';
import { Button } from '@/components/ui/button';
import { 
  HelpCircle,
  Map,
  Mic,
  CreditCard,
  Search,
  Clock
} from 'lucide-react';

interface ConversationViewProps {
  onActionClick: (action: string) => void;
}

const ConversationView: React.FC<ConversationViewProps> = ({ onActionClick }) => {
  const actionButtons = [
    { id: 'quiz', label: 'Quiz', icon: HelpCircle },
    { id: 'mindmap', label: 'Mind Map', icon: Map },
    { id: 'voicemode', label: 'Voice Mode', icon: Mic },
    { id: 'flashcards', label: 'Flashcards', icon: CreditCard },
    { id: 'search', label: 'Search', icon: Search },
    { id: 'timeline', label: 'Timeline', icon: Clock }
  ];

  return (
    <div className="flex-1 flex flex-col items-center justify-center bg-white p-8">
      {/* Main chat bubble icon and title */}
      <div className="mb-12">
        <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mb-6 mx-auto">
          <div className="w-12 h-12 bg-gray-300 rounded-full flex items-center justify-center">
            <svg className="w-6 h-6 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
            </svg>
          </div>
        </div>
        <h2 className="text-xl text-gray-500 text-center font-medium">Learn with the AI Tutor</h2>
      </div>

      {/* Action buttons grid */}
      <div className="grid grid-cols-3 gap-4 mb-12 max-w-md">
        {actionButtons.map((action) => {
          const Icon = action.icon;
          return (
            <Button
              key={action.id}
              variant="outline"
              className="h-16 flex flex-col items-center justify-center space-y-2 border-gray-200 hover:border-gray-300 hover:bg-gray-50"
              onClick={() => onActionClick(action.id)}
            >
              <Icon className="w-5 h-5 text-gray-600" />
              <span className="text-xs text-gray-600">{action.label}</span>
            </Button>
          );
        })}
      </div>
    </div>
  );
};

export default ConversationView;