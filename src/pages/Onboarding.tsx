
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Progress } from '@/components/ui/progress';
import { useNavigate } from 'react-router-dom';
import { 
  ArrowRight, 
  ArrowLeft, 
  Upload, 
  Link, 
  Youtube, 
  MessageSquare,
  FileText,
  Video,
  Image as ImageIcon,
  BookOpen,
  GraduationCap,
  Sparkles,
  Target
} from 'lucide-react';

export interface OnboardingData {
  name: string;
  educationLevel: string;
  contentType: string;
  subjectFocus: string;
  uploadMethod?: string;
}

interface OnboardingPageProps {
  onComplete: (data: OnboardingData) => void;
}

const OnboardingPage = ({ onComplete }: OnboardingPageProps) => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState<OnboardingData>({
    name: '',
    educationLevel: '',
    contentType: '',
    subjectFocus: ''
  });

  const totalSteps = 5;
  const progress = (step / totalSteps) * 100;

  const handleNext = () => {
    if (step < totalSteps) {
      setStep(step + 1);
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  const handleComplete = (uploadMethod?: string) => {
    const finalData = { ...formData, uploadMethod };
    onComplete(finalData);
    navigate('/chat');
  };

  const updateFormData = (field: keyof OnboardingData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const isStepValid = () => {
    switch (step) {
      case 1: return true;
      case 2: return formData.name.trim() !== '';
      case 3: return formData.educationLevel !== '';
      case 4: return formData.contentType !== '';
      case 5: return formData.subjectFocus.trim() !== '';
      default: return false;
    }
  };

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <div className="text-center space-y-8 animate-fade-in">
            <div className="relative">
              <div className="w-32 h-32 bg-primary rounded-full flex items-center justify-center mx-auto mb-8 animate-scale-in shadow-lg">
                <Sparkles className="w-16 h-16 text-primary-foreground animate-pulse" />
              </div>
              <div className="absolute -top-2 -right-2 w-8 h-8 bg-yellow-400 rounded-full animate-bounce delay-300"></div>
              <div className="absolute -bottom-1 -left-1 w-6 h-6 bg-green-400 rounded-full animate-bounce delay-500"></div>
            </div>
            
            <div className="space-y-6">
              <h1 className="text-5xl font-bold text-gray-900 leading-tight">
                Welcome to tutor.<span className="text-primary">AI</span>
              </h1>
              <p className="text-2xl font-semibold text-primary">Your Smartest Study Companion</p>
              <p className="text-xl text-gray-600 max-w-2xl mx-auto leading-relaxed">
                Ready to supercharge your learning? Let's personalize your experience in just a few quick steps.
              </p>
            </div>

            <div className="flex justify-center items-center space-x-8 text-gray-500">
              <div className="flex items-center space-x-2">
                <Video className="w-5 h-5 text-red-500" />
                <span className="text-lg">Videos</span>
              </div>
              <div className="flex items-center space-x-2">
                <FileText className="w-5 h-5 text-blue-500" />
                <span className="text-lg">PDFs</span>
              </div>
              <div className="flex items-center space-x-2">
                <MessageSquare className="w-5 h-5 text-green-500" />
                <span className="text-lg">Chat</span>
              </div>
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-8 animate-fade-in max-w-md mx-auto">
            <div className="text-center space-y-4">
              <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto">
                <BookOpen className="w-10 h-10 text-primary" />
              </div>
              <h2 className="text-3xl font-bold text-gray-900">What should we call you?</h2>
              <p className="text-lg text-gray-600">We'll use this to make your experience more personal</p>
            </div>
            
            <div className="space-y-4">
              <Label htmlFor="name" className="text-base font-medium text-gray-700">Your preferred name</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => updateFormData('name', e.target.value)}
                placeholder="Enter your name..."
                className="text-center text-xl h-14 border-2 focus:border-primary transition-colors rounded-xl"
                autoFocus
              />
            </div>
          </div>
        );

      case 3:
        return (
          <div className="space-y-8 animate-fade-in max-w-lg mx-auto">
            <div className="text-center space-y-4">
              <div className="w-20 h-20 bg-purple-100 rounded-full flex items-center justify-center mx-auto">
                <GraduationCap className="w-10 h-10 text-purple-600" />
              </div>
              <h2 className="text-3xl font-bold text-gray-900">What's your education level?</h2>
              <p className="text-lg text-gray-600">This helps us match content to your learning needs</p>
            </div>
            
            <RadioGroup 
              value={formData.educationLevel} 
              onValueChange={(value) => updateFormData('educationLevel', value)}
              className="space-y-4"
            >
              <div className="flex items-center space-x-4 p-6 border-2 rounded-2xl hover:bg-blue-50 hover:border-primary transition-all cursor-pointer">
                <RadioGroupItem value="secondary" id="secondary" />
                <Label htmlFor="secondary" className="flex-1 cursor-pointer">
                  <div className="font-semibold text-lg">Secondary School</div>
                  <div className="text-gray-500">High school, A-levels, GCSE</div>
                </Label>
              </div>
              
              <div className="flex items-center space-x-4 p-6 border-2 rounded-2xl hover:bg-purple-50 hover:border-purple-500 transition-all cursor-pointer">
                <RadioGroupItem value="university" id="university" />
                <Label htmlFor="university" className="flex-1 cursor-pointer">
                  <div className="font-semibold text-lg">University</div>
                  <div className="text-gray-500">Bachelor's, Master's, PhD</div>
                </Label>
              </div>
              
              <div className="flex items-center space-x-4 p-6 border-2 rounded-2xl hover:bg-green-50 hover:border-green-500 transition-all cursor-pointer">
                <RadioGroupItem value="other" id="other" />
                <Label htmlFor="other" className="flex-1 cursor-pointer">
                  <div className="font-semibold text-lg">Other</div>
                  <div className="text-gray-500">Professional courses, self-study</div>
                </Label>
              </div>
            </RadioGroup>
          </div>
        );

      case 4:
        return (
          <div className="space-y-8 animate-fade-in max-w-2xl mx-auto">
            <div className="text-center space-y-4">
              <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto">
                <Target className="w-10 h-10 text-green-600" />
              </div>
              <h2 className="text-3xl font-bold text-gray-900">What do you love studying with?</h2>
              <p className="text-lg text-gray-600">Choose your favorite way to learn</p>
            </div>
            
            <RadioGroup 
              value={formData.contentType} 
              onValueChange={(value) => updateFormData('contentType', value)}
              className="grid grid-cols-2 gap-6"
            >
              <div className="flex flex-col">
                <RadioGroupItem value="videos" id="videos" className="sr-only" />
                <Label htmlFor="videos" className="cursor-pointer">
                  <div className={`p-8 border-2 rounded-2xl transition-all text-center space-y-4 h-full ${
                    formData.contentType === 'videos' 
                      ? 'bg-red-50 border-red-500 shadow-lg' 
                      : 'hover:bg-red-50 hover:border-red-200'
                  }`}>
                    <Video className="w-10 h-10 mx-auto text-red-500" />
                    <div>
                      <div className="font-semibold text-lg">Videos</div>
                      <div className="text-sm text-gray-500">YouTube, lectures</div>
                    </div>
                  </div>
                </Label>
              </div>
              
              <div className="flex flex-col">
                <RadioGroupItem value="pdfs" id="pdfs" className="sr-only" />
                <Label htmlFor="pdfs" className="cursor-pointer">
                  <div className={`p-8 border-2 rounded-2xl transition-all text-center space-y-4 h-full ${
                    formData.contentType === 'pdfs' 
                      ? 'bg-blue-50 border-blue-500 shadow-lg' 
                      : 'hover:bg-blue-50 hover:border-blue-200'
                  }`}>
                    <FileText className="w-10 h-10 mx-auto text-blue-500" />
                    <div>
                      <div className="font-semibold text-lg">PDFs</div>
                      <div className="text-sm text-gray-500">Textbooks, papers</div>
                    </div>
                  </div>
                </Label>
              </div>
              
              <div className="flex flex-col">
                <RadioGroupItem value="text" id="text" className="sr-only" />
                <Label htmlFor="text" className="cursor-pointer">
                  <div className={`p-8 border-2 rounded-2xl transition-all text-center space-y-4 h-full ${
                    formData.contentType === 'text' 
                      ? 'bg-green-50 border-green-500 shadow-lg' 
                      : 'hover:bg-green-50 hover:border-green-200'
                  }`}>
                    <MessageSquare className="w-10 h-10 mx-auto text-green-500" />
                    <div>
                      <div className="font-semibold text-lg">Text & Articles</div>
                      <div className="text-sm text-gray-500">Notes, web content</div>
                    </div>
                  </div>
                </Label>
              </div>
              
              <div className="flex flex-col">
                <RadioGroupItem value="all" id="all" className="sr-only" />
                <Label htmlFor="all" className="cursor-pointer">
                  <div className={`p-8 border-2 rounded-2xl transition-all text-center space-y-4 h-full ${
                    formData.contentType === 'all' 
                      ? 'bg-purple-50 border-purple-500 shadow-lg' 
                      : 'hover:bg-purple-50 hover:border-purple-200'
                  }`}>
                    <ImageIcon className="w-10 h-10 mx-auto text-purple-500" />
                    <div>
                      <div className="font-semibold text-lg">Everything!</div>
                      <div className="text-sm text-gray-500">I'm flexible</div>
                    </div>
                  </div>
                </Label>
              </div>
            </RadioGroup>
          </div>
        );

      case 5:
        return (
          <div className="space-y-8 animate-fade-in max-w-2xl mx-auto">
            <div className="text-center space-y-4">
              <div className="w-20 h-20 bg-yellow-100 rounded-full flex items-center justify-center mx-auto">
                <Sparkles className="w-10 h-10 text-yellow-600" />
              </div>
              <h2 className="text-3xl font-bold text-gray-900">What subjects are you focusing on?</h2>
              <p className="text-lg text-gray-600">Tell us what you're studying so we can help you better</p>
            </div>
            
            <div className="space-y-4">
              <Label htmlFor="subjectFocus" className="text-base font-medium text-gray-700">Your subjects or topics</Label>
              <Textarea
                id="subjectFocus"
                value={formData.subjectFocus}
                onChange={(e) => updateFormData('subjectFocus', e.target.value)}
                placeholder="e.g., Biology, Computer Science, History, Math..."
                className="min-h-[100px] border-2 focus:border-primary transition-colors rounded-xl text-lg"
                autoFocus
              />
            </div>
            
            <div className="border-t pt-8">
              <h3 className="text-2xl font-semibold text-gray-900 mb-6 text-center">How would you like to start?</h3>
              <div className="grid grid-cols-2 gap-4">
                <Button
                  onClick={() => handleComplete('upload')}
                  className="h-auto p-6 flex flex-col items-center space-y-3 bg-blue-50 hover:bg-blue-100 text-blue-700 border-2 border-blue-200 hover:border-blue-300 transition-all rounded-xl"
                  variant="outline"
                >
                  <Upload className="w-8 h-8" />
                  <div className="text-center">
                    <div className="font-medium">Upload Files</div>
                    <div className="text-sm text-blue-600">PDFs, images</div>
                  </div>
                </Button>
                
                <Button
                  onClick={() => handleComplete('link')}
                  className="h-auto p-6 flex flex-col items-center space-y-3 bg-green-50 hover:bg-green-100 text-green-700 border-2 border-green-200 hover:border-green-300 transition-all rounded-xl"
                  variant="outline"
                >
                  <Link className="w-8 h-8" />
                  <div className="text-center">
                    <div className="font-medium">Add Link</div>
                    <div className="text-sm text-green-600">Web articles</div>
                  </div>
                </Button>
                
                <Button
                  onClick={() => handleComplete('youtube')}
                  className="h-auto p-6 flex flex-col items-center space-y-3 bg-red-50 hover:bg-red-100 text-red-700 border-2 border-red-200 hover:border-red-300 transition-all rounded-xl"
                  variant="outline"
                >
                  <Youtube className="w-8 h-8" />
                  <div className="text-center">
                    <div className="font-medium">YouTube</div>
                    <div className="text-sm text-red-600">Video content</div>
                  </div>
                </Button>
                
                <Button
                  onClick={() => handleComplete('chat')}
                  className="h-auto p-6 flex flex-col items-center space-y-3 bg-purple-50 hover:bg-purple-100 text-purple-700 border-2 border-purple-200 hover:border-purple-300 transition-all rounded-xl"
                  variant="outline"
                >
                  <MessageSquare className="w-8 h-8" />
                  <div className="text-center">
                    <div className="font-medium">Just Chat</div>
                    <div className="text-sm text-purple-600">Ask questions</div>
                  </div>
                </Button>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex flex-col">
      {/* Header */}
      <div className="w-full p-6">
        <div className="max-w-4xl mx-auto">
          <div className="mb-6">
            <Progress value={progress} className="h-3 bg-gray-200 rounded-full" />
          </div>
          <div className="text-center">
            <p className="text-lg text-gray-500 font-medium">
              Step {step} of {totalSteps}
            </p>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex items-center justify-center px-6">
        <div className="w-full max-w-4xl">
          {renderStep()}
        </div>
      </div>

      {/* Navigation */}
      {step !== totalSteps && (
        <div className="w-full p-6">
          <div className="max-w-4xl mx-auto flex justify-between">
            <Button
              onClick={handleBack}
              variant="outline"
              disabled={step === 1}
              className="flex items-center px-8 py-3 text-lg disabled:opacity-50 rounded-xl"
            >
              <ArrowLeft className="w-5 h-5 mr-2" />
              Back
            </Button>

            <Button
              onClick={handleNext}
              disabled={!isStepValid()}
              className="flex items-center px-8 py-3 text-lg bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl"
            >
              {step === 1 ? "Let's Go!" : "Continue"}
              <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};

export default OnboardingPage;
