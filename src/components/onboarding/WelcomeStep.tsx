
import React from 'react';
import { Sparkles, Video, FileText, MessageSquare } from 'lucide-react';

const WelcomeStep = () => {
  return (
    <div className="max-w-lg mx-auto text-center space-y-8">
      <div className="space-y-6">
        <div className="w-16 h-16 bg-primary rounded-2xl flex items-center justify-center mx-auto">
          <Sparkles className="w-8 h-8 text-primary-foreground" />
        </div>
        
        <div className="space-y-4">
          <h1 className="text-4xl font-bold text-foreground">
            Welcome to tutor.<span className="text-primary">AI</span>
          </h1>
          <p className="text-xl text-muted-foreground">
            Your intelligent study companion
          </p>
          <p className="text-muted-foreground">
            Let's personalize your learning experience in just a few steps
          </p>
        </div>
      </div>

      <div className="flex justify-center items-center gap-8 pt-8">
        <div className="flex items-center gap-2 text-muted-foreground">
          <div className="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center">
            <Video className="w-4 h-4 text-red-600" />
          </div>
          <span className="text-sm font-medium">Videos</span>
        </div>
        <div className="flex items-center gap-2 text-muted-foreground">
          <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
            <FileText className="w-4 h-4 text-blue-600" />
          </div>
          <span className="text-sm font-medium">Documents</span>
        </div>
        <div className="flex items-center gap-2 text-muted-foreground">
          <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
            <MessageSquare className="w-4 h-4 text-green-600" />
          </div>
          <span className="text-sm font-medium">Chat</span>
        </div>
      </div>
    </div>
  );
};

export default WelcomeStep;
