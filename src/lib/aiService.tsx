import { getModelForInput, detectInputType, GEMINI_MODELS } from './geminiCall';
import supabase from './supaClient';
import MemoryService, { MemoryContext } from './memoryService';

export interface AIResponse {
  text: string;
  model: string;
  inputType: 'text' | 'image' | 'multimodal' | 'document';
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  images?: File[];
  documents?: File[];
  timestamp: Date;
}

export interface DocumentContext {
  name: string;
  content: string;
  type: string;
}

export class AIService {

  private static async processTextInput(
    message: string, 
    model: any, 
    documentContext?: DocumentContext[],
    memoryContext?: MemoryContext[],
    userContext?: string,
    isDocumentQuery: boolean = false,
    isMemoryQuery: boolean = false
  ): Promise<string> {
    try {
      let finalPrompt: string;
      
      if (isDocumentQuery && documentContext && documentContext.length > 0) {
        const contextString = documentContext.map(doc => 
          `${doc.name}: ${doc.content}`
        ).join('\n\n');
        
        finalPrompt = `You are a helpful AI tutor. Answer the user's question using the provided documents.

Documents:
${contextString}

User Question: ${message}

Use the document information to provide a comprehensive answer. If the documents don't contain all the information needed, you can supplement with your general knowledge while noting what comes from the documents.`;
      } else if (isMemoryQuery && memoryContext && memoryContext.length > 0) {
        const contextString = memoryContext
          .map(memory => `Previous: ${memory.summary}`)
          .join('\n');
        
        finalPrompt = `You are a helpful AI tutor. Answer based on our previous conversations and your knowledge.

Previous Conversations:
${contextString}

User Question: ${message}

Use our conversation history to provide a personalized answer. If you need to add information not covered in our previous chats, feel free to do so while referencing what we discussed before.`;
      } else {
        // General queries - can include subtle context for personalization
        let contextNote = '';
        if (memoryContext && memoryContext.length > 0) {
          const recentContext = memoryContext
            .map(memory => memory.summary)
            .join(' ');
          contextNote = `\n\nBackground context (use subtly if relevant): The user has been learning about: ${recentContext}`;
        }

        finalPrompt = `You are a helpful AI tutor. Provide a clear, educational response to help the student learn.

Guidelines:
- Give comprehensive, helpful answers
- Explain concepts clearly with examples when appropriate  
- Be encouraging and supportive
- Focus primarily on the current question
- If you have context about the user's learning journey, use it subtly to personalize your response
- Avoid explicitly mentioning "uploaded documents" or "previous conversations" unless directly relevant${contextNote}

User Question: ${message}

Provide a helpful, educational response.`;
      }
      
      const result = await model.generateContent(finalPrompt);
      const response = await result.response;
      return response.text();
    } catch (error) {
      console.error('Error processing text input:', error);
      throw new Error('Failed to process text input');
    }
  }

  private static async processImageInput(images: File[], model: any): Promise<string> {
    try {
      const imageParts = await Promise.all(
        images.map(async (image) => {
          const arrayBuffer = await image.arrayBuffer();
          return {
            inlineData: {
              data: Buffer.from(arrayBuffer).toString('base64'),
              mimeType: image.type,
            },
          };
        })
      );
      const result = await model.generateContent(imageParts);
      const response = await result.response;
      return response.text();
    } catch (error) {
      console.error('Error processing image input:', error);
      throw new Error('Failed to process image input');
    }
  }

  private static async processMultimodalInput(
    message: string, 
    images: File[], 
    model: any, 
    documentContext?: DocumentContext[],
    memoryContext?: MemoryContext[],
    userContext?: string,
    isDocumentQuery: boolean = false,
    isMemoryQuery: boolean = false
  ): Promise<string> {
    try {
      const imageParts = await Promise.all(
        images.map(async (image) => {
          const arrayBuffer = await image.arrayBuffer();
          return {
            inlineData: {
              data: Buffer.from(arrayBuffer).toString('base64'),
              mimeType: image.type,
            },
          };
        })
      );

      let finalPrompt: string;
      
      if (isDocumentQuery && documentContext && documentContext.length > 0) {
        const contextString = documentContext.map(doc => 
          `${doc.name}: ${doc.content}`
        ).join('\n\n');
        
        finalPrompt = `You are a helpful AI tutor. Analyze the images and use the provided documents to give a comprehensive answer.

Documents:
${contextString}

User Question: ${message}

Analyze the images and combine this with the document information to provide a thorough response.`;
      } else if (isMemoryQuery && memoryContext && memoryContext.length > 0) {
        const contextString = memoryContext
          .map(memory => `Previous: ${memory.summary}`)
          .join('\n');
        
        finalPrompt = `You are a helpful AI tutor. Analyze the images considering our previous conversations.

Previous Conversations:
${contextString}

User Question: ${message}

Analyze the images and provide an answer that considers our conversation history when relevant.`;
      } else {
        // General image analysis - can include subtle context
        let contextNote = '';
        if (memoryContext && memoryContext.length > 0) {
          const recentContext = memoryContext
            .map(memory => memory.summary)
            .join(' ');
          contextNote = `\n\nBackground context (use subtly if relevant): The user has been learning about: ${recentContext}`;
        }

        finalPrompt = `You are a helpful AI tutor. Analyze the images and provide a comprehensive educational response.

Guidelines:
- Analyze what you see in the images thoroughly
- Provide helpful explanations and context
- Be educational and supportive
- Focus on helping the student learn from the visual content
- If you have context about the user's learning journey, use it subtly to personalize your response${contextNote}

User Question: ${message}

Analyze the images and provide a helpful educational response.`;
      }

      const content = [
        { text: finalPrompt },
        ...imageParts,
      ];

      const result = await model.generateContent(content);
      const response = await result.response;
      return response.text();
    } catch (error) {
      console.error('Error processing multimodal input:', error);
      throw new Error('Failed to process multimodal input');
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
    let memoryContext: MemoryContext[] = [];

    // Check if user is asking about documents/files or memories
    const isDocumentQuery = this.isAskingAboutDocuments(message);
    const isMemoryQuery = this.isAskingAboutMemories(message);

    // BALANCED FILTERING: Include context when explicitly requested, subtle context for general queries
    if (isDocumentQuery && useUploadedDocuments) {
      documentContext = await this.searchUploadedDocuments(message);
    }

    if (isMemoryQuery && conversationId) {
      try {
        memoryContext = await MemoryService.searchRelevantMemories(conversationId, message, 3);
      } catch (error) {
        console.error('Error retrieving memories:', error);
      }
    } else if (conversationId && !isDocumentQuery) {
      // For general queries, include minimal recent context for personalization
      try {
        memoryContext = await MemoryService.getRecentMemories(conversationId, 2);
      } catch (error) {
        console.error('Error retrieving recent memories:', error);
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
        response = await this.processTextInput(message, model, documentContext, memoryContext, userContext, isDocumentQuery, isMemoryQuery);
        break;
      case 'image':
        response = await this.processImageInput(images, model);
        break;
      case 'multimodal':
        response = await this.processMultimodalInput(message, images, model, documentContext, memoryContext, userContext, isDocumentQuery, isMemoryQuery);
        break;
      case 'document':
        response = await this.processTextInput(message, model, documentContext, memoryContext, userContext, isDocumentQuery, isMemoryQuery);
        break;
      default:
        response = await this.processTextInput(message, model, documentContext, memoryContext, userContext, isDocumentQuery, isMemoryQuery);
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
