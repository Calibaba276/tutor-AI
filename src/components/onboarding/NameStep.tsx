
import React, { useEffect, useState } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { BookOpen } from 'lucide-react';
import supabase from '@/lib/supaClient';

interface NameStepProps {
  name: string;
  onNameChange: (name: string) => void;
  onBack: () => void;
  onNext: () => void;
}

const NameStep = ({ name, onNameChange, onBack, onNext }: NameStepProps) => {
  const [isLoading, setIsLoading] = useState(true);

  // Fetch user's first name when component mounts
  useEffect(() => {
    const fetchUserName = async () => {
      try {
        const { data: { user }, error } = await supabase.auth.getUser();
        
        if (user && !error) {
          console.log('User data:', user);
          console.log('User metadata:', user.user_metadata);
          
          // Check if user has first_name in user_metadata (from Google OAuth or email registration)
          const firstName = user.user_metadata?.first_name;
          // Also check for Google's given_name which is the standard field for first name
          const googleFirstName = user.user_metadata?.given_name;
          
          console.log('First name from metadata:', firstName);
          console.log('Google first name:', googleFirstName);
          
          // Set the name if we have any name data (from Google OAuth or email registration)
          if (googleFirstName || firstName) {
            // Use Google's given_name if available, otherwise fall back to first_name
            const nameToUse = googleFirstName || firstName;
            console.log('Setting name from user profile:', nameToUse);
            onNameChange(nameToUse);
          } else {
            console.log('No name found in user metadata');
          }
        }
      } catch (error) {
        console.error('Error fetching user data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchUserName();
  }, [onNameChange]); // Removed 'name' dependency to prevent infinite loop

  // Regex: 3-15 chars, letters, numbers, spaces (no leading/trailing/consecutive spaces, no special chars)
  const nameRegex = /^(?! )[A-Za-z0-9 ]{3,15}(?<! )$/;
  const specialCharRegex = /[^A-Za-z0-9 ]/;
  const hasConsecutiveSpaces = /  /;
  const isNameValid =
    name.length >= 3 &&
    name.length <= 15 &&
    nameRegex.test(name) &&
    !hasConsecutiveSpaces.test(name);
  const showSpecialCharError = specialCharRegex.test(name);
  const showConsecutiveSpaceError = hasConsecutiveSpaces.test(name);
  const showTrailingSpaceError = name.endsWith(' ');
  const showLeadingSpaceError = name.startsWith(' ');

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value;
    // Prevent input longer than 15 chars
    if (value.length > 15) value = value.slice(0, 15);
    onNameChange(value);
  };

  return (
    <div className="max-w-md mx-auto space-y-8 relative pb-16">
      <div className="text-center space-y-4">
        <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center mx-auto">
          <BookOpen className="w-6 h-6 text-blue-600" />
        </div>
        <div className="space-y-2">
          <h2 className="text-2xl font-bold text-foreground">What should we call you?</h2>
          <p className="text-muted-foreground">This helps us personalize your experience</p>
        </div>
      </div>
      
      <div className="space-y-2">
        <Label htmlFor="name" className="text-sm font-medium">Your name</Label>
        <Input
          id="name"
          value={name}
          onChange={handleInputChange}
          placeholder="Enter your name"
          className="h-12 text-base"
          autoFocus
          maxLength={15}
        />
      {showSpecialCharError && (
        <p className="text-red-500 text-xs mt-1">Special characters are not allowed.</p>
      )}
      {showConsecutiveSpaceError && (
        <p className="text-red-500 text-xs mt-1">Consecutive spaces are not allowed.</p>
      )}
      {showTrailingSpaceError && (
        <p className="text-red-500 text-xs mt-1">Name cannot end with a space.</p>
      )}
      {showLeadingSpaceError && (
        <p className="text-red-500 text-xs mt-1">Name cannot start with a space.</p>
      )}
      </div>

      <div className="flex flex-row justify-center items-center gap-12 mt-12">
        <button
          type="button"
          onClick={onBack}
          className="h-10 w-28 py-2 rounded-md bg-gradient-to-r from-gray-100 to-blue-50 hover:from-blue-100 hover:to-blue-200 text-blue-700 font-semibold text-base shadow-md transition-all flex items-center justify-center gap-2 border border-blue-200 hover:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-400"
          tabIndex={0}
          aria-label="Back"
          onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') onBack(); }}
        >
          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
          <span className="tracking-wide">Back</span>
        </button>
        <button
          onClick={onNext}
          className={`h-12 w-48 py-3 rounded-md font-semibold text-lg shadow transition-all focus:outline-none focus:ring-2 focus:ring-blue-500 ${isNameValid ? 'bg-blue-600 hover:bg-blue-700 text-white' : 'bg-gray-300 text-gray-400 cursor-not-allowed'}`}
          tabIndex={0}
          aria-label="Next"
          onKeyDown={e => { if ((e.key === 'Enter' || e.key === ' ') && isNameValid) onNext(); }}
          disabled={!isNameValid}
        >
          Next
        </button>
      </div>
    </div>
  );
};

export default NameStep;
