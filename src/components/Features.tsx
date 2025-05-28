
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
    <div id='features' className="py-12 md:py-16 px-4 scroll-mt-16 sm:px-6 lg:px-8 bg-white">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-8 md:mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-3">Features</h2>
          <p className="text-base md:text-lg text-gray-600">Everything you need for smarter studying</p>
        </div>
        
        {/* Mobile: Single column, Tablet: 2x2 grid, Desktop: 4 columns */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
          {features.map((feature, index) => (
            <div key={index} className="bg-white -mx-2 mr-2 md:p-8 rounded-xl border border-gray-100 shadow-lg text-center hover:shadow-xl transition-all duration-300 group">
              <div className="bg-blue-50 w-16 h-16 md:w-20 md:h-20 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:bg-blue-100 transition-colors duration-300">
                <feature.icon className="w-8 h-8 md:w-10 md:h-10 text-blue-600" />
              </div>
              <h3 className="text-lg md:text-xl font-semibold text-gray-900 mb-3 md:mb-4">{feature.title}</h3>
              <p className="text-sm md:text-base text-gray-600 leading-relaxed">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Features;
