
import React from 'react';
import { Button } from '@/components/ui/button';
import { Image } from 'lucide-react';

const About = () => {
  return (
    <div className="py-16 px-24 bg-white">
      <div className="w-6xl mx-auto">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          {/* Left side - Image placeholder */}
          <div className="bg-gray-200 rounded-lg h-96 w-x py-64 flex items-center justify-center">
            <div className="text-center text-gray-400">
              <Image className="w-16 h-16 mx-auto mb-4" />
              <p className="text-lg">Image placeholder</p>
            </div>
          </div>
          
          {/* Right side - Content */}
          <div className="space-y-6">
            <h2 className="text-4xl font-bold text-gray-900">About tutor.AI</h2>
            <div className="space-y-4 text-gray-600 leading-relaxed">
              <p>
                Tutor.AI started with one goal — to help students study faster and smarter using AI. Whether you're in secondary school or university, this tool was built for you.
              </p>
              <p>
                Our AI assistant is designed to understand your study materials, summarize complex topics, and answer your questions in a way that makes learning easier and more efficient.
              </p>
              <p>
                We believe that technology should enhance education, not replace it. That's why tutor.AI works alongside your existing study methods to help you achieve better results with less stress.
              </p>
            </div>
            <Button className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3">
              Learn More About Us
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default About;
