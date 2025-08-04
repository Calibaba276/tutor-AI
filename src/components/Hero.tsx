
import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Check, Play, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import supabase from '@/lib/supaClient';

const Hero = () => {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);

  const handleStartLearning = async () => {
    setIsLoading(true);
    
    try {
      // Check if user is already logged in
      const { data: { user }, error } = await supabase.auth.getUser();
      
      if (user && !error) {
        // Check if user has completed onboarding
        const hasOnboardingData = user.user_metadata?.onboarding_completed;
        
        if (hasOnboardingData) {
          // User has completed onboarding, redirect to chat
          console.log('User has completed onboarding, redirecting to chat');
          navigate('/chat');
        } else {
          // User is logged in but hasn't completed onboarding
          console.log('User is logged in but needs onboarding, redirecting to onboarding');
          navigate('/onboarding');
        }
      } else {
        // User is not logged in, redirect to signup
        console.log('User is not logged in, redirecting to signup');
        navigate('/signup');
      }
    } catch (error) {
      console.error('Error checking user authentication:', error);
      // Fallback to signup page
      navigate('/signup');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div id='home' className="scroll-mt-16 bg-gradient-to-b from-blue-50 to-white py-12 md:py-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto -my-4 text-center">
        {/* Logo */}
        <div className="flex justify-center mb-6 md:mb-8">
          <img src="../src/images/tutor-ai-no-name.png" alt="Tutor AI Logo" className="w-48 h-48 -mt-14 -mb-20" />
        </div>
        
        {/* Main heading */}
        <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold text-gray-900 mb-3 md:mb-4">
          tutor.<span className="text-blue-600">AI</span>
        </h1>
        
        {/* Subtitle */}
        <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-800 mb-3 md:mb-4">
          YOUR NO.1 STUDENT'S COMPANION
        </h2>
        
        {/* Description */}
        <p className="text-base sm:text-lg lg:text-xl text-gray-600 max-w-2xl mx-auto mb-6 md:mb-8 leading-relaxed px-4">
          Chat with your personal AI Model trained with text, PDFs, videos all tailored to your Goals.
        </p>
        
        {/* Buttons */}
        <div className="flex flex-col sm:flex-row gap-3 md:gap-4 justify-center items-center mb-8 md:mb-12 px-4">
                     <Button 
             size="lg" 
             disabled={isLoading}
             className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 hover:bg-blue-700 text-white px-6 md:px-8 py-3 w-full sm:w-auto disabled:opacity-50 disabled:cursor-not-allowed"
             onClick={handleStartLearning}
           >
             Start Learning Smarter
             <ArrowRight className="ml-2 h-4 w-4 md:h-5 md:w-5" />
           </Button>
          <Button size="lg" variant="outline" className="border-gray-300 text-gray-700 hover:bg-gray-50 px-6 md:px-8 py-3 w-full sm:w-auto">
            <Play className="mr-2 h-4 w-4 md:h-5 md:w-5" />
            Watch Demo
          </Button>
        </div>
        
        {/* Features Icons - Responsive layout */}
        <div className="flex flex-col sm:flex-row justify-center gap-4 mb-6  featuress:flex-row md:mb-8 px-4">
          <div className="flex items-center justify-center text-gray-700">
            <div className="bg-blue-600 rounded-full p-1 mr-3">
              <Check className="w-3 h-3 text-white" />
            </div>
            <span className="font-medium text-sm sm:text-base">PDF & Text Processing</span>
          </div>
          <div className="flex items-center justify-center text-gray-700">
            <div className="bg-blue-600 rounded-full p-1 mr-3">
              <Check className="w-3 h-3 text-white" />
            </div>
            <span className="font-medium text-sm sm:text-base">YouTube Summarization</span>
          </div>
          <div className="flex items-center justify-center text-gray-700">
            <div className="bg-blue-600 rounded-full p-1 mr-3">
              <Check className="w-3 h-3 text-white" />
            </div>
            <span className="font-medium text-sm sm:text-base">24/7 AI Assistant</span>
          </div>
        </div>
        
        {/* Stats */}
        <div className="flex justify-center gap-8 md:gap-12 text-center">
          <div>
            <div className="text-xl md:text-2xl font-bold text-black">10K+</div>
            <div className="text-xs md:text-sm text-gray-600">Students</div>
          </div>
          <div>
            <div className="text-xl md:text-2xl font-bold text-black">5K+</div>
            <div className="text-xs md:text-sm text-gray-600">Documents</div>
          </div>
          <div>
            <div className="text-xl md:text-2xl font-bold text-black">24/7</div>
            <div className="text-xs md:text-sm text-gray-600">Support</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Hero;
