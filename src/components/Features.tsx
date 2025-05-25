
import React from 'react';
import { FileText, Youtube, Upload, Clock } from 'lucide-react';

const Features = () => {
  const features = [
    {
      icon: FileText,
      title: "PDF & Text Understanding",
      description: "Upload documents and get instant summaries and explanations."
    },
    {
      icon: Youtube,
      title: "YouTube Summarizer",
      description: "Get key points from educational videos without watching the entire content."
    },
    {
      icon: Upload,
      title: "File Upload",
      description: "Supports multiple file formats for comprehensive learning."
    },
    {
      icon: Clock,
      title: "Available Anytime",
      description: "Access your AI tutor 24/7 whenever you need help."
    }
  ];

  return (
    <div className="py-16 px-4 bg-white">
      <div className="max-w-6xl mx-auto">
        <h2 className="text-4xl font-bold text-center text-gray-900 mb-4">Features</h2>
        <p className="text-center text-gray-600 mb-12">
          Everything you need for smarter studying.
        </p>
        
        <div className="grid md:grid-cols-2 gap-8">
          {features.map((feature, index) => (
            <div key={index} className="flex items-start p-6 bg-gray-50 rounded-xl hover:bg-gray-100 transition-all duration-300">
              <div className="bg-blue-100 p-3 rounded-lg mr-4 flex-shrink-0">
                <feature.icon className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">{feature.title}</h3>
                <p className="text-gray-600">{feature.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Features;
