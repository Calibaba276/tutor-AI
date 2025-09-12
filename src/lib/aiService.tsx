import { getModelForInput, detectInputType, GEMINI_MODELS } from './geminiCall';
import supabase from './supaClient';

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

  private static async processTextInput(message: string, model: any, documentContext?: DocumentContext[]): Promise<string> {
    try {
      let prompt = message;
      // If we have document context, prepend it to the user's message
      if (documentContext && documentContext.length > 0) {
        const contextText = documentContext.map(doc => 
          `Document: ${doc.name}\nContent: ${doc.content}\n---`
        ).join('\n');
        prompt = `Based on the following documents, please answer the user's question:\n\n${contextText}\n\nUser Question: ${message}\n\nPlease provide a comprehensive answer based on the document content. If the documents don't contain relevant information, please say so.`;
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

  private static async processMultimodalInput(message: string, images: File[], model: any, documentContext?: DocumentContext[]): Promise<string> {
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
      
      // If we have document context, prepend it to the user's message
      if (documentContext && documentContext.length > 0) {
        const contextText = documentContext.map(doc => 
          `Document: ${doc.name}\nContent: ${doc.content}\n---`
        ).join('\n');
        
        prompt = `Based on the following documents and the attached images, please answer the user's question:\n\n${contextText}\n\nUser Question: ${message}\n\nPlease analyze both the document content and the images to provide a comprehensive answer.`;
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
    useUploadedDocuments: boolean = true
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

    // Build document context via search if enabled and no local documents provided
    if (useUploadedDocuments && documents.length === 0) {
      documentContext = await this.searchUploadedDocuments(message);
    }
    
    switch (inputType) {
      case 'text':
        response = await this.processTextInput(message, model, documentContext);
        break;
      case 'image':
        response = await this.processImageInput(images, model);
        break;
      case 'multimodal':
        response = await this.processMultimodalInput(message, images, model, documentContext);
        break;
      case 'document':
        // Document context is handled by Gemini; pass documents as context if needed
        response = await this.processTextInput(message, model, documentContext);
        break;
      default:
        response = await this.processTextInput(message, model, documentContext);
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
