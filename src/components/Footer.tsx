
import React from 'react';
import { Button } from '@/components/ui/button';

const Footer = () => {
  return (
    <div className="bg-blue-800 text-white">
      {/* CTA Section */}
      <div className="py-12 md:py-16 px-4 sm:px-6">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-3 md:mb-4">
            Ready to Transform Your Study Experience?
          </h2>
          <p className="text-base sm:text-lg md:text-xl mb-6 md:mb-8 text-blue-100">
            Join thousands of students who are already studying more effectively with tutor.AI
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button className="bg-white text-blue-800 hover:bg-gray-100 px-6 md:px-8 py-6 md:py-8 text-base md:text-lg rounded-xl md:rounded-2xl font-semibold shadow-lg w-full sm:w-auto">
              Get Started Free
            </Button>
          </div>
        </div>
      </div>
      
      {/* Footer Links */}
      <div className="bg-gray-900 py-6 md:py-8 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-4 gap-3 sm:gap-6 md:gap-8 mb-6 md:mb-8">
            <div className="col-span-4 sm:col-span-4 md:col-span-1 mb-4 sm:mb-6 md:mb-0">
              <div className="flex items-center mb-3 md:mb-4">
                <div className="bg-blue-600 text-white p-1.5 md:p-2 rounded-lg mr-2 md:mr-3">
                  <div className="text-sm md:text-base font-bold">AI</div>
                </div>
                <span className="text-lg md:text-xl font-bold">tutor.AI</span>
              </div>
              <p className="text-sm md:text-base text-gray-400">
                Your No.1 Student's Companion for smarter studying and better results.
              </p>
            </div>
            
            <div className="col-span-1">
              <h3 className="text-sm md:text-lg font-semibold mb-2 md:mb-4">Quick Links</h3>
              <ul className="space-y-1 md:space-y-2 text-xs md:text-base text-gray-400">
                <li><a href="#" className="hover:text-white transition-colors">Home</a></li>
                <li><a href="#" className="hover:text-white transition-colors">About</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Features</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Pricing</a></li>
              </ul>
            </div>
            
            <div className="col-span-1">
              <h3 className="text-sm md:text-lg font-semibold mb-2 md:mb-4">Legal</h3>
              <ul className="space-y-1 md:space-y-2 text-xs md:text-base text-gray-400">
                <li><a href="#" className="hover:text-white transition-colors">Terms of Service</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Privacy Policy</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Cookie Policy</a></li>
              </ul>
            </div>
            
            <div className="col-span-1">
              <h3 className="text-sm md:text-lg font-semibold mb-2 md:mb-4">Contact</h3>
              <ul className="space-y-1 md:space-y-2 text-xs md:text-base text-gray-400">
                <li className="break-words text-xs md:text-base">support@tutor-ai.com</li>
                <li className="text-xs md:text-base">+1 (555) 123-4567</li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-gray-800 pt-6 md:pt-8 flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
            <p className="text-gray-400 text-xs md:text-sm text-center md:text-left">
              © 2024 tutor.AI. All rights reserved.
            </p>
            <div className="flex space-x-4 md:space-x-6">
              <span className="text-gray-400 text-xs md:text-sm hover:text-white transition-colors cursor-pointer">Privacy</span>
              <span className="text-gray-400 text-xs md:text-sm hover:text-white transition-colors cursor-pointer">Terms</span>
              <span className="text-gray-400 text-xs md:text-sm hover:text-white transition-colors cursor-pointer">Support</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Footer;
