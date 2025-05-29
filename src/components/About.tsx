
import React from 'react';
import { Button } from '@/components/ui/button';
import { Image } from 'lucide-react';

const About = () => {
  return (
    <div className="py-12 md:py-16 px-4 sm:px-6 lg:px-24 bg-white">
      <div className="max-w-6xl mx-auto">
        {/* Image section before the content */}
        <div className="mb-8 md:mb-12">
          <div className="bg-gray-200 rounded-lg h-80 md:h-96 lg:h-[500px] w-full flex items-center justify-center">
            <div className="text-center text-gray-400">
              <Image className="w-16 h-16 md:w-20 md:h-20 mx-auto mb-4" />
              <p className="text-lg md:text-xl">About Us Image</p>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-8 md:gap-16 items-center">
          {/* Left side - Image placeholder moved above heading */}
          <div className="bg-gray-200 rounded-lg h-64 md:h-96 w-full py-16 md:py-64 flex items-center justify-center order-1 lg:order-1">
            <div className="text-center text-gray-400">
              <Image className="w-12 h-12 md:w-16 md:h-16 mx-auto mb-4" />
              <p className="text-base md:text-lg">Image placeholder</p>
            </div>
          </div>
          
          {/* Right side - Content */}
          <div className="space-y-4 md:space-y-6 order-2 lg:order-2">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900">About tutor.AI</h2>
            <div className="space-y-3 md:space-y-4 text-gray-600 leading-relaxed">
              <p className="text-sm md:text-base">
                Tutor.AI started with one goal — to help students study faster and smarter using AI. Whether you're in secondary school or university, this tool was built for you.
              </p>
              <p className="text-sm md:text-base">
                Our AI assistant is designed to understand your study materials, summarize complex topics, and answer your questions in a way that makes learning easier and more efficient.
              </p>
              <p className="text-sm md:text-base">
                We believe that technology should enhance education, not replace it. That's why tutor.AI works alongside your existing study methods to help you achieve better results with less stress.
              </p>
            </div>
            <Button className="bg-blue-600 hover:bg-blue-700 text-white px-4 md:px-6 py-2 md:py-3 w-full sm:w-auto">
              Learn More About Us
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default About;
