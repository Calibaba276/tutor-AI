import React from 'react';
import { ThumbsUp, ThumbsDown } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface StartingMenuItem {
  id: number;
  title: string;
  icon: string;
  bgColor: string;
}

interface ConversationViewProps {
  onStartingMenuClick: (item: StartingMenuItem) => void;
}

const ConversationView: React.FC<ConversationViewProps> = ({ onStartingMenuClick }) => {
  const headlines = [
    "Revolutionize Customer Engagement with AI Chat Copywriter",
    "Unleash the Power of AI Chat Copywriters for Transformative Customer Experiences",
    "Chatbots on Steroids: Meet the AI Copywriter Transforming Conversations",
    "From Bland to Brilliant: AI Chat Copywriters Make Brands Conversational Rockstars",
    "Say Goodbye to Boring Chats: AI Copywriters Elevate Conversational Marketing"
  ];

  return (
    <div className="flex-1 flex">
      <div className="flex-1 max-w-4xl mx-auto p-6">
        <div className="space-y-6">
          <div className="space-y-4">
            <p className="text-foreground">
              Here's the results of <strong>5 attention-grabbing headlines</strong>:
            </p>
            
            <div className="space-y-3">
              {headlines.map((headline, index) => (
                <div key={index} className="flex items-start gap-3">
                  <span className="flex-shrink-0 w-6 h-6 rounded-full bg-muted flex items-center justify-center text-sm font-medium">
                    {index + 1}
                  </span>
                  <p className="text-foreground leading-relaxed">"{headline}"</p>
                </div>
              ))}
            </div>

            <div className="flex items-center gap-2 pt-4">
              <Button variant="ghost" size="sm" className="h-8 px-2">
                <ThumbsUp className="w-4 h-4" />
              </Button>
              <Button variant="ghost" size="sm" className="h-8 px-2">
                <ThumbsDown className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>
      
      {/* Projects Sidebar */}
      <div className="w-80 border-l border-border bg-background p-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-medium text-foreground">Projects (7)</h3>
          <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
            <span className="text-muted-foreground">⋯</span>
          </Button>
        </div>
        
        <div className="space-y-3">
          <div className="p-3 rounded-lg border border-border hover:bg-muted/50 cursor-pointer">
            <h4 className="font-medium text-sm mb-1">Generate 5 attention-grab...</h4>
            <p className="text-muted-foreground text-xs">"Revolutionize Customer Enga...</p>
          </div>
          
          <div className="p-3 rounded-lg border border-border hover:bg-muted/50 cursor-pointer">
            <h4 className="font-medium text-sm mb-1">Learning From 100 Years o...</h4>
            <p className="text-muted-foreground text-xs">For athletes, high altitude prod...</p>
          </div>
          
          <div className="p-3 rounded-lg border border-border hover:bg-muted/50 cursor-pointer">
            <h4 className="font-medium text-sm mb-1">Research afficionista</h4>
            <p className="text-muted-foreground text-xs">Maxwell's equations—the foun...</p>
          </div>
          
          <div className="p-3 rounded-lg border border-border hover:bg-muted/50 cursor-pointer">
            <h4 className="font-medium text-sm mb-1">What does a senior lead de...</h4>
            <p className="text-muted-foreground text-xs">Physiological respiration involv...</p>
          </div>
          
          <div className="p-3 rounded-lg border border-border hover:bg-muted/50 cursor-pointer">
            <h4 className="font-medium text-sm mb-1">Write a sweet note to your...</h4>
            <p className="text-muted-foreground text-xs">In the eighteenth century the G...</p>
          </div>
          
          <div className="p-3 rounded-lg border border-border hover:bg-muted/50 cursor-pointer">
            <h4 className="font-medium text-sm mb-1">Meet with cake bakers</h4>
            <p className="text-muted-foreground text-xs">Physical space is often conceiv...</p>
          </div>
          
          <div className="p-3 rounded-lg border border-border hover:bg-muted/50 cursor-pointer">
            <h4 className="font-medium text-sm mb-1">Meet with cake bakers</h4>
            <p className="text-muted-foreground text-xs">Physical space is often conceiv...</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConversationView;