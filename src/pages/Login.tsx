import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff } from 'lucide-react';
import supabase from '@/lib/supaClient';
import { onAuthStateChange, createSafeAuthEventHandler } from '@/utils/supabaseEvents';

const Login = () => {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    rememberMe: false
  });

  // Check for existing session and handle JWT expiration
  useEffect(() => {
    const checkSession = async () => {
      try {
        const { data: { session }, error } = await supabase.auth.getSession();
        
        if (error) {
          console.error('Session check error:', error);
          // Clear any invalid session data
          await supabase.auth.signOut();
          return;
        }

        if (session) {
          // Fetch user to check onboarding status
          const { data: userData } = await supabase.auth.getUser();
          const completed = !!userData.user?.user_metadata?.onboarding_completed;
          // Check if token is expired or about to expire (within 5 minutes)
          const expiresAt = session.expires_at;
          const now = Math.floor(Date.now() / 1000);
          const fiveMinutes = 5 * 60;

          if (expiresAt && (expiresAt - now) < fiveMinutes) {
            // Token is expired or about to expire, try to refresh
            const { data: refreshData, error: refreshError } = await supabase.auth.refreshSession();
            
            if (refreshError) {
              console.error('Token refresh failed:', refreshError);
              // Clear expired session and redirect to login
              await supabase.auth.signOut();
              setError('Your session has expired. Please sign in again.');
              return;
            }

            if (refreshData.session) {
              // Successfully refreshed, redirect based on onboarding completion
              navigate(completed ? '/chat' : '/onboarding');
              return;
            }
          } else if (expiresAt && (expiresAt - now) > fiveMinutes) {
            // Token is still valid, redirect based on onboarding completion
            navigate(completed ? '/chat' : '/onboarding');
            return;
          }
        }
      } catch (error) {
        console.error('Unexpected error during session check:', error);
        await supabase.auth.signOut();
      }
    };

    checkSession();
  }, [navigate]);

  // Set up auth state change listener for JWT expiration
  useEffect(() => {
    const safeEventHandler = createSafeAuthEventHandler(
      () => console.log('Token refreshed successfully'),
      () => {
        console.error('Token refresh failed');
        setError('Your session has expired. Please sign in again.');
        supabase.auth.signOut();
      },
      (session) => console.log('User signed in'),
      () => console.log('User signed out'),
      (session) => console.log('User updated'),
      (session) => console.log('Initial session')
    );

    const subscription = onAuthStateChange(safeEventHandler, {
      onError: (error) => {
        console.error('Auth listener error:', error);
        setError('Authentication error. Please try again.');
      }
    });

    return () => subscription?.unsubscribe();
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    // Clear error when user starts typing
    if (error) setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: formData.email,
        password: formData.password,
      });

      if (error) {
        if (error.message.includes('Invalid login credentials')) {
          setError('Invalid email or password. Please try again.');
        } else if (error.message.includes('Email not confirmed')) {
          setError('Please confirm your email address before signing in.');
        } else if (error.message.includes('Too many requests')) {
          setError('Too many login attempts. Please try again later.');
        } else {
          setError('An error occurred during sign in. Please try again.');
        }
        console.error('Sign in error:', error);
        return;
      }

      if (data.user && data.session) {
        // Check if token is valid
        const expiresAt = data.session.expires_at;
        const now = Math.floor(Date.now() / 1000);
        
        if (expiresAt && expiresAt > now) {
          const completed = !!data.user.user_metadata?.onboarding_completed;
          navigate(completed ? '/chat' : '/onboarding');
        } else {
          setError('Authentication failed. Please try again.');
        }
      }
    } catch (error) {
      console.error('Unexpected error during sign in:', error);
      setError('An unexpected error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: window.location.origin + '/onboarding',
        },
      });
      
      if (error) {
        console.error('Error during Google login:', error);
        setError('Google sign-in failed. Please try again.');
      }
    } catch (error) {
      console.error('Unexpected error during Google login:', error);
      setError('An unexpected error occurred during Google sign-in.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleBackToHome = () => {
    navigate('/');
  };

  const handleForgotPassword = async () => {
    if (!formData.email) {
      setError('Please enter your email address first.');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(formData.email, {
        redirectTo: window.location.origin + '/reset-password',
      });

      if (error) {
        setError('Failed to send reset email. Please try again.');
        console.error('Password reset error:', error);
      } else {
        setError('Password reset email sent! Check your inbox.');
        // Clear error after 5 seconds
        setTimeout(() => setError(null), 5000);
      }
    } catch (error) {
      console.error('Unexpected error during password reset:', error);
      setError('An unexpected error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="h-screen relative overflow-hidden bg-gradient-to-br from-blue-50 to-white flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Back button */}
        <Button
          variant="ghost"
          onClick={handleBackToHome}
          className="mb-1 p-2 hover:bg-white/50"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </Button>

  {/* Logo */}
  <div className="text-center mt-2 mb-4">
          <div>
            <img src='../src/images/tutor-ai.png' alt="Logo" className="h-24 w-24 flex items-center justify-center mx-auto" />
          </div>
          <h1 className="text-xl font-bold text-gray-900">
            Sign In
          </h1>
          <p className="text-m text-gray-600 mt-1">
            Welcome back, you've been missed!
          </p>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-sm text-red-600">{error}</p>
          </div>
        )}

        {/* Social Login Buttons */}
        <div className="space-y-2 mb-3">
          <Button
            variant="outline"
            disabled={isLoading}
            className="w-full h-10 bg-white border border-gray-200 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            onClick={handleGoogleLogin}
          >
            <svg className="w-4 h-4 mr-2" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
            </svg>
            Login with Google
          </Button>
        </div>

        {/* Divider */}
        <div className="relative mb-2">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-gray-200"></div>
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="bg-white px-4 text-gray-500">OR</span>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email" className="text-gray-700 font-medium">
              Email
            </Label>
            <div className="relative">
              <Input
                id="email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleInputChange}
                className="h-12 bg-white border border-gray-200 focus:border-blue-500 focus:ring-blue-500 pl-10 disabled:opacity-50"
                placeholder="ahmed@gmail.com"
                required
                disabled={isLoading}
              />
              <div className="absolute left-3 top-1/2 transform -translate-y-1/2">
                <div className="w-5 h-5 rounded-full bg-gray-300 flex items-center justify-center">
                  <span className="text-xs text-gray-600">@</span>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="password" className="text-gray-700 font-medium">
              Password
            </Label>
            <div className="relative">
              <Input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                value={formData.password}
                onChange={handleInputChange}
                className="h-12 bg-white border border-gray-200 focus:border-blue-500 focus:ring-blue-500 pr-10 disabled:opacity-50"
                placeholder="••••••••"
                required
                disabled={isLoading}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 disabled:opacity-50"
                disabled={isLoading}
              >
                {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <input
                id="rememberMe"
                name="rememberMe"
                type="checkbox"
                checked={formData.rememberMe}
                onChange={handleInputChange}
                className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500 disabled:opacity-50"
                disabled={isLoading}
              />
              <Label htmlFor="rememberMe" className="text-sm text-gray-600">
                Remember me
              </Label>
            </div>
            <button
              type="button"
              onClick={handleForgotPassword}
              className="text-sm text-blue-600 hover:text-blue-700 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={isLoading}
            >
              Forgot Password?
            </button>
          </div>

          <Button
            type="submit"
            className="w-full h-12 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={isLoading}
          >
            {isLoading ? 'Signing in...' : 'Sign In'}
          </Button>
        </form>

        {/* Switch to Sign Up */}
        <div className="text-center mt-6">
          <span className="text-gray-600">
            Don't have an account?
          </span>{' '}
          <button
            onClick={() => navigate('/signup')}
            className="text-blue-600 hover:text-blue-700 font-medium disabled:opacity-50"
            disabled={isLoading}
          >
            Sign Up
          </button>
        </div>
      </div>
    </div>
  );
};

export default Login;