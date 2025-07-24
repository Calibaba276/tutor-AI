
import React from 'react';
import { Sparkles, Video, FileText, MessageSquare } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface WelcomeStepProps {
  onNext: () => void;
}

const WelcomeStep = ({ onNext }: WelcomeStepProps) => {
  const navigate = useNavigate();
  const handleBackToHome = () => navigate('/');

  return (
    <div className="max-w-lg mx-auto text-center space-y-12 relative pb-16">
      <div className="space-y-8">
        <img src="../src/images/tutor-ai-no-name.png" alt="Tutor AI Logo" className="w-64 h-64 -mt-14 -mb-10 ml-32 flex" />
        
        <div className="space-y-6">
          <h1 className="text-4xl font-bold text-foreground">
            Welcome to tutor.<span className="text-blue-600">AI</span>
          </h1>
          <p className="text-xl text-muted-foreground font-bold">
            Your intelligent study companion
          </p>
          <p className="text-muted-foreground">
            Let's personalize your learning experience in just a few steps
          </p>
        </div>
      </div>

      <div className="flex justify-center items-center gap-12">
        <div className="flex items-center gap-3 text-muted-foreground">
          <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
            <Video className="w-5 h-5 text-red-600" />
          </div>
          <span className="text-sm font-medium">Videos</span>
        </div>
        <div className="flex items-center gap-3 text-muted-foreground">
          <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
            <FileText className="w-5 h-5 text-blue-600" />
          </div>
          <span className="text-sm font-medium">Documents</span>
        </div>
        <div className="flex items-center gap-3 text-muted-foreground">
          <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
            <MessageSquare className="w-5 h-5 text-green-600" />
          </div>
          <span className="text-sm font-medium">Chat</span>
        </div>
      </div>

      <div className="flex flex-row justify-center items-center gap-12 mt-12">
        <button
          type="button"
          onClick={handleBackToHome}
          className="h-10 w-28 py-2 rounded-md bg-gradient-to-r from-gray-100 to-blue-50 hover:from-blue-100 hover:to-blue-200 text-blue-700 font-semibold text-base shadow-md transition-all flex items-center justify-center gap-2 border border-blue-200 hover:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-400"
          tabIndex={0}
          aria-label="Back to Home"
          onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') handleBackToHome(); }}
        >
          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
          <span className="tracking-wide">Back</span>
        </button>

        <button
          onClick={onNext}
          className="h-12 w-48 py-3 rounded-md bg-blue-600 hover:bg-blue-700 text-white font-semibold text-lg shadow transition-all focus:outline-none focus:ring-2 focus:ring-blue-500"
          tabIndex={0}
          aria-label="Next"
          onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') onNext(); }}
        >
          Next
        </button>
      </div>
    </div>
  );
};

export default WelcomeStep;
