import React from 'react';
import { useUserProfile } from '@/hooks/useUserProfile';

interface WelcomeScreenProps {
  onPromptSelect: (prompt: string) => void;
}

const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ onPromptSelect }) => {
  const { name: userName, isLoading: userLoading } = useUserProfile();

  // Get time-based greeting
  const getTimeBasedGreeting = (): string => {
    const hour = new Date().getHours();
    
    if (hour >= 5 && hour < 12) {
      return 'Good morning';
    } else if (hour >= 12 && hour < 17) {
      return 'Good afternoon';
    } else if (hour >= 17 && hour < 22) {
      return 'Good evening';
    } else {
      return 'Good evening'; // Late night/early morning
    }
  };

  // Extract first name from full name
  const getFirstName = (fullName: string | null): string => {
    if (!fullName) return 'there';
    return fullName.split(' ')[0];
  };

  const greeting = getTimeBasedGreeting();
  const firstName = getFirstName(userName);

  return (
    <div className="flex-1 flex items-center justify-center bg-gray-50">
      <div className="text-center space-y-8 px-8 max-w-2xl">
        {/* tutor.AI Logo and Branding */}
        <div className="flex flex-col items-center space-y-4">
          <img 
            src='../src/images/tutor-ai.png' 
            alt="tutor.AI" 
            className="h-36 w-36 -m-5"
          />
          <div className="space-y-2">
            <h1 className="text-4xl font-bold text-gray-900">
              {userLoading ? '**** ******* 👋' : `${greeting}, ${firstName} 👋`}
            </h1>
            <p className="text-lg text-gray-600">
              Choose a prompt below or write your own to learn Today!
            </p>
          </div>
        </div>

        {/* Quick Start Prompts */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full">
          <button
            onClick={() => onPromptSelect("Help me understand this concept better")}
            className="p-4 text-left bg-white rounded-xl border border-gray-200 hover:border-gray-300 hover:shadow-sm transition-all duration-200"
          >
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                <span className="text-blue-600">💡</span>
              </div>
              <span className="font-medium text-gray-700">Help me understand</span>
            </div>
          </button>
          
          <button
            onClick={() => onPromptSelect("Can you explain this step by step?")}
            className="p-4 text-left bg-white rounded-xl border border-gray-200 hover:border-gray-300 hover:shadow-sm transition-all duration-200"
          >
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                <span className="text-green-600">📚</span>
              </div>
              <span className="font-medium text-gray-700">Step-by-step explanation</span>
            </div>
          </button>
          
          <button
            onClick={() => onPromptSelect("Give me practice problems")}
            className="p-4 text-left bg-white rounded-xl border border-gray-200 hover:border-gray-300 hover:shadow-sm transition-all duration-200"
          >
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
                <span className="text-purple-600">🧮</span>
              </div>
              <span className="font-medium text-gray-700">Practice problems</span>
            </div>
          </button>
          
          <button
            onClick={() => onPromptSelect("Quiz me on this topic")}
            className="p-4 text-left bg-white rounded-xl border border-gray-200 hover:border-gray-300 hover:shadow-sm transition-all duration-200"
          >
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-orange-100 rounded-lg flex items-center justify-center">
                <span className="text-orange-600">🎯</span>
              </div>
              <span className="font-medium text-gray-700">Quiz me</span>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
};

export default WelcomeScreen;
