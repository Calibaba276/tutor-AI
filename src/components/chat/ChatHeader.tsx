import React, { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { SidebarTrigger } from '@/components/ui/sidebar';
import supabase from '@/lib/supaClient';

interface ChatHeaderProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  currentMessage?: string;
  hasImages?: boolean;
}

const ChatHeader: React.FC<ChatHeaderProps> = ({ 
  activeTab, 
  onTabChange,
  currentMessage = '',
  hasImages = false
}) => {
  const [isProcessing, setIsProcessing] = useState<boolean>(false);

  useEffect(() => {
    let isMounted = true;
    let intervalId: number | undefined;

    const checkProcessingStatus = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
          if (isMounted) setIsProcessing(false);
          return;
        }

        const { data, error } = await supabase
          .from('documents')
          .select('id')
          .eq('user_id', user.id)
          .eq('processing_status', 'pending')
          .limit(1);

        if (error) {
          if (isMounted) setIsProcessing(false);
          return;
        }

        if (isMounted) setIsProcessing((data?.length ?? 0) > 0);
      } catch {
        if (isMounted) setIsProcessing(false);
      }
    };

    // Initial check and then poll every 5s
    checkProcessingStatus();
    intervalId = window.setInterval(checkProcessingStatus, 5000);

    return () => {
      isMounted = false;
      if (intervalId) window.clearInterval(intervalId);
    };
  }, []);

  return (
    <div className="border-b bg-white">
      <div className="flex items-center justify-between p-4">
        <div className="flex items-center space-x-4">
          <SidebarTrigger className="mr-2" />
          <div className="flex items-center space-x-3">
            <h1 className="text-lg font-semibold text-gray-900">YouLearn AI Tutor</h1>
            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
            <span className="text-sm text-gray-500">Ready to help</span>
          </div>
        </div>
        {isProcessing && (
          <div className="text-sm text-amber-700 bg-amber-50 border border-amber-200 px-3 py-1.5 rounded-md">
            Still processing your document; results may be incomplete.
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatHeader;