
import React from 'react';
import { Upload, Brain, Download } from 'lucide-react';

const HowItWorks = () => {
  const steps = [
    {
      icon: Upload,
      title: "Upload or Link Content",
      description: "Share YouTube videos, PDFs, or text files in just one click."
    },
    {
      icon: Brain,
      title: "Tutor AI Understands",
      description: "It reads, summarizes, and analyzes your content to help you learn faster."
    },
    {
      icon: Download,
      title: "Get Smart Studying",
      description: "Get easy, personalized answers based on content uploaded."
    }
  ];

  return (
    <div id='hiw' className="py-16 px-4 bg-gray-50 scroll-mt-16">
      <div className="max-w-6xl mx-auto">
        <h2 className="text-4xl font-bold text-center text-gray-900 mb-4">How It Works</h2>
        <p className="text-center text-gray-600 mb-12">
          Get the most out of your study materials in three simple steps.
        </p>
        
        <div className="grid md:grid-cols-3 gap-8">
          {steps.map((step, index) => (
            <div key={index} className="text-center bg-white p-8 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300">
              <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6">
                <step.icon className="w-8 h-8 text-blue-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-4">{step.title}</h3>
              <p className="text-gray-600">{step.description}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default HowItWorks;
