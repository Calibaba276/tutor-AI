import { GoogleGenerativeAI, GenerativeModel } from "@google/generative-ai";

const API_KEY = "AIzaSyAnHZEOpXRYOT5iwPE792nQbjSelYQYyyc";

const genAI = new GoogleGenerativeAI(API_KEY);

// Model configurations for different use cases - Updated to Gemini 2.0
export const GEMINI_MODELS = {
  TEXT: "gemini-2.0-flash-exp", // Best for text-only conversations
  MULTIMODAL: "gemini-2.0-flash-exp", // Best for text + image
  IMAGE_ANALYSIS: "gemini-2.0-flash-exp", // Best for image-heavy tasks
  CREATIVE: "gemini-2.0-flash-exp", // Best for creative writing
} as const;

export type ModelType = keyof typeof GEMINI_MODELS;

// Get the appropriate model based on input type
export const getModelForInput = (inputType: 'text' | 'image' | 'multimodal'): GenerativeModel => {
  switch (inputType) {
    case 'text':
      return genAI.getGenerativeModel({ model: GEMINI_MODELS.TEXT });
    case 'image':
      return genAI.getGenerativeModel({ model: GEMINI_MODELS.IMAGE_ANALYSIS });
    case 'multimodal':
      return genAI.getGenerativeModel({ model: GEMINI_MODELS.MULTIMODAL });
    default:
      return genAI.getGenerativeModel({ model: GEMINI_MODELS.TEXT });
  }
};

// Helper function to detect input type
export const detectInputType = (message: string, hasImages: boolean = false): 'text' | 'image' | 'multimodal' => {
  if (hasImages && message.trim()) {
    return 'multimodal';
  } else if (hasImages) {
    return 'image';
  } else {
    return 'text';
  }
};

// Get model display name
export const getModelDisplayName = (modelType: ModelType): string => {
  const modelNames = {
    TEXT: "Gemini 2.0 Flash",
    MULTIMODAL: "Gemini 2.0 Flash",
    IMAGE_ANALYSIS: "Gemini 2.0 Flash",
    CREATIVE: "Gemini 2.0 Flash",
  };
  return modelNames[modelType];
};

export default genAI;