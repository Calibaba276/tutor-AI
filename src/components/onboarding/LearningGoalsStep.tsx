import React, { useState } from 'react';
import supabase from '@/lib/supaClient'
import genAI from '@/lib/geminiCall'
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Target } from 'lucide-react';

interface LearningGoalsStepProps {
  learningGoals: string;
  onLearningGoalsChange: (goals: string) => void;
  onBack: () => void;
  onNext: () => void;
}

// Global variable to store the active chat session
let activeChatSession: any = null;

export async function startLearningSession(bucketName: string, learningContext: string, firstPrompt: string) {
  try {
    console.log("Fetching files from Supabase...");
    const { data: files, error: listError } = await supabase.storage
      .from('uploadedfiles')
      .list('', { limit: 1000 });
    if (listError) throw listError;

    // For now, we'll skip file uploads and focus on the chat functionality
    // File handling in Gemini requires different approach - we'll implement this later
    console.log(`Found ${files.length} files in bucket. File uploads will be implemented separately.`);

    console.log("Initializing AI model with provided context...");
    const model = genAI.getGenerativeModel({
      model: "gemini-2.5-flash",
      systemInstruction: learningContext,
    });

    const chat = model.startChat({
      history: [
        {
          role: "user",
          parts: [{ text: "I'm ready to start learning. Please help me with my questions." }],
        },
        {
          role: "model",
          parts: [{ text: "Ok, I understand my role. I am ready to help you learn." }],
        }
      ],
    });
    console.log("Chat Session is ready.");
    activeChatSession = chat;

    console.log(`Sending first prompt: "${firstPrompt}"`);
    const result = await activeChatSession.sendMessage(firstPrompt);
    const response = result.response;
    const text = response.text();
    console.log(text);
    return text;
  } catch (err: any) {
    console.error("Error during learning session setup:", err.message);
    return "An error occurred while starting the learning session.";
  }
}

export async function sendFollowUpMessage(prompt: string) {
  if (!activeChatSession) {
    return "The learning session has not been started. Please start a new session.";
  }
  try {
    console.log(`Sending follow-up prompt: "${prompt}"`);
    const result = await activeChatSession.sendMessage(prompt);
    const response = result.response;
    return response.text();
  } catch (err: any) {
    console.log("Error sending follow-up message:", err.message);
    return "Sorry, I encountered an error trying to respond.";
  }
}

const LearningGoalsStep = ({ learningGoals, onLearningGoalsChange, onBack, onNext }: LearningGoalsStepProps) => {
  const [learningContext, setLearningContext] = useState('');
  const [firstPrompt, setFirstPrompt] = useState('');
  const [isSessionActive, setIsSessionActive] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleStartSession = async () => {
    if (!learningContext.trim() || !firstPrompt.trim()) {
      alert("Please provide both learning context and your first question.");
      return;
    }
    
    setIsLoading(true);
    try {
      const response = await startLearningSession('uploadedfiles', learningContext, firstPrompt);
      setIsSessionActive(true);
      onLearningGoalsChange(learningContext);
    } catch (error) {
      console.error("Failed to start session:", error);
    } finally {
      setIsLoading(false);
    }
  };

  if (!isSessionActive) {
    return (
      <div className="max-w-lg mx-auto space-y-8">
        <div className="text-center space-y-4">
          <h2 className="text-2xl font-bold text-foreground">Set Learning Goals</h2>
          <p className="text-muted-foreground">Tell us what you want to achieve</p>
        </div>
        
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-primary font-medium">
            <Target className="w-5 h-5" />
            <span>What are your learning goals?</span>
          </div>
          
          <div className="space-y-2">
            <Textarea
              value={learningContext}
              onChange={(e) => setLearningContext(e.target.value)}
              placeholder="e.g., I want to understand calculus concepts, prepare for my biology exam, learn about machine learning..."
              className="min-h-[120px] resize-none border-2 focus:border-primary"
              autoFocus
            />
            <p className="text-sm text-muted-foreground">
              This helps me tailor my responses to your specific learning objectives.
            </p>
            <input 
              type="text" 
              placeholder="Enter your first question" 
              value={firstPrompt} 
              onChange={(e) => setFirstPrompt(e.target.value)} 
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        <div className="flex flex-row justify-center items-center gap-12 mt-12">
          <button
            type="button"
            onClick={onBack}
            className="h-10 w-28 py-2 rounded-md bg-gradient-to-r from-gray-100 to-blue-50 hover:from-blue-100 hover:to-blue-200 text-blue-700 font-semibold text-base shadow-md transition-all flex items-center justify-center gap-2 border border-blue-200 hover:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-400"
            tabIndex={0}
            aria-label="Back"
            onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') onBack(); }}
          >
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
            <span className="tracking-wide">Back</span>
          </button>
          
          <button
            onClick={() => window.location.href = '/chat'}
            className="h-10 w-32 py-2 rounded-md bg-gray-600 hover:bg-gray-700 text-white font-semibold text-base shadow transition-all focus:outline-none focus:ring-2 focus:ring-gray-500"
            tabIndex={0}
            aria-label="Skip to Chat"
            onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') window.location.href = '/chat'; }}
          >
            Skip to Chat
          </button>
          
          <button
            onClick={handleStartSession}
            disabled={!learningContext.trim() || !firstPrompt.trim() || isLoading}
            className="h-12 w-48 py-3 rounded-md bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-semibold text-lg shadow transition-all focus:outline-none focus:ring-2 focus:ring-blue-500"
            tabIndex={0}
            aria-label="Start Learning"
            onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') handleStartSession(); }}
          >
            {isLoading ? 'Starting...' : 'Start Learning'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto space-y-8">
      <div className="text-center space-y-4">
        <h2 className="text-2xl font-bold text-foreground">Learning Session Active</h2>
        <p className="text-muted-foreground">Your AI tutor is ready to help!</p>
      </div>
      
      <div className="space-y-4">
        <p className="text-sm text-muted-foreground">
          Session started with context: {learningContext}
        </p>
        <p className="text-sm text-muted-foreground">
          First question: {firstPrompt}
        </p>
        {/* <p className="text-sm text-muted-foreground">
          Response: {firstPrompt}
        </p> */}
      </div>

      <div className="flex justify-center">
        <button
          onClick={onNext}
          className="h-12 w-48 py-3 rounded-md bg-blue-600 hover:bg-blue-700 text-white font-semibold text-lg shadow transition-all focus:outline-none focus:ring-2 focus:ring-blue-500"
          tabIndex={0}
          aria-label="Continue"
          onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') onNext(); }}
        >
          Continue
        </button>
      </div>
    </div>
  );
};

export default LearningGoalsStep;
