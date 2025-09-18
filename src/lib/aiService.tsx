import { getModelForInput, detectInputType, GEMINI_MODELS, callGeminiWithRetry, callGeminiWithRetryStream } from './geminiCall';
import supabase from './supaClient';
import MemoryService, { MemoryContext, ComprehensiveMemoryContext } from './memoryService';

export interface AIResponse {
  text: string;
  model: string;
  inputType: 'text' | 'image' | 'multimodal' | 'document';
}

export interface AIStreamChunk {
  text: string;
  model: string;
  isComplete: boolean;
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  images?: File[];
  documents?: File[];
  timestamp: Date;
  isError?: boolean;
  model?: string;
  isStreaming?: boolean;
}

export interface DocumentContext {
  name: string;
  content: string;
  type: string;
}

export class AIService {

  private static async *processTextInputStream(
    message: string, 
    model: any, 
    documentContext?: DocumentContext[],
    comprehensiveMemory?: ComprehensiveMemoryContext,
    userContext?: string,
    isDocumentQuery: boolean = false
  ): AsyncGenerator<AIStreamChunk, void, unknown> {
    try {
      let finalPrompt: string;
      
      if (isDocumentQuery && documentContext && documentContext.length > 0) {
        const contextString = documentContext.map(doc => 
          `${doc.name}: ${doc.content}`
        ).join('\n\n');
        
        finalPrompt = `Hi! I'll help you with your question using the documents you've shared.

Documents:
${contextString}

Your question: ${message}

I'll give you a clear answer based on these documents and let you know if I'm adding anything from my general knowledge.`;
      } else if (comprehensiveMemory && (comprehensiveMemory.rawMessages.length > 0 || comprehensiveMemory.conversationSummaries.length > 0)) {
        // Use comprehensive memory context
        let memoryContextString = '';
        
        // Add conversation summaries first
        if (comprehensiveMemory.conversationSummaries.length > 0) {
          const summariesText = comprehensiveMemory.conversationSummaries
            .map(summary => `Summary: ${summary.summary}`)
            .join('\n');
          memoryContextString += `Previous conversations:\n${summariesText}\n\n`;
        }
        
        // Add recent raw messages for immediate context
        if (comprehensiveMemory.rawMessages.length > 0) {
          const recentMessages = comprehensiveMemory.rawMessages
            .slice(-5) // Last 5 messages for immediate context
            .map(msg => `${msg.role}: ${msg.message}`)
            .join('\n');
          memoryContextString += `Recent messages:\n${recentMessages}\n\n`;
        }
        
        finalPrompt = `Hi again! Based on our conversation history and your new question, let me help you out.

${memoryContextString}Your question: ${message}

I'll connect this to what we've talked about before and give you a helpful answer.`;
      } else {
        // General queries - minimal context
        let contextNote = '';
        if (comprehensiveMemory && comprehensiveMemory.rawMessages.length > 0) {
          const recentContext = comprehensiveMemory.rawMessages
            .slice(-2) // Just last 2 messages for subtle context
            .map(msg => msg.message)
            .join(' ');
          contextNote = ` Since we've been discussing topics related to your previous questions, I'll keep that context in mind.`;
        }

        finalPrompt = `You're a helpful, friendly tutor. Answer questions naturally and conversationally, like a human would. Keep responses concise unless the question specifically needs a detailed explanation. Be encouraging but not overly enthusiastic.${contextNote}

Question: ${message}

Give a natural, helpful response.`;
      }
      
      // Use the new streaming function
      const stream = callGeminiWithRetryStream(
        GEMINI_MODELS.TEXT,
        finalPrompt,
        undefined, // no images
        documentContext // pass documents for context
      );
      
      for await (const chunk of stream) {
        yield chunk;
      }
      
    } catch (error) {
      console.error('Error processing text input stream:', error);
      throw new Error(`Failed to process text input stream: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  private static async *processImageInputStream(images: File[], model: any): AsyncGenerator<AIStreamChunk, void, unknown> {
    try {
      // Convert images to base64 strings for the retry function
      const imageBase64Array = await Promise.all(
        images.map(async (image) => {
          const arrayBuffer = await image.arrayBuffer();
          const base64 = btoa(String.fromCharCode(...new Uint8Array(arrayBuffer)));
          return `data:${image.type};base64,${base64}`;
        })
      );
      
      const prompt = `Hi! I'll take a look at your image and help explain what I see. Let me analyze this for you and give you a clear, helpful response.`;

      // Use the new streaming function
      const stream = callGeminiWithRetryStream(
        GEMINI_MODELS.IMAGE_ANALYSIS,
        prompt,
        imageBase64Array
      );
      
      for await (const chunk of stream) {
        yield chunk;
      }
      
    } catch (error) {
      console.error('Error processing image input stream:', error);
      throw new Error(`Failed to process image input stream: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  private static async *processMultimodalInputStream(
    message: string, 
    images: File[], 
    model: any, 
    documentContext?: DocumentContext[],
    comprehensiveMemory?: ComprehensiveMemoryContext,
    userContext?: string,
    isDocumentQuery: boolean = false
  ): AsyncGenerator<AIStreamChunk, void, unknown> {
    try {
      // Convert images to base64 strings for the retry function
      const imageBase64Array = await Promise.all(
        images.map(async (image) => {
          const arrayBuffer = await image.arrayBuffer();
          const base64 = btoa(String.fromCharCode(...new Uint8Array(arrayBuffer)));
          return `data:${image.type};base64,${base64}`;
        })
      );

      let finalPrompt: string;
      
      if (isDocumentQuery && documentContext && documentContext.length > 0) {
        const contextString = documentContext.map(doc => 
          `${doc.name}: ${doc.content}`
        ).join('\n\n');
        
        finalPrompt = `I'll analyze your images and use the information from your documents to give you a helpful answer.

Documents:
${contextString}

Your question: ${message}

Let me look at the images and connect them with your document information.`;
      } else if (comprehensiveMemory && (comprehensiveMemory.rawMessages.length > 0 || comprehensiveMemory.conversationSummaries.length > 0)) {
        // Use comprehensive memory for images + conversation context
        let memoryContextString = '';
        
        if (comprehensiveMemory.conversationSummaries.length > 0) {
          const summariesText = comprehensiveMemory.conversationSummaries
            .map(summary => `Summary: ${summary.summary}`)
            .join('\n');
          memoryContextString += `Previous conversations:\n${summariesText}\n\n`;
        }
        
        if (comprehensiveMemory.rawMessages.length > 0) {
          const recentMessages = comprehensiveMemory.rawMessages
            .slice(-3) // Last 3 messages for context
            .map(msg => `${msg.role}: ${msg.message}`)
            .join('\n');
          memoryContextString += `Recent messages:\n${recentMessages}\n\n`;
        }
        
        finalPrompt = `Hi again! I'll analyze these images while considering our conversation history.

${memoryContextString}Your question: ${message}

Let me look at the images and connect them to what we've discussed.`;
      } else {
        // General image analysis
        let contextNote = '';
        if (comprehensiveMemory && comprehensiveMemory.rawMessages.length > 0) {
          contextNote = ` I'll keep our previous conversation in mind as I analyze these images.`;
        }

        finalPrompt = `You're a helpful tutor analyzing images with text. Be conversational and natural. Answer the question about the images clearly and concisely unless more detail is specifically needed.${contextNote}

Question: ${message}

Analyze the images and give a helpful response.`;
      }

      // Use the new streaming function
      const stream = callGeminiWithRetryStream(
        GEMINI_MODELS.MULTIMODAL,
        finalPrompt,
        imageBase64Array,
        documentContext
      );

      for await (const chunk of stream) {
        yield chunk;
      }
      
    } catch (error) {
      console.error('Error processing multimodal input stream:', error);
      throw new Error(`Failed to process multimodal input stream: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  static async *processMessageStream(
    message: string, 
    images: File[] = [], 
    documents: File[] = [],
    selectedModel?: keyof typeof GEMINI_MODELS,
    useUploadedDocuments: boolean = true,
    conversationId?: string,
    userContext?: string
  ): AsyncGenerator<AIStreamChunk, void, unknown> {
    // Determine input type based on available content
    let inputType: 'text' | 'image' | 'multimodal' | 'document';
    
    if (documents.length > 0 && images.length > 0) {
      inputType = 'multimodal';
    } else if (documents.length > 0) {
      inputType = 'document';
    } else if (images.length > 0) {
      inputType = 'image';
    } else {
      inputType = 'text';
    }
    
    const model = getModelForInput(inputType === 'document' ? 'text' : inputType);
    
    let documentContext: DocumentContext[] = [];
    let comprehensiveMemory: ComprehensiveMemoryContext | null = null;

    // Check if user is asking about documents/files
    const isDocumentQuery = this.isAskingAboutDocuments(message);

    // Get documents if needed
    if (isDocumentQuery && useUploadedDocuments) {
      documentContext = await this.searchUploadedDocuments(message);
    }

    // NEW COMPREHENSIVE MEMORY APPROACH: Always get ALL context
    if (conversationId) {
      try {
        comprehensiveMemory = await MemoryService.getComprehensiveMemoryContext(conversationId);
      } catch (error) {
        console.error('Error retrieving comprehensive memory:', error);
      }
    }

    // Store user message and handle memory operations
    if (conversationId) {
      try {
        // Store user message first
        const userResult = await MemoryService.storeRawMessage(conversationId, 'user', message);
        
        // Check if we should trigger summarization
        if (userResult.shouldSummarize) {
          MemoryService.triggerSmartSummarization(conversationId).catch(error => {
            console.error('Background smart summarization failed:', error);
          });
        }

        // Skip reference tracking for now to avoid errors
        // TODO: Re-enable after testing basic functionality
        
      } catch (error) {
        console.error('Error with memory operations:', error);
        // Don't let memory errors break the main response
      }
    }
    
    switch (inputType) {
      case 'text':
        yield* this.processTextInputStream(message, model, documentContext, comprehensiveMemory, userContext, isDocumentQuery);
        break;
      case 'image':
        yield* this.processImageInputStream(images, model);
        break;
      case 'multimodal':
        yield* this.processMultimodalInputStream(message, images, model, documentContext, comprehensiveMemory, userContext, isDocumentQuery);
        break;
      case 'document':
        yield* this.processTextInputStream(message, model, documentContext, comprehensiveMemory, userContext, isDocumentQuery);
        break;
      default:
        yield* this.processTextInputStream(message, model, documentContext, comprehensiveMemory, userContext, isDocumentQuery);
    }
  }

  private static async processTextInput(
    message: string, 
    model: any, 
    documentContext?: DocumentContext[],
    comprehensiveMemory?: ComprehensiveMemoryContext,
    userContext?: string,
    isDocumentQuery: boolean = false
  ): Promise<string> {
    try {
      let finalPrompt: string;
      
      if (isDocumentQuery && documentContext && documentContext.length > 0) {
        const contextString = documentContext.map(doc => 
          `${doc.name}: ${doc.content}`
        ).join('\n\n');
        
        finalPrompt = `Hi! I'll help you with your question using the documents you've shared.

Documents:
${contextString}

Your question: ${message}

I'll give you a clear answer based on these documents and let you know if I'm adding anything from my general knowledge.`;
      } else if (comprehensiveMemory && (comprehensiveMemory.rawMessages.length > 0 || comprehensiveMemory.conversationSummaries.length > 0)) {
        // Use comprehensive memory context
        let memoryContextString = '';
        
        // Add conversation summaries first
        if (comprehensiveMemory.conversationSummaries.length > 0) {
          const summariesText = comprehensiveMemory.conversationSummaries
            .map(summary => `Summary: ${summary.summary}`)
            .join('\n');
          memoryContextString += `Previous conversations:\n${summariesText}\n\n`;
        }
        
        // Add recent raw messages for immediate context
        if (comprehensiveMemory.rawMessages.length > 0) {
          const recentMessages = comprehensiveMemory.rawMessages
            .slice(-5) // Last 5 messages for immediate context
            .map(msg => `${msg.role}: ${msg.message}`)
            .join('\n');
          memoryContextString += `Recent messages:\n${recentMessages}\n\n`;
        }
        
        finalPrompt = `Hi again! Based on our conversation history and your new question, let me help you out.

${memoryContextString}Your question: ${message}

I'll connect this to what we've talked about before and give you a helpful answer.`;
      } else {
        // General queries - minimal context
        let contextNote = '';
        if (comprehensiveMemory && comprehensiveMemory.rawMessages.length > 0) {
          const recentContext = comprehensiveMemory.rawMessages
            .slice(-2) // Just last 2 messages for subtle context
            .map(msg => msg.message)
            .join(' ');
          contextNote = ` Since we've been discussing topics related to your previous questions, I'll keep that context in mind.`;
        }

        finalPrompt = `You're a helpful, friendly tutor. Answer questions naturally and conversationally, like a human would. Keep responses concise unless the question specifically needs a detailed explanation. Be encouraging but not overly enthusiastic.${contextNote}

Question: ${message}

Give a natural, helpful response.`;
      }
      
      // Use the new retry logic instead of calling model directly
      const result = await callGeminiWithRetry(
        GEMINI_MODELS.TEXT,
        finalPrompt,
        undefined, // no images
        documentContext // pass documents for context
      );
      
      return result.text;
    } catch (error) {
      console.error('Error processing text input:', error);
      throw new Error(`Failed to process text input: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  private static async processImageInput(images: File[], model: any): Promise<string> {
    try {
      // Convert images to base64 strings for the retry function
      const imageBase64Array = await Promise.all(
        images.map(async (image) => {
          const arrayBuffer = await image.arrayBuffer();
          const base64 = btoa(String.fromCharCode(...new Uint8Array(arrayBuffer)));
          return `data:${image.type};base64,${base64}`;
        })
      );
      
      const prompt = `Hi! I'll take a look at your image and help explain what I see. Let me analyze this for you and give you a clear, helpful response.`;

      // Use the new retry logic
      const result = await callGeminiWithRetry(
        GEMINI_MODELS.IMAGE_ANALYSIS,
        prompt,
        imageBase64Array
      );
      
      return result.text;
    } catch (error) {
      console.error('Error processing image input:', error);
      throw new Error(`Failed to process image input: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  private static async processMultimodalInput(
    message: string, 
    images: File[], 
    model: any, 
    documentContext?: DocumentContext[],
    comprehensiveMemory?: ComprehensiveMemoryContext,
    userContext?: string,
    isDocumentQuery: boolean = false
  ): Promise<string> {
    try {
      // Convert images to base64 strings for the retry function
      const imageBase64Array = await Promise.all(
        images.map(async (image) => {
          const arrayBuffer = await image.arrayBuffer();
          const base64 = btoa(String.fromCharCode(...new Uint8Array(arrayBuffer)));
          return `data:${image.type};base64,${base64}`;
        })
      );

      let finalPrompt: string;
      
      if (isDocumentQuery && documentContext && documentContext.length > 0) {
        const contextString = documentContext.map(doc => 
          `${doc.name}: ${doc.content}`
        ).join('\n\n');
        
        finalPrompt = `I'll analyze your images and use the information from your documents to give you a helpful answer.

Documents:
${contextString}

Your question: ${message}

Let me look at the images and connect them with your document information.`;
      } else if (comprehensiveMemory && (comprehensiveMemory.rawMessages.length > 0 || comprehensiveMemory.conversationSummaries.length > 0)) {
        // Use comprehensive memory for images + conversation context
        let memoryContextString = '';
        
        if (comprehensiveMemory.conversationSummaries.length > 0) {
          const summariesText = comprehensiveMemory.conversationSummaries
            .map(summary => `Summary: ${summary.summary}`)
            .join('\n');
          memoryContextString += `Previous conversations:\n${summariesText}\n\n`;
        }
        
        if (comprehensiveMemory.rawMessages.length > 0) {
          const recentMessages = comprehensiveMemory.rawMessages
            .slice(-3) // Last 3 messages for context
            .map(msg => `${msg.role}: ${msg.message}`)
            .join('\n');
          memoryContextString += `Recent messages:\n${recentMessages}\n\n`;
        }
        
        finalPrompt = `Hi again! I'll analyze these images while considering our conversation history.

${memoryContextString}Your question: ${message}

Let me look at the images and connect them to what we've discussed.`;
      } else {
        // General image analysis
        let contextNote = '';
        if (comprehensiveMemory && comprehensiveMemory.rawMessages.length > 0) {
          contextNote = ` I'll keep our previous conversation in mind as I analyze these images.`;
        }

        finalPrompt = `You're a helpful tutor analyzing images with text. Be conversational and natural. Answer the question about the images clearly and concisely unless more detail is specifically needed.${contextNote}

Question: ${message}

Analyze the images and give a helpful response.`;
      }

      // Use the new retry logic
      const result = await callGeminiWithRetry(
        GEMINI_MODELS.MULTIMODAL,
        finalPrompt,
        imageBase64Array,
        documentContext
      );

      return result.text;
    } catch (error) {
      console.error('Error processing multimodal input:', error);
      throw new Error(`Failed to process multimodal input: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  static async processMessage(
    message: string, 
    images: File[] = [], 
    documents: File[] = [],
    selectedModel?: keyof typeof GEMINI_MODELS,
    useUploadedDocuments: boolean = true,
    conversationId?: string,
    userContext?: string
  ): Promise<AIResponse> {
    // Determine input type based on available content
    let inputType: 'text' | 'image' | 'multimodal' | 'document';
    
    if (documents.length > 0 && images.length > 0) {
      inputType = 'multimodal';
    } else if (documents.length > 0) {
      inputType = 'document';
    } else if (images.length > 0) {
      inputType = 'image';
    } else {
      inputType = 'text';
    }
    
    const model = getModelForInput(inputType === 'document' ? 'text' : inputType);
    
    let response: string;
    let documentContext: DocumentContext[] = [];
    let comprehensiveMemory: ComprehensiveMemoryContext | null = null;

    // Check if user is asking about documents/files
    const isDocumentQuery = this.isAskingAboutDocuments(message);

    // Get documents if needed
    if (isDocumentQuery && useUploadedDocuments) {
      documentContext = await this.searchUploadedDocuments(message);
    }

    // NEW COMPREHENSIVE MEMORY APPROACH: Always get ALL context
    if (conversationId) {
      try {
        comprehensiveMemory = await MemoryService.getComprehensiveMemoryContext(conversationId);
      } catch (error) {
        console.error('Error retrieving comprehensive memory:', error);
      }
    }

    // Store user message and handle memory operations
    if (conversationId) {
      try {
        // Store user message first
        const userResult = await MemoryService.storeRawMessage(conversationId, 'user', message);
        
        // Check if we should trigger summarization
        if (userResult.shouldSummarize) {
          MemoryService.triggerSmartSummarization(conversationId).catch(error => {
            console.error('Background smart summarization failed:', error);
          });
        }

        // Skip reference tracking for now to avoid errors
        // TODO: Re-enable after testing basic functionality
        
      } catch (error) {
        console.error('Error with memory operations:', error);
        // Don't let memory errors break the main response
      }
    }
    
    switch (inputType) {
      case 'text':
        response = await this.processTextInput(message, model, documentContext, comprehensiveMemory, userContext, isDocumentQuery);
        break;
      case 'image':
        response = await this.processImageInput(images, model);
        break;
      case 'multimodal':
        response = await this.processMultimodalInput(message, images, model, documentContext, comprehensiveMemory, userContext, isDocumentQuery);
        break;
      case 'document':
        response = await this.processTextInput(message, model, documentContext, comprehensiveMemory, userContext, isDocumentQuery);
        break;
      default:
        response = await this.processTextInput(message, model, documentContext, comprehensiveMemory, userContext, isDocumentQuery);
    }

    // Store user message for memory system (background operation)
    // Note: Message was already stored above, no need to store again

    return {
      text: response,
      model: selectedModel || inputType,
      inputType,
    };
  }

  // Build document context by generating signed URLs for user's uploaded files
  private static async getSignedUrlDocumentContext(): Promise<DocumentContext[]> {
    try {
      const { data: userData, error: authError } = await supabase.auth.getUser();
      if (authError) {
        console.error('Error getting user for signed URL context:', authError);
        return [];
      }

      const userId = userData.user?.id;
      if (!userId) return [];

      // List files under the user's folder
      const { data: files, error: listError } = await supabase.storage
        .from('uploadedfiles')
        .list(userId, { limit: 100, offset: 0 });

      if (listError || !files || files.length === 0) return [];

      // For now, only fetch text-like files via signed URL for context
      const textLikeExtensions = ['.txt', '.md', '.markdown'];

      const contexts: DocumentContext[] = [];

      for (const file of files) {
        const lowerName = file.name.toLowerCase();
        const isTextLike = textLikeExtensions.some(ext => lowerName.endsWith(ext));
        if (!isTextLike) continue;

        const path = `${userId}/${file.name}`;
        const { data: signedData, error: signErr } = await supabase.storage
          .from('uploadedfiles')
          .createSignedUrl(path, 3600);

        if (signErr || !signedData?.signedUrl) continue;

        try {
          const res = await fetch(signedData.signedUrl);
          if (!res.ok) continue;
          const content = await res.text();
          contexts.push({ name: file.name, content, type: 'signed_url' });
        } catch (fetchErr) {
          console.error('Failed to fetch via signed URL:', fetchErr);
        }
      }

      return contexts;
    } catch (error) {
      console.error('Error building signed URL document context:', error);
      return [];
    }
  }

  // Method to search uploaded documents and get relevant context
  static async searchUploadedDocuments(query: string, userId?: string): Promise<DocumentContext[]> {
    try {
      // Get user ID if not provided
      if (!userId) {
        const { data: { user } } = await supabase.auth.getUser();
        userId = user?.id;
        if (!userId) {
          console.error('No user ID available for search');
          return [];
        }
      }

      const { data: sessionData } = await supabase.auth.getSession();
      const token = sessionData?.session?.access_token;

      const { data, error } = await supabase.functions.invoke('search-chunks', {
        body: { query, top_k: 5 },
        headers: { Authorization: `Bearer ${token}` }
      });

      if (error) {
        console.error('Search chunks failed:', error);
        throw new Error('Failed to search chunks');
      }

      const results = (data as any)?.results || [];

      return (results).map((r: any) => ({
        name: r.file_name || r.storage_path || 'Document chunk',
        content: r.content,
        type: 'retrieval_result'
      }));
    } catch (error) {
      console.error('Error searching chunks:', error);
      return [];
    }
  }

  // Helper function to detect if user is asking about documents
  private static isAskingAboutDocuments(message: string): boolean {
    const documentKeywords = [
      'document', 'pdf', 'file', 'upload', 'paper', 'reading',
      'what does the document say', 'according to the document',
      'in the file', 'from the pdf', 'what did i upload',
      'summarize the document', 'explain the document',
      'tell me about the document', 'what\'s in the document',
      'document content', 'file content', 'uploaded file'
    ];
    
    const messageLower = message.toLowerCase();
    return documentKeywords.some(keyword => messageLower.includes(keyword));
  }

  // Helper function to detect if user is asking about memories/previous conversations
  private static isAskingAboutMemories(message: string): boolean {
    const memoryKeywords = [
      'what did we discuss', 'what did i ask before', 'earlier conversation',
      'previous question', 'what did we talk about', 'remind me',
      'our conversation', 'what i said before', 'my previous question',
      'earlier topic', 'before we discussed', 'you mentioned earlier',
      'from our chat', 'in our conversation', 'previously'
    ];
    
    const messageLower = message.toLowerCase();
    return memoryKeywords.some(keyword => messageLower.includes(keyword));
  }
}
