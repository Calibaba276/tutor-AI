
import React from 'react';
import { FileText, Youtube, Upload, Clock } from 'lucide-react';

const Features = () => {
  const features = [
    {
      icon: FileText,
      title: "PDF & Text Understanding",
      description: "Upload any text document and get instant summaries and insights"
    },
    {
      icon: Youtube,
      title: "YouTube Summarizer",
      description: "Extract key points from educational videos without watching the entire content"
    },
    {
      icon: Upload,
      title: "File Upload",
      description: "Support for .txt, .docx, .ppt, .pdf and more file formats"
    },
    {
      icon: Clock,
      title: "Available Anytime",
      description: "Access your AI tutor 24/7, whenever you need study assistance"
    }
  ];

  return (
    <div className="py-16 px-4 bg-white">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-gray-900 mb-3">Features</h2>
          <p className="text-lg text-gray-600">Everything you need for smarter studying</p>
        </div>
        
        <div className="grid grid-cols-4 gap-6">
          {features.map((feature, index) => (
            <div key={index} className="bg-white p-6 rounded-xl border border-gray-100 text-center hover:shadow-sm transition-shadow duration-300">
              <div className="bg-blue-50 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <feature.icon className="w-8 h-8 text-blue-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">{feature.title}</h3>
              <p className="text-sm text-gray-600 leading-relaxed">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Features;
