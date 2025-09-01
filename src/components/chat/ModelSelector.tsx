import React from 'react';
import { Button } from '@/components/ui/button';
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { ChevronDown, Sparkles, Image, MessageSquare, Palette } from 'lucide-react';
import { GEMINI_MODELS, getModelDisplayName } from '@/lib/geminiCall';

interface ModelSelectorProps {
  currentModel: keyof typeof GEMINI_MODELS;
  onModelChange: (model: keyof typeof GEMINI_MODELS) => void;
}

const ModelSelector: React.FC<ModelSelectorProps> = ({ currentModel, onModelChange }) => {
  const modelOptions = [
    {
      key: 'TEXT' as const,
      label: 'Text Model',
      description: 'Gemini 2.0 - Best for conversations and text analysis',
      icon: MessageSquare,
    },
    {
      key: 'MULTIMODAL' as const,
      label: 'Multimodal Model',
      description: 'Gemini 2.0 - Best for text + image understanding',
      icon: Image,
    },
    {
      key: 'IMAGE_ANALYSIS' as const,
      label: 'Image Analysis',
      description: 'Gemini 2.0 - Best for image-heavy tasks',
      icon: Image,
    },
    {
      key: 'CREATIVE' as const,
      label: 'Creative Model',
      description: 'Gemini 2.0 - Best for creative writing and brainstorming',
      icon: Palette,
    },
  ];

  const currentModelInfo = modelOptions.find(option => option.key === currentModel);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="sm" className="text-gray-600 hover:bg-gray-50 px-2">
          <Sparkles className="w-4 h-4 mr-2" />
          <span className="text-sm">{getModelDisplayName(currentModel)}</span>
          <ChevronDown className="w-4 h-4 ml-1" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64">
        {modelOptions.map((option) => {
          const Icon = option.icon;
          return (
            <DropdownMenuItem
              key={option.key}
              onClick={() => onModelChange(option.key)}
              className="flex items-start space-x-3 p-3 cursor-pointer"
            >
              <Icon className="w-5 h-5 text-gray-500 mt-0.5" />
              <div className="flex-1">
                <div className="font-medium text-gray-900">{option.label}</div>
                <div className="text-sm text-gray-500">{option.description}</div>
              </div>
              {currentModel === option.key && (
                <div className="w-2 h-2 bg-blue-500 rounded-full" />
              )}
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default ModelSelector;
