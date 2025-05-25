
import React from 'react';
import { Button } from '@/components/ui/button';
import { Check } from 'lucide-react';

const Hero = () => {
  return (
    <div className="bg-gradient-to-b from-blue-50 to-white py-20 px-4">
      <div className="max-w-6xl mx-auto text-center">
        {/* Logo */}
        <div className="flex justify-center mb-8">
          <div className="bg-blue-600 text-white p-4 rounded-xl shadow-lg">
            <div className="text-2xl font-bold">AI</div>
          </div>
        </div>
        
        {/* Main heading */}
        <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-4">
          tutor.AI
        </h1>
        
        {/* Subtitle */}
        <h2 className="text-2xl md:text-3xl font-semibold text-gray-800 mb-6">
          YOUR NO.1 STUDENT'S COMPANION
        </h2>
        
        {/* Description */}
        <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto leading-relaxed">
          Chat with your personal AI tutor! Upload PDFs with over 100+ videos of lectures to learn about your subject.
        </p>
        
        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
          <Button className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 text-lg rounded-lg shadow-lg transition-all duration-300 hover:shadow-xl">
            Start Learning Now
          </Button>
          <Button variant="outline" className="border-2 border-gray-300 text-gray-700 hover:bg-gray-50 px-8 py-4 text-lg rounded-lg transition-all duration-300">
            Watch Demo
          </Button>
        </div>
        
        {/* Features Icons - Updated to match reference */}
        <div className="flex justify-center gap-8 mb-8">
          <div className="flex items-center text-gray-700">
            <div className="bg-blue-600 rounded-full p-1 mr-3">
              <Check className="w-4 h-4 text-white" />
            </div>
            <span className="font-medium">PDF & Text Processing</span>
          </div>
          <div className="flex items-center text-gray-700">
            <div className="bg-blue-600 rounded-full p-1 mr-3">
              <Check className="w-4 h-4 text-white" />
            </div>
            <span className="font-medium">YouTube Summarization</span>
          </div>
          <div className="flex items-center text-gray-700">
            <div className="bg-blue-600 rounded-full p-1 mr-3">
              <Check className="w-4 h-4 text-white" />
            </div>
            <span className="font-medium">24/7 AI Assistant</span>
          </div>
        </div>
        
        {/* Stats */}
        <div className="flex justify-center gap-12 text-center">
          <div>
            <div className="text-3xl font-bold text-gray-900">10K+</div>
            <div className="text-gray-600">Students</div>
          </div>
          <div>
            <div className="text-3xl font-bold text-gray-900">5K+</div>
            <div className="text-gray-600">Documents</div>
          </div>
          <div>
            <div className="text-3xl font-bold text-gray-900">24/7</div>
            <div className="text-gray-600">Support</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Hero;
