
import React from 'react';
import { Button } from '@/components/ui/button';
import { Check, Play, ArrowRight } from 'lucide-react';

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
          tutor.<span className="text-blue-600">AI</span>
        </h1>
        
        {/* Subtitle */}
        <h2 className="text-2xl md:text-3xl font-bold text-gray-800 mb-4">
          YOUR NO.1 STUDENT'S COMPANION
        </h2>
        
        {/* Description */}
        <p className="text-lg lg:text-xl text-gray-600 max-w-2xl mx-auto mb-8 leading-relaxed">
        Chat with your personal AI Model trained with text, PDFs, videos all tailored to your Goals.        </p>
        
        {/* Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-12">
              <Button size="lg" className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3">
                Start Learning Smarter
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
              <Button size="lg" variant="outline" className="border-gray-300 text-gray-700 hover:bg-gray-50 px-8 py-3">
                <Play className="mr-2 h-5 w-5" />
                Watch Demo
              </Button>
            </div>
        
        {/* Features Icons - Updated to match reference */}
        <div className="flex justify-center gap-8 mb-8">
          <div className="flex items-center text-gray-700">
            <div className="bg-blue-600 rounded-full p-1 mr-3">
              <Check className="w-3 h-3 text-white" />
            </div>
            <span className="font-medium">PDF & Text Processing</span>
          </div>
          <div className="flex items-center text-gray-700">
            <div className="bg-blue-600 rounded-full p-1 mr-3">
              <Check className="w-3 h-3 text-white" />
            </div>
            <span className="font-medium">YouTube Summarization</span>
          </div>
          <div className="flex items-center text-gray-700">
            <div className="bg-blue-600 rounded-full p-1 mr-3">
              <Check className="w-3 h-3 text-white" />
            </div>
            <span className="font-medium">24/7 AI Assistant</span>
          </div>
        </div>
        
        {/* Stats */}
        <div className="flex justify-center gap-12 text-center">
          <div>
            <div className="text-2xl font-bold text-black">10K+</div>
            <div className="text-sm text-gray-600">Students</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-black">5K+</div>
            <div className="text-sm text-gray-600">Documents</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-black">24/7</div>
            <div className="text-sm text-gray-600">Support</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Hero;
