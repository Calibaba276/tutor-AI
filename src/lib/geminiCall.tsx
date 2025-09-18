import { GoogleGenerativeAI, GenerativeModel } from "@google/generative-ai";

const API_KEY = "AIzaSyAnHZEOpXRYOT5iwPE792nQbjSelYQYyyc";

const genAI = new GoogleGenerativeAI(API_KEY);

// Model configurations for different use cases - Updated to Gemini 2.0
export const GEMINI_MODELS = {
  TEXT: "gemini-2.5-flash", // Best for text-only conversations
  MULTIMODAL: "gemini-2.5-flash", // Best for text + image
  IMAGE_ANALYSIS: "gemini-2.5-flash", // Best for image-heavy tasks
  CREATIVE: "gemini-2.5-flash", // Best for creative writing
} as const;

// Model fallback chain for handling overloaded/failed models
export const MODEL_FALLBACK_CHAIN = [
  "gemini-2.5-flash",
  "gemini-1.5-flash",
  "gemini-1.5-pro",
  "gemini-1.0-pro"
];

export type ModelType = keyof typeof GEMINI_MODELS;

interface RetryOptions {
  maxRetries: number;
  baseDelay: number;
  maxDelay: number;
}

const DEFAULT_RETRY_OPTIONS: RetryOptions = {
  maxRetries: 3,
  baseDelay: 1000, // 1 second
  maxDelay: 10000  // 10 seconds
};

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

/**
 * Main function to call Gemini with retry logic and model fallback
 */
