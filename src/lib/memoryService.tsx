import supabase from './supaClient';
import { withAuthRetry } from '@/utils/authUtils';

export interface RawMessage {
  id?: string;
  conversation_id: string;
  user_id: string;
  role: 'user' | 'assistant';
  message: string;
  message_order: number;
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
  created_at: string;
}

export interface MemoryContext {
  summary: string;
  batch_number: number;
  relevance_score?: number;
}

export class MemoryService {
  
  /**
   * Store a raw USER message in the database (only user messages, not assistant)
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
        .select('message_order')
        .eq('conversation_id', conversationId)
        .eq('user_id', session.user.id)
        .order('message_order', { ascending: false })
        .limit(1);

      if (countError) {
        throw new Error(`Failed to count messages: ${countError.message}`);
      }

      const nextMessageOrder = existingMessages && existingMessages.length > 0 
        ? existingMessages[0].message_order + 1
        : 1;

      // If we're at message 21, we need to overwrite message 1
      const messageOrder = nextMessageOrder > 20 ? ((nextMessageOrder - 1) % 20) + 1 : nextMessageOrder;

      // Use upsert to handle overwriting existing message orders
      const { error: insertError } = await supabase
        .from('raw_messages')
        .upsert({
          conversation_id: conversationId,
          user_id: session.user.id,
          role,
          message,
          message_order: messageOrder
        }, {
          onConflict: 'conversation_id,message_order'
        });

      if (insertError) {
        throw new Error(`Failed to store message: ${insertError.message}`);
      }

      // Get total count after insertion
      const { data: allMessages, error: totalCountError } = await supabase
        .from('raw_messages')
        .select('id')
        .eq('conversation_id', conversationId)
        .eq('user_id', session.user.id);

      if (totalCountError) {
        throw new Error(`Failed to get total count: ${totalCountError.message}`);
      }

      const totalCount = allMessages?.length || 0;
      
      // Should summarize every 10 messages
      const shouldSummarize = totalCount > 0 && totalCount % 10 === 0;

      return {
        shouldSummarize,
        messageCount: totalCount
      };
    });
  }

  /**
   * Trigger summarization via Edge Function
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

      // Call search-chunks edge function to perform semantic search
      const { data, error } = await supabase.functions.invoke('search-chunks', {
        body: { 
          query,
          conversation_id: conversationId,
          table: 'conversation_summaries',
          limit
        },
        headers: {
          Authorization: `Bearer ${session.access_token}`
        }
      });

      if (error) {
        console.error('Error searching memories:', error);
        return [];
      }

      // Transform results to MemoryContext format
      return data?.results?.map((result: any) => ({
        summary: result.summary_text || result.content,
        batch_number: result.batch_number || 0,
        relevance_score: result.similarity || 0
      })) || [];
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