
import React from 'react';
import { Button } from '@/components/ui/button';
import { Play, Check } from 'lucide-react';

const Hero = () => {
  return (
    <div className="bg-gray-50 py-20 px-4 min-h-screen flex items-center">
      <div className="max-w-4xl mx-auto text-center">
        {/* Logo */}
        <div className="flex justify-center mb-8">
          <div className="bg-blue-600 text-white p-4 rounded-2xl shadow-lg">
            <div className="text-2xl font-bold">⚡</div>
          </div>
        </div>
        
        {/* Main heading */}
        <h1 className="text-6xl md:text-7xl font-bold mb-4">
          <span className="text-black">tutor.</span>
          <span className="text-blue-600">AI</span>
        </h1>
        
        {/* Subtitle */}
        <h2 className="text-2xl md:text-3xl font-bold text-black mb-6 tracking-wide">
          YOUR NO.1 STUDENT'S COMPANION
        </h2>
        
        {/* Description */}
        <p className="text-xl text-gray-600 mb-12 max-w-2xl mx-auto leading-relaxed">
          Chat with your personal AI Model trained with text, PDFs, videos all tailored to your Goals.
        </p>
        
        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center mb-16">
          <Button className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 text-lg rounded-lg shadow-lg transition-all duration-300 hover:shadow-xl flex items-center gap-2">
            Start Learning Smarter
            <span className="text-xl">→</span>
          </Button>
          <Button variant="outline" className="border-2 border-gray-300 text-gray-700 hover:bg-gray-50 px-8 py-4 text-lg rounded-lg transition-all duration-300 flex items-center gap-2">
            <Play className="w-5 h-5" />
            Watch Demo
          </Button>
        </div>
        
        {/* Features with checkmarks */}
        <div className="flex flex-col sm:flex-row justify-center gap-8 mb-16 text-lg">
          <div className="flex items-center text-gray-700">
            <div className="bg-blue-600 text-white rounded-full p-1 mr-3">
              <Check className="w-4 h-4" />
            </div>
            <span>PDF & Text Processing</span>
          </div>
          <div className="flex items-center text-gray-700">
            <div className="bg-blue-600 text-white rounded-full p-1 mr-3">
              <Check className="w-4 h-4" />
            </div>
            <span>YouTube Summarization</span>
          </div>
          <div className="flex items-center text-gray-700">
            <div className="bg-blue-600 text-white rounded-full p-1 mr-3">
              <Check className="w-4 h-4" />
            </div>
            <span>24/7 AI Assistant</span>
          </div>
        </div>
        
        {/* Stats */}
        <div className="flex justify-center gap-16 text-center">
          <div>
            <div className="text-4xl font-bold text-black">10K+</div>
            <div className="text-gray-600">Students</div>
          </div>
          <div>
            <div className="text-4xl font-bold text-black">5K+</div>
            <div className="text-gray-600">Files Processed</div>
          </div>
          <div>
            <div className="text-4xl font-bold text-black">24/7</div>
            <div className="text-gray-600">Availability</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Hero;
