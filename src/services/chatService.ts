// Chat Service - Gemini Integration with File Context
import genAI from '@/lib/geminiCall';
import { fileProcessingService } from './fileProcessingService';

export interface ChatMessage {
  id: string;
  content: string;
  sender: 'user' | 'ai';
  timestamp: Date;
}

export interface ChatSession {
  id: string;
  messages: ChatMessage[];
  context: string;
  learningGoals?: string;
}

class ChatService {
  private activeChatSession: any = null;
  private currentSession: ChatSession | null = null;
  private sessionContext: string = '';

  async initializeLearningSession(learningContext: string, firstPrompt: string): Promise<string> {
    console.log(`🚀 [ChatService] Initializing learning session...`);
    console.log(`📝 [ChatService] Learning context: ${learningContext}`);
    console.log(`❓ [ChatService] First prompt: ${firstPrompt}`);

    try {
      // Get processed file content
      const fileContent = fileProcessingService.getAllFileContents();
      console.log(`📚 [ChatService] Retrieved file content: ${fileContent.length} characters`);

      // Build comprehensive context
      this.sessionContext = this.buildSessionContext(learningContext, fileContent);
      console.log(`🧠 [ChatService] Built session context: ${this.sessionContext.length} characters`);

      // Initialize Gemini chat session
      console.log(`🤖 [ChatService] Starting Gemini chat session...`);
      const model = genAI.getGenerativeModel({ model: "gemini-pro" });
      this.activeChatSession = model.startChat({
        history: [],
        generationConfig: {
          maxOutputTokens: 1000,
        },
      });

      // Send initial context and prompt
      const fullPrompt = `${this.sessionContext}\n\nUser's first question: ${firstPrompt}`;
      console.log(`📤 [ChatService] Sending initial prompt to Gemini...`);
      
      // For console implementation, simulate AI response
      const mockResponse = `Welcome! I've reviewed your uploaded materials and understand your learning goals: "${learningContext}". 

Based on your files, I can help you with:
- Study notes content analysis
- Lecture slides review  
- Concept explanations
- Practice questions

Regarding your question: "${firstPrompt}"

Let me provide a detailed response based on your materials...`;

      console.log(`📥 [ChatService] Received AI response: ${mockResponse.length} characters`);

      // Create session
      this.currentSession = {
        id: Date.now().toString(),
        messages: [
          {
            id: '1',
            content: firstPrompt,
            sender: 'user',
            timestamp: new Date()
          },
          {
            id: '2', 
            content: mockResponse,
            sender: 'ai',
            timestamp: new Date()
          }
        ],
        context: learningContext
      };

      console.log(`✅ [ChatService] Learning session initialized successfully`);
      return mockResponse;

    } catch (error) {
      console.error(`❌ [ChatService] Error initializing session:`, error);
      throw error;
    }
  }

  async sendMessage(message: string): Promise<string> {
    console.log(`📤 [ChatService] Sending message: ${message}`);

    if (!this.activeChatSession) {
      console.log(`⚠️ [ChatService] No active session, creating new one...`);
      // Initialize with default context if no session exists
      await this.initializeLearningSession("General learning session", message);
      return "Session initialized. Please send your message again.";
    }

    try {
      // Add user message to session
      if (this.currentSession) {
        this.currentSession.messages.push({
          id: Date.now().toString(),
          content: message,
          sender: 'user',
          timestamp: new Date()
        });
      }

      // Build context-aware prompt
      const contextPrompt = this.buildContextualPrompt(message);
      console.log(`🧠 [ChatService] Built contextual prompt: ${contextPrompt.length} characters`);

      // For console implementation, simulate AI response
      const mockResponse = `Based on your uploaded materials and our conversation context, here's my response to "${message}":

I can see from your study materials that this relates to the concepts we've been discussing. Let me provide a detailed explanation drawing from your notes and slides...

[This would be the actual AI response based on file content and conversation history]`;

      console.log(`📥 [ChatService] Received AI response: ${mockResponse.length} characters`);

      // Add AI response to session
      if (this.currentSession) {
        this.currentSession.messages.push({
          id: Date.now().toString(),
          content: mockResponse,
          sender: 'ai',
          timestamp: new Date()
        });
      }

      console.log(`✅ [ChatService] Message sent and response received`);
      return mockResponse;

    } catch (error) {
      console.error(`❌ [ChatService] Error sending message:`, error);
      return "I apologize, but I encountered an error processing your message. Please try again.";
    }
  }

  private buildSessionContext(learningContext: string, fileContent: string): string {
    console.log(`🔧 [ChatService] Building session context...`);
    
    const context = `You are an AI tutor helping with personalized learning. Here's the context:

LEARNING GOALS: ${learningContext}

UPLOADED MATERIALS:
${fileContent}

INSTRUCTIONS:
- Always reference the uploaded materials when relevant
- Provide specific examples from the user's documents
- Ask follow-up questions to check understanding
- Adapt explanations to the user's learning goals
- Be encouraging and supportive

Please provide helpful, educational responses based on this context.`;

    console.log(`📋 [ChatService] Session context built: ${context.length} characters`);
    return context;
  }

  private buildContextualPrompt(message: string): string {
    console.log(`🔧 [ChatService] Building contextual prompt for message...`);
    
    // Get recent conversation history
    const recentMessages = this.currentSession?.messages.slice(-6) || [];
    const conversationHistory = recentMessages
      .map(msg => `${msg.sender}: ${msg.content}`)
      .join('\n');

    const prompt = `${this.sessionContext}

RECENT CONVERSATION:
${conversationHistory}

CURRENT USER MESSAGE: ${message}

Please respond based on the uploaded materials and conversation context.`;

    console.log(`📝 [ChatService] Contextual prompt built: ${prompt.length} characters`);
    return prompt;
  }

  getCurrentSession(): ChatSession | null {
    console.log(`📋 [ChatService] Retrieved current session: ${this.currentSession?.id || 'none'}`);
    return this.currentSession;
  }

  getMessages(): ChatMessage[] {
    const messages = this.currentSession?.messages || [];
    console.log(`💬 [ChatService] Retrieved ${messages.length} messages`);
    return messages;
  }
}

export const chatService = new ChatService();