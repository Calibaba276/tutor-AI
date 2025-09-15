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
    userContext?: string
  ): Promise<string> {
    try {
      let prompt = message;
      
      // Build context from memory and documents
      let contextParts: string[] = [];
      
      // Add user context (learning goals) if available
      if (userContext && userContext.trim()) {
        contextParts.push(`User Learning Goals and Context:\n${userContext}\n---`);
      }
      
      // Add memory context if available
      if (memoryContext && memoryContext.length > 0) {
        const memoryText = memoryContext
          .map(memory => `Previous Context (Batch ${memory.batch_number}): ${memory.summary}`)
          .join('\n');
        contextParts.push(`Previous Conversation Context:\n${memoryText}\n---`);
      }
      if (memoryContext && memoryContext.length > 0) {
        const memoryText = memoryContext
          .map(memory => `Previous Context (Batch ${memory.batch_number}): ${memory.summary}`)
          .join('\n');
        contextParts.push(`Previous Conversation Context:\n${memoryText}\n---`);
      }
      
      // Add document context if available
      if (documentContext && documentContext.length > 0) {
        const documentText = documentContext.map(doc => 
          `Document: ${doc.name}\nContent: ${doc.content}\n---`
        ).join('\n');
        contextParts.push(`Reference Documents:\n${documentText}\n---`);
      }
      
      // Build final prompt with context
      if (contextParts.length > 0) {
        prompt = `${contextParts.join('\n')}\n\nUser Question: ${message}\n\nPlease provide a comprehensive answer using the context above. Reference previous conversations when relevant, and cite documents when applicable. If the context doesn't contain relevant information, please say so.`;
      }
      
      const result = await model.generateContent(prompt);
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
    userContext?: string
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

      let prompt = message;
      
      // Build context from memory and documents
      let contextParts: string[] = [];
      
      // Add user context (learning goals) if available
      if (userContext && userContext.trim()) {
        contextParts.push(`User Learning Goals and Context:\n${userContext}\n---`);
      }
      
      // Add memory context if available
      if (memoryContext && memoryContext.length > 0) {
        const memoryText = memoryContext
          .map(memory => `Previous Context (Batch ${memory.batch_number}): ${memory.summary}`)
          .join('\n');
        contextParts.push(`Previous Conversation Context:\n${memoryText}\n---`);
      }
      
      // Add document context if available
      if (documentContext && documentContext.length > 0) {
        const documentText = documentContext.map(doc => 
          `Document: ${doc.name}\nContent: ${doc.content}\n---`
        ).join('\n');
        contextParts.push(`Reference Documents:\n${documentText}\n---`);
      }
      
      // Build final prompt with context
      if (contextParts.length > 0) {
        prompt = `${contextParts.join('\n')}\n\nUser Question: ${message}\n\nPlease analyze the attached images along with the context above to provide a comprehensive answer. Reference previous conversations and documents when relevant.`;
      }

      const content = [
        { text: prompt },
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

  // ...existing code...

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
    
    // If a specific model is selected, use it; otherwise auto-detect
    const modelType = selectedModel || inputType;
    const model = getModelForInput(inputType === 'document' ? 'text' : inputType);
    
    let response: string;
    let documentContext: DocumentContext[] = [];
    let memoryContext: MemoryContext[] = [];

    // Build document context via search if enabled and no local documents provided
    if (useUploadedDocuments && documents.length === 0) {
      documentContext = await this.searchUploadedDocuments(message);
    }

    // Retrieve relevant memories if conversationId is provided
    if (conversationId) {
      try {
        // First try semantic search for relevant memories
        memoryContext = await MemoryService.searchRelevantMemories(conversationId, message, 5);
        
        // If semantic search fails or returns no results, get recent memories as fallback
        if (memoryContext.length === 0) {
          memoryContext = await MemoryService.getRecentMemories(conversationId, 3);
        }
      } catch (error) {
        console.error('Error retrieving memories:', error);
        // Continue without memory context
      }
    }
    
    switch (inputType) {
      case 'text':
        response = await this.processTextInput(message, model, documentContext, memoryContext, userContext);
        break;
      case 'image':
        response = await this.processImageInput(images, model);
        break;
      case 'multimodal':
        response = await this.processMultimodalInput(message, images, model, documentContext, memoryContext, userContext);
        break;
      case 'document':
        // Document context is handled by Gemini; pass documents as context if needed
        response = await this.processTextInput(message, model, documentContext, memoryContext, userContext);
        break;
      default:
        response = await this.processTextInput(message, model, documentContext, memoryContext, userContext);
    }

    // Store ONLY user message in memory if conversationId is provided
    if (conversationId) {
      try {
        // Store only the user message for future context
        const userResult = await MemoryService.storeRawMessage(conversationId, 'user', message);
        
        // Check if we should trigger summarization after storing user message
        if (userResult.shouldSummarize) {
          // Trigger summarization in the background (don't wait for it)
          MemoryService.triggerSummarization(conversationId).catch(error => {
            console.error('Background summarization failed:', error);
          });
        }
      } catch (error) {
        console.error('Error storing user message to memory:', error);
        // Continue without storing - don't fail the main response
      }
    }

    return {
      text: response,
      model: selectedModel || inputType,
      inputType,
    };
  }

  // ...existing code...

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
}
