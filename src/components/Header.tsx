
import React from 'react';
import { Button } from '@/components/ui/button';

const Header = () => {
  return (
    <header className="bg-white border-b border-gray-200 py-4 px-6">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        {/* Logo */}
        <div className="flex items-center">
          <div className="bg-blue-600 text-white p-2 rounded-lg mr-3">
            <div className="text-lg font-bold">AI</div>
          </div>
          <span className="text-xl font-bold text-gray-900">tutor.AI</span>
        </div>
        
        {/* Navigation */}
        <nav className="hidden md:flex items-center space-x-8">
          <a href="#" className="text-gray-700 hover:text-blue-600 font-medium">Home</a>
          <a href="#" className="text-gray-700 hover:text-blue-600 font-medium">About</a>
          <a href="#" className="text-gray-700 hover:text-blue-600 font-medium">How It Works</a>
          <a href="#" className="text-gray-700 hover:text-blue-600 font-medium">Features</a>
          <a href="#" className="text-gray-700 hover:text-blue-600 font-medium">FAQ</a>
        </nav>
        
        {/* Auth Buttons */}
        <div className="flex items-center space-x-4">
          <Button variant="ghost" className="text-gray-700 hover:text-blue-600">
            Sign In
          </Button>
          <Button className="bg-blue-600 hover:bg-blue-700 text-white">
            Get Started
          </Button>
        </div>
      </div>
    </header>
  );
};

export default Header;
