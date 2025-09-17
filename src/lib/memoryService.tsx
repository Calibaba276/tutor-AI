import supabase from './supaClient';
import { withAuthRetry } from '@/utils/authUtils';

export interface RawMessage {
  id?: string;
  conversation_id: string;
  user_id: string;
  role: 'user' | 'assistant';
  message: string;
  message_order: number;
  reference_count?: number;
  last_referenced_at?: string;
  created_at?: string;
}

export interface ConversationSummary {
  id: string;
  conversation_id: string;
  user_id: string;
  summary_text: string;
  embedding?: number[];
  message_count: number;
  batch_number: number;
  is_priority?: boolean;
  reference_count?: number;
  created_at: string;
}

export interface MemoryContext {
  summary: string;
  batch_number: number;
  relevance_score?: number;
}

export interface ComprehensiveMemoryContext {
  rawMessages: RawMessage[];
  conversationSummaries: MemoryContext[];
}

export class MemoryService {
  
  /**
   * Store an AI assistant response as a conversation summary when it meets criteria
   * Criteria: 1) Long/detailed response (>300 chars), 2) User explicitly requested to remember
   */
  static async storeAIResponse(
    conversationId: string,
    aiResponse: string,
    isUserRequested: boolean = false,
    isLongResponse: boolean = false
  ): Promise<{ success: boolean; summaryId?: string; error?: string }> {
    return withAuthRetry(async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user?.id) {
        throw new Error('User not authenticated');
      }

      try {
        // Get current batch number for this conversation
        const { data: existingSummaries, error: countError } = await supabase
          .from('conversation_summaries')
          .select('batch_number')
          .eq('conversation_id', conversationId)
          .eq('user_id', session.user.id)
          .order('batch_number', { ascending: false })
          .limit(1);

        if (countError) {
          throw new Error(`Failed to get batch number: ${countError.message}`);
        }

        const nextBatchNumber = existingSummaries?.length > 0 
          ? existingSummaries[0].batch_number + 1 
          : 1;

        // Determine if this should be marked as priority
        const isPriority = isUserRequested || (isLongResponse && aiResponse.length > 1000);

        // Insert the AI response as a conversation summary
        const { data: insertedSummary, error: insertError } = await supabase
          .from('conversation_summaries')
          .insert({
            conversation_id: conversationId,
            user_id: session.user.id,
            summary_text: aiResponse,
            message_count: 1, // Single AI response
            batch_number: nextBatchNumber,
            is_priority: isPriority,
            reference_count: 0
          })
          .select('id')
          .single();

        if (insertError) {
          throw new Error(`Failed to store AI response: ${insertError.message}`);
        }

        console.log(`🧠 AI response saved to memory (${isPriority ? 'priority' : 'normal'}):`, {
          conversationId,
          batchNumber: nextBatchNumber,
          length: aiResponse.length,
          isUserRequested,
          isLongResponse,
          isPriority,
          summaryId: insertedSummary.id
        });

        return {
          success: true,
          summaryId: insertedSummary.id
        };

      } catch (error) {
        console.error('Error storing AI response:', error);
        return {
          success: false,
          error: error instanceof Error ? error.message : 'Unknown error'
        };
      }
    });
  }

  /**
   * Check if an AI response should be saved to memory based on criteria
   */
  static shouldSaveAIResponse(aiResponse: string, userMessage: string): {
    shouldSave: boolean;
    isLongResponse: boolean;
    isUserRequested: boolean;
    reason: string;
  } {
    // Check if user explicitly requested to remember
    const rememberKeywords = [
      'remember this',
      'save this',
      'keep this in memory',
      'don\'t forget',
      'store this',
      'memorize this',
      'recall this later',
      'remember that',
      'save that',
      'keep that'
    ];
    
    const userMessageLower = userMessage.toLowerCase();
    const isUserRequested = rememberKeywords.some(keyword => 
      userMessageLower.includes(keyword)
    );

    // Check if response is long/detailed
    const isLongResponse = aiResponse.length > 300;
    
    // Additional criteria for "detailed" responses
    const hasMultipleParagraphs = aiResponse.split('\n\n').length > 2;
    const hasListsOrStructure = /[•\-\*]\s|1\.|2\.|3\.|##|###|\|\s/.test(aiResponse);
    const isDetailed = hasMultipleParagraphs || hasListsOrStructure;
    
    const shouldSave = isUserRequested || (isLongResponse && isDetailed);
    
    let reason = '';
    if (isUserRequested) {
      reason = 'User explicitly requested to remember';
    } else if (isLongResponse && isDetailed) {
      reason = `Long detailed response (${aiResponse.length} chars)`;
    } else if (isLongResponse) {
      reason = `Long response but not detailed enough (${aiResponse.length} chars)`;
    } else {
      reason = `Short response (${aiResponse.length} chars)`;
    }

    return {
      shouldSave,
      isLongResponse,
      isUserRequested,
      reason
    };
  }

  /**
   * Store a raw USER message in the database (saves all messages, auto-cleanup at 50)
   */
  static async storeRawMessage(
    conversationId: string,
    role: 'user', // Only allow user messages
    message: string
  ): Promise<{ shouldSummarize: boolean; messageCount: number }> {
    return withAuthRetry(async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user?.id) {
        throw new Error('User not authenticated');
      }

      // Get current message count for this conversation
      const { data: existingMessages, error: countError } = await supabase
        .from('raw_messages')
        .select('id, message_order')
        .eq('conversation_id', conversationId)
        .eq('user_id', session.user.id)
        .order('message_order', { ascending: false });

      if (countError) {
        throw new Error(`Failed to count messages: ${countError.message}`);
      }

      const currentCount = existingMessages?.length || 0;
      const nextMessageOrder = currentCount > 0 ? existingMessages[0].message_order + 1 : 1;

      // Insert the new message
      const { error: insertError } = await supabase
        .from('raw_messages')
        .insert({
          conversation_id: conversationId,
          user_id: session.user.id,
          role,
          message,
          message_order: nextMessageOrder,
          reference_count: 0
        });

      if (insertError) {
        throw new Error(`Failed to store message: ${insertError.message}`);
      }

      const newCount = currentCount + 1;

      // Check if we need to trigger summarization at every 10 messages
      const shouldSummarize = newCount % 10 === 0;

      return {
        shouldSummarize,
        messageCount: newCount
      };
    });
  }

  /**
   * Track when a message is referenced by incrementing its reference count
   */
  static async trackMessageReference(messageId: string): Promise<void> {
    return withAuthRetry(async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user?.id) {
        throw new Error('User not authenticated');
      }

      // Use PostgreSQL's built-in increment with a direct RPC call
      const { error } = await supabase.rpc('increment_reference_count', {
        message_id: messageId,
        user_id: session.user.id
      });

      if (error) {
        // If RPC doesn't exist, fall back to manual update
        console.warn('RPC not available, using fallback update:', error);
        
        const { error: updateError } = await supabase
          .from('raw_messages')
          .update({
            reference_count: 1, // Simple increment for now
            last_referenced_at: new Date().toISOString()
          })
          .eq('id', messageId)
          .eq('user_id', session.user.id);

        if (updateError) {
          console.error('Error tracking message reference:', updateError);
        }
      }
    });
  }

  /**
   * Find messages semantically similar to current query for reference tracking
   */
  static async findSimilarMessages(
    conversationId: string,
    query: string,
    limit: number = 5
  ): Promise<RawMessage[]> {
    return withAuthRetry(async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user?.id) {
        throw new Error('User not authenticated');
      }

      // Use search-chunks edge function to find similar messages
      const { data, error } = await supabase.functions.invoke('search-chunks', {
        body: { 
          query,
          conversation_id: conversationId,
          table: 'raw_messages',
          limit
        },
        headers: {
          Authorization: `Bearer ${session.access_token}`
        }
      });

      if (error || !data?.results) {
        // Fallback to recent messages if search fails
        const { data: recentMessages } = await supabase
          .from('raw_messages')
          .select('*')
          .eq('conversation_id', conversationId)
          .eq('user_id', session.user.id)
          .order('created_at', { ascending: false })
          .limit(limit);

        return recentMessages || [];
      }

      return data.results || [];
    });
  }

  /**
   * Get ALL raw messages for comprehensive context (new comprehensive approach)
   */
  static async getAllRawMessages(conversationId: string): Promise<RawMessage[]> {
    return withAuthRetry(async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user?.id) {
        throw new Error('User not authenticated');
      }

      const { data: allMessages, error } = await supabase
        .from('raw_messages')
        .select('*')
        .eq('conversation_id', conversationId)
        .eq('user_id', session.user.id)
        .order('message_order', { ascending: true }); // Chronological order

      if (error) {
        console.error('Error fetching all raw messages:', error);
        return [];
      }

      return allMessages || [];
    });
  }

  /**
   * Trigger smart summarization that prioritizes frequently referenced messages
   */
  static async triggerSmartSummarization(conversationId: string): Promise<{
    success: boolean;
    summary?: string;
    batchNumber?: number;
    error?: string;
  }> {
    return withAuthRetry(async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.access_token) {
        throw new Error('No access token available');
      }

      // Use the existing summarize-messages edge function (now with smart logic)
      const { data, error } = await supabase.functions.invoke('summarize-messages', {
        body: { conversation_id: conversationId },
        headers: {
          Authorization: `Bearer ${session.access_token}`
        }
      });

      if (error) {
        return {
          success: false,
          error: error.message
        };
      }

      return {
        success: true,
        summary: data.summary,
        batchNumber: data.batch_number
      };
    });
  }

  /**
   * Trigger summarization via Edge Function (legacy support)
   */
  static async triggerSummarization(conversationId: string): Promise<{
    success: boolean;
    summary?: string;
    batchNumber?: number;
    error?: string;
  }> {
    return withAuthRetry(async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.access_token) {
        throw new Error('No access token available');
      }

      const { data, error } = await supabase.functions.invoke('summarize-messages', {
        body: { conversation_id: conversationId },
        headers: {
          Authorization: `Bearer ${session.access_token}`
        }
      });

      if (error) {
        return {
          success: false,
          error: error.message
        };
      }

      return {
        success: true,
        summary: data.summary,
        batchNumber: data.batch_number
      };
    });
  }

  /**
   * Search for relevant conversation summaries using semantic similarity
   * Always includes priority summaries and recent context
   */
  static async searchRelevantMemories(
    conversationId: string,
    query: string,
    limit: number = 5
  ): Promise<MemoryContext[]> {
    return withAuthRetry(async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user?.id) {
        throw new Error('User not authenticated');
      }

      // First get all priority summaries (always include these)
      const { data: prioritySummaries } = await supabase
        .from('conversation_summaries')
        .select('summary_text, batch_number, reference_count')
        .eq('conversation_id', conversationId)
        .eq('user_id', session.user.id)
        .eq('is_priority', true)
        .order('reference_count', { ascending: false });

      let allResults: MemoryContext[] = [];

      // Add priority summaries first
      if (prioritySummaries) {
        allResults = prioritySummaries.map(summary => ({
          summary: summary.summary_text,
          batch_number: summary.batch_number,
          relevance_score: 1.0 // Max relevance for priority summaries
        }));
      }

      // If we still need more results, search semantically
      const remaining = limit - allResults.length;
      if (remaining > 0) {
        try {
          // Call search-chunks edge function to perform semantic search
          const { data, error } = await supabase.functions.invoke('search-chunks', {
            body: { 
              query,
              conversation_id: conversationId,
              table: 'conversation_summaries',
              limit: remaining
            },
            headers: {
              Authorization: `Bearer ${session.access_token}`
            }
          });

          if (!error && data?.results) {
            const semanticResults = data.results
              .filter((result: any) => !prioritySummaries?.some(p => p.summary_text === result.summary_text))
              .map((result: any) => ({
                summary: result.summary_text || result.content,
                batch_number: result.batch_number || 0,
                relevance_score: result.similarity || 0
              }));

            allResults = [...allResults, ...semanticResults];
          }
        } catch (error) {
          console.error('Semantic search failed, using fallback:', error);
        }
      }

      // If still not enough results, get recent non-priority summaries
      if (allResults.length < limit) {
        const { data: recentSummaries } = await supabase
          .from('conversation_summaries')
          .select('summary_text, batch_number, reference_count')
          .eq('conversation_id', conversationId)
          .eq('user_id', session.user.id)
          .eq('is_priority', false)
          .order('batch_number', { ascending: false })
          .limit(limit - allResults.length);

        if (recentSummaries) {
          const recentResults = recentSummaries
            .filter(summary => !allResults.some(r => r.summary === summary.summary_text))
            .map(summary => ({
              summary: summary.summary_text,
              batch_number: summary.batch_number,
              relevance_score: 0.5 // Lower relevance for recent non-priority
            }));

          allResults = [...allResults, ...recentResults];
        }
      }

      return allResults.slice(0, limit);
    });
  }

  /**
   * Get recent conversation summaries (fallback if semantic search fails)
   */
  static async getRecentMemories(
    conversationId: string,
    limit: number = 5
  ): Promise<MemoryContext[]> {
    return withAuthRetry(async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user?.id) {
        throw new Error('User not authenticated');
      }

      const { data: summaries, error } = await supabase
        .from('conversation_summaries')
        .select('summary_text, batch_number, created_at')
        .eq('conversation_id', conversationId)
        .eq('user_id', session.user.id)
        .order('batch_number', { ascending: false })
        .limit(limit);

      if (error) {
        throw new Error(`Failed to fetch recent memories: ${error.message}`);
      }

      return summaries?.map(summary => ({
        summary: summary.summary_text,
        batch_number: summary.batch_number,
        relevance_score: 1.0 // Default score for recent memories
      })) || [];
    });
  }

  /**
   * Get all conversation summaries for a conversation
   */
  static async getConversationSummaries(conversationId: string): Promise<ConversationSummary[]> {
    return withAuthRetry(async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user?.id) {
        throw new Error('User not authenticated');
      }

      const { data: summaries, error } = await supabase
        .from('conversation_summaries')
        .select('*')
        .eq('conversation_id', conversationId)
        .eq('user_id', session.user.id)
        .order('batch_number', { ascending: true });

      if (error) {
        throw new Error(`Failed to fetch conversation summaries: ${error.message}`);
      }

      return summaries || [];
    });
  }

  /**
   * Get current raw messages for a conversation
   */
  static async getCurrentRawMessages(conversationId: string): Promise<RawMessage[]> {
    return withAuthRetry(async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user?.id) {
        throw new Error('User not authenticated');
      }

      const { data: messages, error } = await supabase
        .from('raw_messages')
        .select('*')
        .eq('conversation_id', conversationId)
        .eq('user_id', session.user.id)
        .order('message_order', { ascending: true });

      if (error) {
        throw new Error(`Failed to fetch raw messages: ${error.message}`);
      }

      return messages || [];
    });
  }

  /**
   * Get comprehensive memory context (ALL raw messages + conversation summaries)
   * This implements the new memory strategy: use everything for maximum context
   */
  static async getComprehensiveMemoryContext(conversationId: string): Promise<ComprehensiveMemoryContext> {
    return withAuthRetry(async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user?.id) {
        throw new Error('User not authenticated');
      }

      // Get ALL raw messages
      const rawMessages = await this.getAllRawMessages(conversationId);

      // Get ALL conversation summaries
      const { data: summaries, error } = await supabase
        .from('conversation_summaries')
        .select('summary_text, batch_number, created_at, is_priority, reference_count')
        .eq('conversation_id', conversationId)
        .eq('user_id', session.user.id)
        .order('batch_number', { ascending: true });

      if (error) {
        console.error('Error fetching conversation summaries:', error);
      }

      const conversationSummaries: MemoryContext[] = summaries?.map(summary => ({
        summary: summary.summary_text,
        batch_number: summary.batch_number,
        relevance_score: summary.is_priority ? 1.0 : 0.8 // Priority summaries get higher score
      })) || [];

      return {
        rawMessages,
        conversationSummaries
      };
    });
  }

  /**
   * Check if a conversation exists and get basic info
   */
  static async getConversationInfo(conversationId: string): Promise<{
    rawMessageCount: number;
    summaryCount: number;
    lastActivity?: string;
  }> {
    return withAuthRetry(async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user?.id) {
        throw new Error('User not authenticated');
      }

      // Get raw message count
      const { data: rawMessages } = await supabase
        .from('raw_messages')
        .select('id, created_at')
        .eq('conversation_id', conversationId)
        .eq('user_id', session.user.id);

      // Get summary count
      const { data: summaries } = await supabase
        .from('conversation_summaries')
        .select('id, created_at')
        .eq('conversation_id', conversationId)
        .eq('user_id', session.user.id);

      // Find most recent activity
      const allTimestamps = [
        ...(rawMessages?.map(m => m.created_at) || []),
        ...(summaries?.map(s => s.created_at) || [])
      ].filter(Boolean);

      const lastActivity = allTimestamps.length > 0 
        ? allTimestamps.sort().reverse()[0]
        : undefined;

      return {
        rawMessageCount: rawMessages?.length || 0,
        summaryCount: summaries?.length || 0,
        lastActivity
      };
    });
  }
}

export default MemoryService;