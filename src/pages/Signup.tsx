import React, { useEffect, useState } from 'react';
import supabase from '@/lib/supaClient';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff } from 'lucide-react';
import { toast } from 'sonner';

const Signup = () => {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    first_name: '',
    last_name: ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState('');
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // If user is already signed in (e.g., returned from Google), route based on onboarding status
  useEffect(() => {
    const checkSessionAndRedirect = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (!session) return;

        const { data: userData } = await supabase.auth.getUser();
        const completed = !!userData.user?.user_metadata?.onboarding_completed;
        navigate(completed ? '/chat' : '/onboarding');
      } catch (e) {
        // No-op; allow normal signup flow
        console.error('Signup session check failed:', e);
      }
    };

    checkSessionAndRedirect();
  }, [navigate]);

  function handleChange(event){
    const { name, value } = event.target;
    setFormData((prevFormData) => {
      return{
        ...prevFormData,
        [name]: value
      }
    });

    // Password strength check
    if (name === 'password') {
      const strength = getPasswordStrength(value);
      setPasswordStrength(strength);
    }
  }

  const getPasswordStrength = (password: string) => {
    if (password.length === 0) return '';
    if (password.length < 6) return 'weak';
    if (password.length < 10) return 'medium';
    return 'strong';
  };

  async function handleSubmit(e) {
    e.preventDefault();
    
    // Form validation
    if (!formData.first_name.trim() || !formData.last_name.trim()) {
      toast.error('Please enter your first and last name');
      return;
    }
    
    if (!formData.email.trim()) {
      toast.error('Please enter your email address');
      return;
    }
    
    if (formData.password.length < 6) {
      toast.error('Password must be at least 6 characters long');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }

    setIsLoading(true);
    
    try {
      const { data, error } = await supabase.auth.signUp({
        email: formData.email,
        password: formData.password,
        options: {
          data: {
            first_name: formData.first_name,
            last_name: formData.last_name
          }
        }
      });

      if (error) {
        console.error('Signup error:', error);
        toast.error(error.message || 'Signup failed. Please try again.');
      } else {
        console.log('Signup successful:', data);
        toast.success('Account created successfully! Please check your email to verify your account.');
        navigate('/login');
      }
    } catch (error) {
      console.error('Unexpected error:', error);
      toast.error('An unexpected error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }

  const handleBackToHome = () => {
    navigate('/');
  };

  const handleGoogleSignup = async () => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/onboarding`,
          queryParams: {
            access_type: 'offline',
            prompt: 'consent',
          },
        }
      });

      if (error) {
        console.error('Google signup error:', error);
        toast.error('Google signup failed. Please try again.');
      }
    } catch (error) {
      console.error('Unexpected error:', error);
      toast.error('An unexpected error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white flex items-center justify-center">
      <div className="w-full max-w-md">
        {/* Back button */}
        <Button
          variant="ghost"
          onClick={handleBackToHome}
          className="mb-3 p-2 hover:bg-white/50"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </Button>

        {/* Logo */}
        <div className="text-center mb-4">
          <div>
            <img src='../src/images/tutor-ai.png' alt="Logo" className="h-24 w-24 flex items-center justify-center mx-auto" />
          </div>
          <h1 className="text-xl font-bold text-gray-900">
            Create Account
          </h1>
          <p className="text-sm text-gray-600 mt-1">
            Join thousands of smart learners!
          </p>
        </div>

        {/* Social Login Buttons */}
        <div className="space-y-2 mb-3">
            <Button
             variant="outline"
             disabled={isLoading}
             className="w-full h-10 bg-white border border-gray-200 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
             onClick={handleGoogleSignup}
           >
            <svg className="w-4 h-4 mr-2" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
            </svg>
            Sign up with Google
          </Button>
        </div>

        {/* Divider */}
        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-gray-200"></div>
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="bg-white px-4 text-gray-500">OR</span>
          </div>
        </div>

                 {/* Form */}
         <form onSubmit={handleSubmit} className="space-y-3">
           <div className="grid grid-cols-2 gap-3">
             <div className="space-y-1">
               <Label htmlFor="first_name" className="text-sm text-gray-700 font-medium">
                 First Name
               </Label>
               <Input
                 id="first_name"
                 name="first_name"
                 type="text"
                 value={formData.first_name}
                 onChange={handleChange}
                 className="h-10 bg-white border border-gray-200 focus:border-blue-500 focus:ring-blue-500 text-sm"
                 placeholder="Enter your first name"
                 required
               />
             </div>
             <div className="space-y-1">
               <Label htmlFor="last_name" className="text-sm text-gray-700 font-medium">
                 Last Name
               </Label>
               <Input
                 id="last_name"
                 name="last_name"
                 type="text"
                 value={formData.last_name}
                 onChange={handleChange}
                 className="h-10 bg-white border border-gray-200 focus:border-blue-500 focus:ring-blue-500 text-sm"
                 placeholder="Enter your last name"
                 required
               />
             </div>
           </div>

          <div className="space-y-1">
            <Label htmlFor="email" className="text-sm text-gray-700 font-medium">
              Email
            </Label>
            <div className="relative">
              <Input
                id="email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                className="h-10 bg-white border border-gray-200 focus:border-blue-500 focus:ring-blue-500 pl-10 text-sm"
                placeholder="Enter your email"
                required
              />
              <div className="absolute left-3 top-1/2 transform -translate-y-1/2">
                <div className="w-4 h-4 rounded-full bg-gray-300 flex items-center justify-center">
                  <span className="text-xs text-gray-600">@</span>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-1">
            <Label htmlFor="password" className="text-sm text-gray-700 font-medium">
              Password
            </Label>
            <div className="relative">
              <Input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                value={formData.password}
                onChange={handleChange}
                className="h-10 bg-white border border-gray-200 focus:border-blue-500 focus:ring-blue-500 pr-10 text-sm"
                placeholder="••••••••"
                required
              />
              <button type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                 {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
             </div>
             {passwordStrength && (
               <div className="flex items-center space-x-2 text-xs">
                 <span className="text-gray-500">Password strength:</span>
                 <span className={`font-medium ${
                   passwordStrength === 'weak' ? 'text-red-500' :
                   passwordStrength === 'medium' ? 'text-yellow-500' :
                   'text-green-500'
                 }`}>
                   {passwordStrength.charAt(0).toUpperCase() + passwordStrength.slice(1)}
                 </span>
               </div>
             )}
           </div>

           <div className="space-y-1">
             <Label htmlFor="confirmPassword" className="text-sm text-gray-700 font-medium">
               Confirm Password
             </Label>
             <div className="relative">
               <Input
                 id="confirmPassword"
                 name="confirmPassword"
                 type={showConfirmPassword ? "text" : "password"}
                 value={formData.confirmPassword}
                 onChange={handleChange}
                 className="h-10 bg-white border border-gray-200 focus:border-blue-500 focus:ring-blue-500 pr-10 text-sm"
                 placeholder="••••••••"
                 required
               />
               <button
                 type="button"
                 onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                 className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
               >
                 {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
               </button>
             </div>
             {formData.confirmPassword && formData.password !== formData.confirmPassword && (
               <div className="flex items-center space-x-2 text-xs text-red-500">
                 <span>Passwords do not match</span>
               </div>
             )}
             {formData.confirmPassword && formData.password === formData.confirmPassword && formData.password.length >= 6 && (
               <div className="flex items-center space-x-2 text-xs text-green-500">
                 <span>✓ Passwords match</span>
               </div>
             )}
           </div>

            <Button type="submit"
            disabled={isLoading}
            className="w-full h-10 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
             {isLoading ? 'Creating Account...' : 'Create Account'}
           </Button>
        </form>
        {/* Switch to Sign In */}
        <div className="text-center mt-2">
          <span className="text-sm text-gray-600">
            Already have an account?
          </span>{' '}
          <button
            onClick={() => navigate('/login')}
            className="text-blue-600 hover:text-blue-700 font-medium text-sm"
          >
            Sign In
          </button>
        </div>
      </div>
    </div>
  );
};

export default Signup;