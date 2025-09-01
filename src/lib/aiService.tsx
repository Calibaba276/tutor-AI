import { getModelForInput, detectInputType, GEMINI_MODELS } from './geminiCall';

export interface AIResponse {
  text: string;
  model: string;
  inputType: 'text' | 'image' | 'multimodal';
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  images?: File[];
  timestamp: Date;
}

export class AIService {
  private static async processTextInput(message: string, model: any): Promise<string> {
    try {
      const result = await model.generateContent(message);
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

  private static async processMultimodalInput(message: string, images: File[], model: any): Promise<string> {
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

      const content = [
        { text: message },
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
    selectedModel?: keyof typeof GEMINI_MODELS
  ): Promise<AIResponse> {
    // If a specific model is selected, use it; otherwise auto-detect
    const inputType = selectedModel ? 
      (images.length > 0 ? 'multimodal' : 'text') : 
      detectInputType(message, images.length > 0);
    
    const model = getModelForInput(inputType);
    
    let response: string;
    
    switch (inputType) {
      case 'text':
        response = await this.processTextInput(message, model);
        break;
      case 'image':
        response = await this.processImageInput(images, model);
        break;
      case 'multimodal':
        response = await this.processMultimodalInput(message, images, model);
        break;
      default:
        response = await this.processTextInput(message, model);
    }

    return {
      text: response,
      model: selectedModel || inputType,
      inputType,
    };
  }
}
