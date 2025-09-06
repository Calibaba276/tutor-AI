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
  private static async extractTextFromDocument(file: File): Promise<string> {
    try {
      if (file.type === 'text/plain' || file.name.endsWith('.txt')) {
        return await file.text();
      }
      
      if (file.type === 'application/pdf' || file.name.endsWith('.pdf')) {
        try {
          // Dynamic import for pdf-parse to avoid SSR issues
          const pdfParse = await import('pdf-parse');
          const arrayBuffer = await file.arrayBuffer();
          const pdfData = await pdfParse.default(Buffer.from(arrayBuffer));
          return pdfData.text;
        } catch (pdfError) {
          console.error('PDF parsing error:', pdfError);
          return `[PDF Document: ${file.name}] - Content extraction failed. Please ensure the PDF is not corrupted or password-protected.`;
        }
      }
      
      if (file.type === 'application/msword' || file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' || 
          file.name.endsWith('.doc') || file.name.endsWith('.docx')) {
        // For Word documents, we'll need a Word parsing library
        // For now, we'll return a placeholder
        return `[Word Document: ${file.name}] - Content extraction requires Word parsing library. Please convert to text format for full functionality.`;
      }
      
      return `[Document: ${file.name}] - Unsupported file type for text extraction.`;
    } catch (error) {
      console.error('Error extracting text from document:', error);
      return `[Error reading ${file.name}] - Could not extract text content.`;
    }
  }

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
      // Convert images to base64 or use Google's image handling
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

  private static async processDocumentInput(message: string, documents: File[], model: any): Promise<string> {
    try {
      // Extract text content from all documents
      const documentContexts = await Promise.all(
        documents.map(async (doc) => ({
          name: doc.name,
          content: await this.extractTextFromDocument(doc),
          type: doc.type
        }))
      );

      // Process as text input with document context
      return await this.processTextInput(message, model, documentContexts);
    } catch (error) {
      console.error('Error processing document input:', error);
      throw new Error('Failed to process document input');
    }
  }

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
    
    // Search uploaded documents if enabled and no local documents provided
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
        response = await this.processDocumentInput(message, documents, model);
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

  // Method to get document context for a conversation
  static async getDocumentContext(documents: File[]): Promise<DocumentContext[]> {
    try {
      return await Promise.all(
        documents.map(async (doc) => ({
          name: doc.name,
          content: await this.extractTextFromDocument(doc),
          type: doc.type
        }))
      );
    } catch (error) {
      console.error('Error getting document context:', error);
      return [];
    }
  }

  // Method to search uploaded documents and get relevant context
  static async searchUploadedDocuments(query: string): Promise<DocumentContext[]> {
    try {
      const response = await fetch('https://pwkpxcvuxqrloyiyvfjj.supabase.co/functions/v1/search-files', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${(await supabase.auth.getSession()).data.session?.access_token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          query: query,
          limit: 5
        })
      });

      if (!response.ok) {
        throw new Error('Failed to search documents');
      }

      const { chunks } = await response.json();
      
      // Convert chunks to DocumentContext format
      return chunks.map((chunk: any) => ({
        name: chunk.documents?.title || 'Unknown Document',
        content: chunk.content,
        type: 'search_result'
      }));
    } catch (error) {
      console.error('Error searching uploaded documents:', error);
      return [];
    }
  }
}
