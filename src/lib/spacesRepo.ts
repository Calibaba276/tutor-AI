import supabase from '@/lib/supaClient';
import { withAuthRetry } from '@/utils/authUtils';
import { ChatMessage } from '@/lib/aiService';

export type ConversationSpace = {
  id: string;
  user_id: string;
  title: string;
  summary: string;
  initial_prompt: string;
  chat_history: ChatMessage[];
  created_at: string;
  updated_at: string;
  last_accessed?: string;
};

export type CreateSpacePayload = {
  title: string;
  summary: string;
  initialPrompt: string;
  chatHistory?: ChatMessage[];
};

export type UpdateSpacePayload = {
  title?: string;
  summary?: string;
  chatHistory?: ChatMessage[];
  lastAccessed?: boolean;
};

/**
 * Create a new conversation space
 */
export const createSpace = async (data: CreateSpacePayload): Promise<ConversationSpace> => {
  return withAuthRetry(async () => {
    const { data: userResult, error: userError } = await supabase.auth.getUser();
    if (userError || !userResult?.user) {
      console.error('createSpace: auth error', userError);
      throw new Error('Not authenticated');
    }

    const userId = userResult.user.id;

    const spaceData = {
      user_id: userId,
      title: data.title,
      summary: data.summary,
      initial_prompt: data.initialPrompt,
      chat_history: data.chatHistory || [],
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    const { data: space, error } = await supabase
      .from('conversation_spaces')
      .insert(spaceData)
      .select()
      .single();

    if (error) {
      console.error('createSpace: insert error', error);
      throw new Error(error.message);
    }

    return space;
  });
};

/**
 * Get all spaces for the current user
 */
export const getUserSpaces = async (): Promise<ConversationSpace[]> => {
  return withAuthRetry(async () => {
    const { data: userResult, error: userError } = await supabase.auth.getUser();
    if (userError || !userResult?.user) {
      console.error('getUserSpaces: auth error', userError);
      throw new Error('Not authenticated');
    }

    const userId = userResult.user.id;

    const { data: spaces, error } = await supabase
      .from('conversation_spaces')
      .select('*')
      .eq('user_id', userId)
      .order('updated_at', { ascending: false });

    if (error) {
      console.error('getUserSpaces: select error', error);
      throw new Error(error.message);
    }

    // Convert timestamps in chat_history from strings back to Date objects
    const spacesWithFixedTimestamps = (spaces || []).map(space => ({
      ...space,
      chat_history: (space.chat_history || []).map((message: any) => ({
        ...message,
        timestamp: new Date(message.timestamp)
      }))
    }));

    return spacesWithFixedTimestamps;
  });
};

/**
 * Get a specific space by ID
 */
// Removed getSpaceById (unused)
const getSpaceById = async (spaceId: string): Promise<ConversationSpace | null> => {
  return withAuthRetry(async () => {
    const { data: userResult, error: userError } = await supabase.auth.getUser();
    if (userError || !userResult?.user) {
      console.error('getSpaceById: auth error', userError);
      throw new Error('Not authenticated');
    }

    const userId = userResult.user.id;

    const { data: space, error } = await supabase
      .from('conversation_spaces')
      .select('*')
      .eq('id', spaceId)
      .eq('user_id', userId)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return null; // No rows found
      }
      console.error('getSpaceById: select error', error);
      throw new Error(error.message);
    }

    // Convert timestamps in chat_history from strings back to Date objects
    const spaceWithFixedTimestamps = {
      ...space,
      chat_history: (space.chat_history || []).map((message: any) => ({
        ...message,
        timestamp: new Date(message.timestamp)
      }))
    };

    return spaceWithFixedTimestamps;
  });
};

/**
 * Update a space (chat history, title, summary, etc.)
 */
export const updateSpace = async (
  spaceId: string, 
  updates: UpdateSpacePayload
): Promise<ConversationSpace> => {
  return withAuthRetry(async () => {
    const { data: userResult, error: userError } = await supabase.auth.getUser();
    if (userError || !userResult?.user) {
      console.error('updateSpace: auth error', userError);
      throw new Error('Not authenticated');
    }

    const userId = userResult.user.id;

    const updateData: any = {
      updated_at: new Date().toISOString(),
    };

    if (updates.title !== undefined) updateData.title = updates.title;
    if (updates.summary !== undefined) updateData.summary = updates.summary;
    if (updates.chatHistory !== undefined) updateData.chat_history = updates.chatHistory;
    if (updates.lastAccessed) updateData.last_accessed = new Date().toISOString();

    const { data: space, error } = await supabase
      .from('conversation_spaces')
      .update(updateData)
      .eq('id', spaceId)
      .eq('user_id', userId)
      .select()
      .single();

    if (error) {
      console.error('updateSpace: update error', error);
      throw new Error(error.message);
    }

    return space;
  });
};