export async function callGeminiWithRetry(
  primaryModel: string,
  prompt: string,
  images?: string[],
  documents?: any[],
  retryOptions: RetryOptions = DEFAULT_RETRY_OPTIONS
): Promise<{ text: string; model: string }> {
  const { maxRetries, baseDelay, maxDelay } = retryOptions;
  
  // Try primary model first, then fallback models
  const modelsToTry = [primaryModel, ...MODEL_FALLBACK_CHAIN.filter(m => m !== primaryModel)];
  
  for (const modelName of modelsToTry) {
    const retriesForThisModel = modelName === primaryModel ? maxRetries : 1;
    
    for (let attempt = 0; attempt <= retriesForThisModel; attempt++) {
      try {
        console.log(`🤖 Attempting ${modelName} (attempt ${attempt + 1}/${retriesForThisModel + 1})`);
        
        const model = genAI.getGenerativeModel({ model: modelName });
        const content = buildContentForGemini(prompt, images, documents);
        
        const result = await model.generateContent(content);
        const response = await result.response;
        const text = response.text();
        
        console.log(`✅ Success with ${modelName}`);
        return { text, model: modelName };
        
      } catch (error: any) {
        const isRetryableError = 
          error.message?.includes('503') || 
          error.message?.includes('overloaded') ||
          error.message?.includes('rate limit') ||
          error.message?.includes('quota exceeded') ||
          error.message?.includes('temporarily unavailable');
        
        const isLastAttempt = attempt === retriesForThisModel;
        const isLastModel = modelName === modelsToTry[modelsToTry.length - 1];
        
        console.warn(`❌ ${modelName} attempt ${attempt + 1} failed:`, error.message);
        
        // If it's not a retryable error, try next model immediately
        if (!isRetryableError) {
          console.log(`🔄 Switching to next model due to non-retryable error`);
          break;
        }
        
        // If this is the last attempt for the last model, throw the error
        if (isLastAttempt && isLastModel) {
          throw new Error(`All models failed. Last error from ${modelName}: ${error.message}`);
        }
        
        // If this is the last attempt for this model, try next model
        if (isLastAttempt) {
          console.log(`🔄 All attempts for ${modelName} failed, trying next model`);
          break;
        }
        
        // Exponential backoff with jitter for retry
        const delay = Math.min(
          baseDelay * Math.pow(2, attempt) + Math.random() * 1000,
          maxDelay
        );
        
        console.log(`⏳ Retrying ${modelName} in ${Math.round(delay)}ms...`);
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
  }
  
  throw new Error('All models and retries exhausted');
}

/**
 * Streaming function to call Gemini with retry logic and model fallback
 */
export async function* callGeminiWithRetryStream(
  primaryModel: string,
  prompt: string,
  images?: string[],
  documents?: any[],
  retryOptions: RetryOptions = DEFAULT_RETRY_OPTIONS
): AsyncGenerator<{ text: string; model: string; isComplete: boolean }, void, unknown> {
  const { maxRetries, baseDelay, maxDelay } = retryOptions;
  
  // Try primary model first, then fallback models
  const modelsToTry = [primaryModel, ...MODEL_FALLBACK_CHAIN.filter(m => m !== primaryModel)];
  
  for (const modelName of modelsToTry) {
    const retriesForThisModel = modelName === primaryModel ? maxRetries : 1;
    
    for (let attempt = 0; attempt <= retriesForThisModel; attempt++) {
      try {
        console.log(`🤖 Streaming ${modelName} (attempt ${attempt + 1}/${retriesForThisModel + 1})`);
        
        const model = genAI.getGenerativeModel({ model: modelName });
        const content = buildContentForGemini(prompt, images, documents);
        
        const result = await model.generateContentStream(content);
        let fullText = '';
        
        for await (const chunk of result.stream) {
          const chunkText = chunk.text();
          if (chunkText) {
            fullText += chunkText;
            yield { 
              text: chunkText, 
              model: modelName, 
              isComplete: false 
            };
          }
        }
        
        console.log(`✅ Streaming success with ${modelName}`);
        yield { 
          text: '', 
          model: modelName, 
          isComplete: true 
        };
        return;
        
      } catch (error: any) {
        const isRetryableError = 
          error.message?.includes('503') || 
          error.message?.includes('overloaded') ||
          error.message?.includes('rate limit') ||
          error.message?.includes('quota exceeded') ||
          error.message?.includes('temporarily unavailable');
        
        const isLastAttempt = attempt === retriesForThisModel;
        const isLastModel = modelName === modelsToTry[modelsToTry.length - 1];
        
        console.warn(`❌ ${modelName} streaming attempt ${attempt + 1} failed:`, error.message);
        
        // If it's not a retryable error, try next model immediately
        if (!isRetryableError) {
          console.log(`🔄 Switching to next model due to non-retryable error`);
          break;
        }
        
        // If this is the last attempt for the last model, throw the error
        if (isLastAttempt && isLastModel) {
          throw new Error(`All models failed. Last error from ${modelName}: ${error.message}`);
        }
        
        // If this is the last attempt for this model, try next model
        if (isLastAttempt) {
          console.log(`🔄 All attempts for ${modelName} failed, trying next model`);
          break;
        }
        
        // Exponential backoff with jitter for retry
        const delay = Math.min(
          baseDelay * Math.pow(2, attempt) + Math.random() * 1000,
          maxDelay
        );
        
        console.log(`⏳ Retrying ${modelName} streaming in ${Math.round(delay)}ms...`);
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
  }
  
  throw new Error('All streaming models and retries exhausted');
}

/**
 * Build content object for Gemini API
 */
function buildContentForGemini(prompt: string, images?: string[], documents?: any[]): any {
  const parts: any[] = [{ text: prompt }];
  
  // Add images if provided
  if (images && images.length > 0) {
    images.forEach(image => {
      // Handle both base64 strings and file data
      const base64Data = image.includes(',') ? image.split(',')[1] : image;
      parts.push({
        inlineData: {
          mimeType: "image/jpeg",
          data: base64Data
        }
      });
    });
  }
  
  // Add document context if provided
  if (documents && documents.length > 0) {
    const docContext = documents.map(doc => 
      `Document: ${doc.name}\nContent: ${doc.content || doc.text || 'No content available'}`
    ).join('\n\n');
    parts.unshift({ text: `Context from uploaded documents:\n${docContext}\n\nUser query:` });
  }
  
  return { contents: [{ parts }] };
}

export default genAI;