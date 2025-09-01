import React from 'react';
import { Button } from '@/components/ui/button';
import { 
  HelpCircle,
  Map,
  Mic,
  CreditCard,
  Search,
  Clock,
  Loader2
} from 'lucide-react';
import { ChatMessage } from '@/lib/aiService';

interface ConversationViewProps {
  onActionClick: (action: string) => void;
  chatHistory: ChatMessage[];
  isLoading: boolean;
}

const ConversationView: React.FC<ConversationViewProps> = ({ 
  onActionClick, 
  chatHistory,
  isLoading 
}) => {
  if (chatHistory.length === 0) {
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
  }

  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-4">
      {chatHistory.map((msg, index) => (
        <div
          key={index}
          className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
        >
          <div
            className={`max-w-[70%] rounded-lg p-3 ${
              msg.role === 'user'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-900'
            }`}
          >
            {msg.content}
            
            {/* Display images if present */}
            {msg.images && msg.images.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-2">
                {msg.images.map((image, imgIndex) => (
                  <img
                    key={imgIndex}
                    src={URL.createObjectURL(image)}
                    alt={`Image ${imgIndex + 1}`}
                    className="w-20 h-20 object-cover rounded border"
                  />
                ))}
              </div>
            )}
            
            <div className={`text-xs mt-1 ${
              msg.role === 'user' ? 'text-blue-200' : 'text-gray-500'
            }`}>
              {msg.timestamp.toLocaleTimeString()}
            </div>
          </div>
        </div>
      ))}
      
      {isLoading && (
        <div className="flex justify-start">
          <div className="bg-gray-100 rounded-lg p-3">
            <div className="flex items-center space-x-2">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span className="text-gray-500">Thinking...</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ConversationView;