/**
 * Delete a space
 */
export const deleteSpace = async (spaceId: string): Promise<void> => {
  return withAuthRetry(async () => {
    const { data: userResult, error: userError } = await supabase.auth.getUser();
    if (userError || !userResult?.user) {
      console.error('deleteSpace: auth error', userError);
      throw new Error('Not authenticated');
    }

    const userId = userResult.user.id;

    const { error } = await supabase
      .from('conversation_spaces')
      .delete()
      .eq('id', spaceId)
      .eq('user_id', userId);

    if (error) {
      console.error('deleteSpace: delete error', error);
      throw new Error(error.message);
    }
  });
};

/**
 * Generate a concise summary from user prompt for space title
 */
const generateSpaceSummary = (prompt: string): string => {
  // Simple summarization logic - can be enhanced with AI later
  const cleanPrompt = prompt.trim();
  
  // If prompt is short enough, use it as is
  if (cleanPrompt.length <= 40) {
    return cleanPrompt;
  }
  
  // Extract key concepts
  const words = cleanPrompt.split(' ');
  if (words.length <= 6) {
    return cleanPrompt;
  }
  
  // Take first meaningful words and add ellipsis
  const summary = words.slice(0, 6).join(' ');
  return summary + '...';
};

/**
 * Generate an AI-powered title from user prompt 
 */
