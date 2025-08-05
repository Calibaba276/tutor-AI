// Hook to integrate onboarding data with chat services
import { useEffect, useState } from 'react';
import { chatService } from '@/services/chatService';
import { fileProcessingService } from '@/services/fileProcessingService';

export interface OnboardingData {
  name?: string;
  educationLevel?: string;
  subjectFocus?: string;
  contentType?: string;
  learningGoals?: string;
  folderId?: string;
}

export const useOnboardingIntegration = () => {
  const [onboardingData, setOnboardingData] = useState<OnboardingData | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    console.log('🔗 [OnboardingIntegration] Hook initialized');
    
    // Try to get onboarding data from localStorage or session
    const savedData = localStorage.getItem('onboarding-data');
    if (savedData) {
      try {
        const data = JSON.parse(savedData);
        console.log('📋 [OnboardingIntegration] Retrieved saved onboarding data:', data);
        setOnboardingData(data);
      } catch (error) {
        console.error('❌ [OnboardingIntegration] Error parsing saved data:', error);
      }
    }
  }, []);

  const initializeChatWithOnboarding = async (data: OnboardingData) => {
    console.log('🚀 [OnboardingIntegration] Initializing chat with onboarding data...');
    console.log('📊 [OnboardingIntegration] Data:', data);

    try {
      // Save onboarding data
      setOnboardingData(data);
      localStorage.setItem('onboarding-data', JSON.stringify(data));

      // Process uploaded files if folder ID exists
      if (data.folderId) {
        console.log('📁 [OnboardingIntegration] Processing files from folder:', data.folderId);
        await fileProcessingService.processUploadedFiles(data.folderId);
      }

      // Build learning context from onboarding data
      const learningContext = buildLearningContext(data);
      console.log('🧠 [OnboardingIntegration] Built learning context:', learningContext);

      // Initialize chat session with context
      const defaultPrompt = "Hello! I'm ready to start learning. Can you help me understand my materials?";
      await chatService.initializeLearningSession(learningContext, defaultPrompt);

      setIsInitialized(true);
      console.log('✅ [OnboardingIntegration] Chat initialization completed');

    } catch (error) {
      console.error('❌ [OnboardingIntegration] Error initializing chat:', error);
      throw error;
    }
  };

  const buildLearningContext = (data: OnboardingData): string => {
    console.log('🔧 [OnboardingIntegration] Building learning context from onboarding data...');

    const context = `
STUDENT PROFILE:
- Name: ${data.name || 'Student'}
- Education Level: ${data.educationLevel || 'Not specified'}
- Subject Focus: ${data.subjectFocus || 'General'}
- Content Type: ${data.contentType || 'Mixed materials'}

LEARNING GOALS:
${data.learningGoals || 'General learning and understanding'}

PERSONALIZATION INSTRUCTIONS:
- Adapt explanations to the student's education level
- Focus on the specified subject area
- Reference the uploaded ${data.contentType || 'materials'} when relevant
- Provide supportive and encouraging feedback
- Ask questions to check understanding
- Suggest practice exercises when appropriate
    `.trim();

    console.log('📝 [OnboardingIntegration] Context built:', context.length, 'characters');
    return context;
  };

  return {
    onboardingData,
    isInitialized,
    initializeChatWithOnboarding,
    setOnboardingData
  };
};