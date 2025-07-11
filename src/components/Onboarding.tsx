import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Progress } from '@/components/ui/progress';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle,
  DialogDescription 
} from '@/components/ui/dialog';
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

interface OnboardingProps {
  isOpen: boolean;
  onClose: () => void;
  onComplete: (data: OnboardingData) => void;
}

export interface OnboardingData {
  name: string;
  educationLevel: string;
  contentType: string;
  subjectFocus: string;
  uploadMethod?: string;
}

const Onboarding = ({ isOpen, onClose, onComplete }: OnboardingProps) => {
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
    onClose();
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
              <div className="w-24 h-24 bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 rounded-full flex items-center justify-center mx-auto mb-6 animate-scale-in">
                <Sparkles className="w-12 h-12 text-white animate-pulse" />
              </div>
              <div className="absolute -top-2 -right-2 w-6 h-6 bg-yellow-400 rounded-full animate-bounce delay-300"></div>
              <div className="absolute -bottom-1 -left-1 w-4 h-4 bg-green-400 rounded-full animate-bounce delay-500"></div>
            </div>
            
            <div className="space-y-4">
              <h2 className="text-3xl font-bold text-gray-900 leading-tight">
                Welcome to tutor.<span className="text-blue-600">AI</span>
              </h2>
              <p className="text-xl font-semibold text-blue-600">Your Smartest Study Companion</p>
              <p className="text-gray-600 max-w-md mx-auto leading-relaxed">
                Ready to supercharge your learning? Let's personalize your experience in just a few quick steps.
              </p>
            </div>

            <div className="flex justify-center items-center space-x-6 text-sm text-gray-500">
              <div className="flex items-center">
                <Video className="w-4 h-4 mr-1 text-blue-500" />
                <span>Videos</span>
              </div>
              <div className="flex items-center">
                <FileText className="w-4 h-4 mr-1 text-red-500" />
                <span>PDFs</span>
              </div>
              <div className="flex items-center">
                <MessageSquare className="w-4 h-4 mr-1 text-green-500" />
                <span>Chat</span>
              </div>
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-6 animate-fade-in">
            <div className="text-center space-y-3">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto">
                <BookOpen className="w-8 h-8 text-blue-600" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900">What should we call you?</h2>
              <p className="text-gray-600">We'll use this to make your experience more personal</p>
            </div>
            
            <div className="space-y-3">
              <Label htmlFor="name" className="text-sm font-medium text-gray-700">Your preferred name</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => updateFormData('name', e.target.value)}
                placeholder="Enter your name..."
                className="text-center text-lg h-12 border-2 focus:border-blue-500 transition-colors"
                autoFocus
              />
            </div>
          </div>
        );

      case 3:
        return (
          <div className="space-y-6 animate-fade-in">
            <div className="text-center space-y-3">
              <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto">
                <GraduationCap className="w-8 h-8 text-purple-600" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900">What's your education level?</h2>
              <p className="text-gray-600">This helps us match content to your learning needs</p>
            </div>
            
            <RadioGroup 
              value={formData.educationLevel} 
              onValueChange={(value) => updateFormData('educationLevel', value)}
              className="space-y-3"
            >
              <div className="flex items-center space-x-4 p-4 border-2 rounded-xl hover:bg-blue-50 hover:border-blue-200 transition-all cursor-pointer">
                <RadioGroupItem value="secondary" id="secondary" />
                <Label htmlFor="secondary" className="flex-1 cursor-pointer">
                  <div className="font-semibold">Secondary School</div>
                  <div className="text-sm text-gray-500">High school, A-levels, GCSE</div>
                </Label>
              </div>
              
              <div className="flex items-center space-x-4 p-4 border-2 rounded-xl hover:bg-purple-50 hover:border-purple-200 transition-all cursor-pointer">
                <RadioGroupItem value="university" id="university" />
                <Label htmlFor="university" className="flex-1 cursor-pointer">
                  <div className="font-semibold">University</div>
                  <div className="text-sm text-gray-500">Bachelor's, Master's, PhD</div>
                </Label>
              </div>
              
              <div className="flex items-center space-x-4 p-4 border-2 rounded-xl hover:bg-green-50 hover:border-green-200 transition-all cursor-pointer">
                <RadioGroupItem value="other" id="other" />
                <Label htmlFor="other" className="flex-1 cursor-pointer">
                  <div className="font-semibold">Other</div>
                  <div className="text-sm text-gray-500">Professional courses, self-study</div>
                </Label>
              </div>
            </RadioGroup>
          </div>
        );

      case 4:
        return (
          <div className="space-y-6 animate-fade-in">
            <div className="text-center space-y-3">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto">
                <Target className="w-8 h-8 text-green-600" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900">What do you love studying with?</h2>
              <p className="text-gray-600">Choose your favorite way to learn</p>
            </div>
            
            <RadioGroup 
              value={formData.contentType} 
              onValueChange={(value) => updateFormData('contentType', value)}
              className="grid grid-cols-2 gap-4"
            >
              <div className="flex flex-col">
                <RadioGroupItem value="videos" id="videos" className="sr-only" />
                <Label htmlFor="videos" className="cursor-pointer">
                  <div className="p-6 border-2 rounded-xl hover:bg-red-50 hover:border-red-200 transition-all text-center space-y-3 h-full">
                    <Video className="w-8 h-8 mx-auto text-red-500" />
                    <div>
                      <div className="font-semibold">Videos</div>
                      <div className="text-xs text-gray-500">YouTube, lectures</div>
                    </div>
                  </div>
                </Label>
              </div>
              
              <div className="flex flex-col">
                <RadioGroupItem value="pdfs" id="pdfs" className="sr-only" />
                <Label htmlFor="pdfs" className="cursor-pointer">
                  <div className="p-6 border-2 rounded-xl hover:bg-blue-50 hover:border-blue-200 transition-all text-center space-y-3 h-full">
                    <FileText className="w-8 h-8 mx-auto text-blue-500" />
                    <div>
                      <div className="font-semibold">PDFs</div>
                      <div className="text-xs text-gray-500">Textbooks, papers</div>
                    </div>
                  </div>
                </Label>
              </div>
              
              <div className="flex flex-col">
                <RadioGroupItem value="text" id="text" className="sr-only" />
                <Label htmlFor="text" className="cursor-pointer">
                  <div className="p-6 border-2 rounded-xl hover:bg-green-50 hover:border-green-200 transition-all text-center space-y-3 h-full">
                    <MessageSquare className="w-8 h-8 mx-auto text-green-500" />
                    <div>
                      <div className="font-semibold">Text & Articles</div>
                      <div className="text-xs text-gray-500">Notes, web content</div>
                    </div>
                  </div>
                </Label>
              </div>
              
              <div className="flex flex-col">
                <RadioGroupItem value="all" id="all" className="sr-only" />
                <Label htmlFor="all" className="cursor-pointer">
                  <div className="p-6 border-2 rounded-xl hover:bg-purple-50 hover:border-purple-200 transition-all text-center space-y-3 h-full">
                    <ImageIcon className="w-8 h-8 mx-auto text-purple-500" />
                    <div>
                      <div className="font-semibold">Everything!</div>
                      <div className="text-xs text-gray-500">I'm flexible</div>
                    </div>
                  </div>
                </Label>
              </div>
            </RadioGroup>
          </div>
        );

      case 5:
        return (
          <div className="space-y-6 animate-fade-in">
            <div className="text-center space-y-3">
              <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto">
                <Sparkles className="w-8 h-8 text-yellow-600" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900">What subjects are you focusing on?</h2>
              <p className="text-gray-600">Tell us what you're studying so we can help you better</p>
            </div>
            
            <div className="space-y-3">
              <Label htmlFor="subjectFocus" className="text-sm font-medium text-gray-700">Your subjects or topics</Label>
              <Textarea
                id="subjectFocus"
                value={formData.subjectFocus}
                onChange={(e) => updateFormData('subjectFocus', e.target.value)}
                placeholder="e.g., Biology, Computer Science, History, Math..."
                className="min-h-[80px] border-2 focus:border-blue-500 transition-colors"
                autoFocus
              />
            </div>
            
            <div className="border-t pt-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 text-center">How would you like to start?</h3>
              <div className="grid grid-cols-2 gap-3">
                <Button
                  onClick={() => handleComplete('upload')}
                  className="h-auto p-4 flex flex-col items-center space-y-2 bg-blue-50 hover:bg-blue-100 text-blue-700 border-2 border-blue-200 hover:border-blue-300 transition-all"
                  variant="outline"
                >
                  <Upload className="w-6 h-6" />
                  <div className="text-center">
                    <div className="font-medium text-sm">Upload Files</div>
                    <div className="text-xs text-blue-600">PDFs, images</div>
                  </div>
                </Button>
                
                <Button
                  onClick={() => handleComplete('link')}
                  className="h-auto p-4 flex flex-col items-center space-y-2 bg-green-50 hover:bg-green-100 text-green-700 border-2 border-green-200 hover:border-green-300 transition-all"
                  variant="outline"
                >
                  <Link className="w-6 h-6" />
                  <div className="text-center">
                    <div className="font-medium text-sm">Add Link</div>
                    <div className="text-xs text-green-600">Web articles</div>
                  </div>
                </Button>
                
                <Button
                  onClick={() => handleComplete('youtube')}
                  className="h-auto p-4 flex flex-col items-center space-y-2 bg-red-50 hover:bg-red-100 text-red-700 border-2 border-red-200 hover:border-red-300 transition-all"
                  variant="outline"
                >
                  <Youtube className="w-6 h-6" />
                  <div className="text-center">
                    <div className="font-medium text-sm">YouTube</div>
                    <div className="text-xs text-red-600">Video content</div>
                  </div>
                </Button>
                
                <Button
                  onClick={() => handleComplete('chat')}
                  className="h-auto p-4 flex flex-col items-center space-y-2 bg-purple-50 hover:bg-purple-100 text-purple-700 border-2 border-purple-200 hover:border-purple-300 transition-all"
                  variant="outline"
                >
                  <MessageSquare className="w-6 h-6" />
                  <div className="text-center">
                    <div className="font-medium text-sm">Just Chat</div>
                    <div className="text-xs text-purple-600">Ask questions</div>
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
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px] max-h-[85vh] overflow-y-auto">
        <DialogHeader className="text-center pb-2">
          <div className="mb-4">
            <Progress value={progress} className="h-2 bg-gray-100" />
          </div>
          <DialogTitle className="text-sm text-gray-500 font-normal">
            Step {step} of {totalSteps}
          </DialogTitle>
        </DialogHeader>

        <div className="py-4">
          {renderStep()}
        </div>

        {step !== totalSteps && (
          <div className="flex justify-between pt-4 border-t">
            {step > 1 && (
              <Button
                onClick={handleBack}
                variant="outline"
                className="flex items-center px-6"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back
              </Button>
            )}
            <Button
              onClick={handleNext}
              disabled={!isStepValid()}
              className="flex items-center px-6 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 transition-all"
            >
              {step === 1 ? "Let's Go!" : "Continue"}
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default Onboarding;