export const generateAITitle = async (prompt: string): Promise<string> => {
  try {
    // Import AIService dynamically to avoid circular dependencies
    const { AIService } = await import('@/lib/aiService');
    
    const titlePrompt = `Create a concise title for this learning topic or question. The title must be EXACTLY 5 words, no more, no less. Do not include filler words like 'help me', 'please', 'can you', etc. Only use the main subject or concept. Examples: "Quadratic Equations Solution Methods", "Python Functions and Usage", "World War History Key Events", "Cell Biology Main Processes", "Calculus Derivatives Explained Clearly".\n\nPrompt: "${prompt}"\n\nTitle (EXACTLY 5 words):`;

    const response = await AIService.processMessage(titlePrompt, [], [], 'TEXT', false);
    let aiTitle = response.text.trim().replace(/^Title:\s*/, '').replace(/"/g, '');
    // Remove extra punctuation and trim
    aiTitle = aiTitle.replace(/[.,;:!?]+$/, '').trim();
    // Enforce exactly 5 words
    const words = aiTitle.split(' ').filter(word => word.length > 0);
    if (words.length !== 5) {
      console.log('⚠️ AI title not exactly 5 words (got', words.length, '), using fallback');
      // Fallback: take first 5 words from prompt
      return prompt.split(' ').filter(word => word.length > 0).slice(0, 5).join(' ');
    }
    console.log('✅ Using AI title:', aiTitle);
    return aiTitle;
  } catch (error) {
    console.error('❌ Error generating AI title:', error);
    // Fallback to simple summary
    return generateSpaceSummary(prompt);
  }
};

/**
 * Generate an AI-powered five-word title from BOTH user prompt AND AI response
 * Ensures conversation_spaces.title reflects the initial exchange.
 */
export const generateAITitleFromConversation = async (
  userPrompt: string,
  aiResponse: string
): Promise<string> => {
  // Lightweight stopword list for fallback
  const STOPWORDS = new Set([
    'the','a','an','and','or','but','of','to','in','on','for','with','by','from','at','as','is','are','be','was','were','that','this','these','those','it','its','into','about','how','what','why','when','where','who','whom','which','can','could','should','would','please','help','me','you','your','my','our','their','i','we','they','he','she','them','us','do','does','did','will','shall'
  ]);

  const makeFallback = (): string => {
    const combined = `${userPrompt} ${aiResponse}`.replace(/\s+/g, ' ').trim();
    const tokens = combined
      .split(/[^A-Za-z0-9]+/)
      .filter(Boolean)
      .map(t => t.toLowerCase());
    const seen = new Set<string>();
    const keywords: string[] = [];
    for (const t of tokens) {
      if (STOPWORDS.has(t)) continue;
      if (t.length <= 2) continue;
      if (!seen.has(t)) {
        seen.add(t);
        keywords.push(t);
      }
      if (keywords.length >= 5) break;
    }
    // If not enough keywords, backfill from prompt words
    if (keywords.length < 5) {
      const promptWords = userPrompt
        .split(/[^A-Za-z0-9]+/)
        .filter(Boolean)
        .map(t => t.toLowerCase())
        .filter(t => !STOPWORDS.has(t) && t.length > 2);
      for (const w of promptWords) {
        if (keywords.length >= 5) break;
        if (!seen.has(w)) {
          seen.add(w);
          keywords.push(w);
        }
      }
    }
    // Final backfill with any remaining prompt tokens to reach 5
    if (keywords.length < 5) {
      const allPromptTokens = userPrompt.split(/\s+/).filter(Boolean);
      for (const w of allPromptTokens) {
        if (keywords.length >= 5) break;
        const cleaned = w.replace(/[^A-Za-z0-9]/g, '');
        if (!cleaned) continue;
        const low = cleaned.toLowerCase();
        if (!seen.has(low)) {
          seen.add(low);
          keywords.push(low);
        }
      }
    }
    const title = keywords.slice(0, 5).map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
    return title || generateSpaceSummary(userPrompt).split(' ').slice(0, 5).join(' ');
  };

  try {
    const { AIService } = await import('@/lib/aiService');
    const titlePrompt = `Create a concise, descriptive TITLE that captures the main topic of this initial exchange.\n\nRules:\n- Output EXACTLY 5 WORDS (no more, no less)\n- No quotes or punctuation\n- Use neutral, descriptive terms\n- Avoid filler words (help, please, can you, etc.)\n\nUser Question: "${userPrompt}"\nAI Initial Answer: "${aiResponse.substring(0, 500)}"\n\nTITLE (exactly 5 words, no punctuation):`;

    const response = await AIService.processMessage(titlePrompt, [], [], 'TEXT', false);
    let aiTitle = response.text.trim();
    aiTitle = aiTitle.replace(/^title\s*:\s*/i, '').replace(/"/g, '').replace(/[.,;:!?]+$/g, '').trim();
    // Normalize spaces
    aiTitle = aiTitle.replace(/\s+/g, ' ');
    const words = aiTitle.split(' ').filter(Boolean);
    if (words.length !== 5) {
      console.log('⚠️ AI title (conversation) not 5 words (got', words.length, '), using fallback');
      return makeFallback();
    }
    // Title case each word
    const normalized = words.map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
    console.log('✅ Using AI conversation title:', normalized);
    return normalized;
  } catch (error) {
    console.error('❌ Error generating AI conversation title:', error);
    return makeFallback();
  }
};

/**
 * Generate an AI-powered summary from user prompt AND AI response
 */
// Removed generateAISummaryFromConversation (unused external export)
const generateAISummaryFromConversation = async (
  userPrompt: string, 
  aiResponse: string
): Promise<string> => {
  try {
    console.log('🤖 Generating AI summary from conversation');
    console.log('👤 User prompt:', userPrompt);
    console.log('🤖 AI response preview:', aiResponse.substring(0, 200) + '...');
    
    // Import AIService dynamically to avoid circular dependencies
    const { AIService } = await import('@/lib/aiService');
    
    const summaryPrompt = `Create a brief, descriptive summary (1-2 sentences, max 150 characters) based on this learning conversation:

User Question: "${userPrompt}"
AI Response: "${aiResponse.substring(0, 500)}..."

Rules:
- Maximum 150 characters total
- 1-2 sentences only
- Describe what the student is learning about
- Focus on the main topic/concept being discussed
- Be concise and informative
- Don't repeat the exact question

Example: 
User: "Help me understand quadratic equations"
AI: "Quadratic equations are polynomial equations of degree 2..."
Summary: "Learning quadratic equations, their properties, and solution methods."

Summary:`;

    const response = await AIService.processMessage(summaryPrompt, [], [], 'TEXT', false);
    const aiSummary = response.text.trim().replace(/^Summary:\s*/, '').replace(/"/g, '');
    
    console.log('🤖 Raw AI response:', response.text);
    console.log('📄 Processed AI summary:', aiSummary);
    console.log('📏 Summary length:', aiSummary.length);
    
    // Check for meaningful content
    if (!aiSummary || aiSummary.length > 300 || aiSummary.length < 10) {
      console.log('⚠️ AI summary invalid (length:', aiSummary.length, '), using fallback');
      return generateSpaceSummary(userPrompt);
    }
    
    console.log('✅ Using AI conversation summary:', aiSummary);
    return aiSummary;
  } catch (error) {
    console.error('❌ Error generating AI conversation summary:', error);
    // Fallback to simple summary
    console.log('⚠️ Fallback to simple summary');
    return generateSpaceSummary(userPrompt);
  }
};