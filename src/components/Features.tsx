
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
    <div className="py-20 px-4 bg-gray-50">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">Features</h2>
          <p className="text-xl text-gray-600">Everything you need for smarter studying</p>
        </div>
        
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          {features.map((feature, index) => (
            <div key={index} className="bg-white p-8 rounded-lg border border-gray-200 text-center hover:shadow-lg transition-shadow duration-300">
              <div className="bg-blue-100 w-16 h-16 rounded-lg flex items-center justify-center mx-auto mb-6">
                <feature.icon className="w-8 h-8 text-blue-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-4">{feature.title}</h3>
              <p className="text-gray-600 leading-relaxed">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Features;
