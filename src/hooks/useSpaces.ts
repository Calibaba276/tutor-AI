import { useState, useEffect, useCallback } from 'react';
import { ConversationSpace, getUserSpaces, createSpace, updateSpace, deleteSpace, generateAITitle, CreateSpacePayload, UpdateSpacePayload, generateAITitleFromConversation } from '@/lib/spacesRepo';
import { ChatMessage } from '@/lib/aiService';
import { toast } from 'sonner';

export const useSpaces = () => {
  const [spaces, setSpaces] = useState<ConversationSpace[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load all user spaces
  const loadSpaces = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const userSpaces = await getUserSpaces();
      setSpaces(userSpaces);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to load spaces';
      setError(errorMessage);
      console.error('Error loading spaces:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Create a new space from user prompt and AI response
  const createNewSpaceFromConversation = useCallback(async (
    initialPrompt: string,
    aiResponse: string,
    chatHistory?: ChatMessage[]
  ): Promise<ConversationSpace | null> => {
    try {
      console.log('🤖 Generating AI title from conversation');
      console.log('👤 User prompt:', initialPrompt);
      console.log('🤖 AI response preview:', aiResponse.substring(0, 100) + '...');
      
  // Generate AI title from BOTH prompt and first AI response (exactly 5 words)
  const title = await generateAITitleFromConversation(initialPrompt, aiResponse);

      console.log('📝 Generated title:', title);
      console.log(' Original prompt:', initialPrompt);

      const spaceData: CreateSpacePayload = {
        title,
        summary: initialPrompt, // Use original prompt as summary for database
        initialPrompt,
        chatHistory: chatHistory || []
      };

      console.log('💾 Saving space data:', spaceData);

      const newSpace = await createSpace(spaceData);
      setSpaces(prev => [newSpace, ...prev]);
      return newSpace;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to create space';
      setError(errorMessage);
      toast.error(errorMessage);
      console.error('Error creating space:', err);
      return null;
    }
  }, []);

  // Legacy function - keep for backwards compatibility
  const createNewSpace = useCallback(async (
    initialPrompt: string,
    chatHistory?: ChatMessage[]
  ): Promise<ConversationSpace | null> => {
    try {
      console.log('🤖 Generating AI title for:', initialPrompt);
      
      // Only generate AI title (max 5 words)
      const title = await generateAITitle(initialPrompt);

      console.log('📝 Generated title:', title);
      console.log('💭 Original prompt:', initialPrompt);

      const spaceData: CreateSpacePayload = {
        title, // Only the AI-generated title (EXACTLY 5 words)
        summary: '', // Leave summary blank
        initialPrompt,
        chatHistory: chatHistory || []
      };

      console.log('💾 Saving space data:', spaceData);

      const newSpace = await createSpace(spaceData);
      setSpaces(prev => [newSpace, ...prev]);
      return newSpace;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to create space';
      setError(errorMessage);
      toast.error(errorMessage);
      console.error('Error creating space:', err);
      return null;
    }
  }, []);

  // Update space chat history
  const updateSpaceChatHistory = useCallback(async (
    spaceId: string,
    chatHistory: ChatMessage[]
  ): Promise<void> => {
    try {
      const updates: UpdateSpacePayload = {
        chatHistory,
        lastAccessed: true
      };

      const updatedSpace = await updateSpace(spaceId, updates);
      setSpaces(prev => prev.map(space => 
        space.id === spaceId ? updatedSpace : space
      ));
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to update space';
      setError(errorMessage);
      console.error('Error updating space:', err);
    }
  }, []);

  // Update space title
  const updateSpaceTitle = useCallback(async (
    spaceId: string,
    newTitle: string
  ): Promise<void> => {
    try {
      const updates: UpdateSpacePayload = {
        title: newTitle
      };

      const updatedSpace = await updateSpace(spaceId, updates);
      setSpaces(prev => prev.map(space => 
        space.id === spaceId ? updatedSpace : space
      ));
      toast.success('Space renamed');
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to rename space';
      setError(errorMessage);
      toast.error(errorMessage);
      console.error('Error updating space title:', err);
    }
  }, []);

  // Mark space as accessed
  const markSpaceAccessed = useCallback(async (spaceId: string): Promise<void> => {
    try {
      const updates: UpdateSpacePayload = {
        lastAccessed: true
      };

      const updatedSpace = await updateSpace(spaceId, updates);
      setSpaces(prev => prev.map(space => 
        space.id === spaceId ? updatedSpace : space
      ));
    } catch (err) {
      console.error('Error marking space as accessed:', err);
      // Don't show error to user for this non-critical operation
    }
  }, []);

  // Delete a space
  const removeSpace = useCallback(async (spaceId: string): Promise<void> => {
    try {
      await deleteSpace(spaceId);
      setSpaces(prev => prev.filter(space => space.id !== spaceId));
      toast.success('Space deleted');
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to delete space';
      setError(errorMessage);
      toast.error(errorMessage);
      console.error('Error deleting space:', err);
    }
  }, []);

  // Load spaces on mount
  useEffect(() => {
    loadSpaces();
  }, [loadSpaces]);

  return {
    spaces,
    isLoading,
    error,
    loadSpaces,
    createNewSpace,
    createNewSpaceFromConversation,
    updateSpaceChatHistory,
    updateSpaceTitle,
    markSpaceAccessed,
    removeSpace
  };
};