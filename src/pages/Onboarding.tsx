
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
  Target,
  Check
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
          <div className="max-w-lg mx-auto text-center space-y-8">
            <div className="space-y-6">
              <div className="w-16 h-16 bg-primary rounded-2xl flex items-center justify-center mx-auto">
                <Sparkles className="w-8 h-8 text-primary-foreground" />
              </div>
              
              <div className="space-y-4">
                <h1 className="text-4xl font-bold text-foreground">
                  Welcome to tutor.<span className="text-primary">AI</span>
                </h1>
                <p className="text-xl text-muted-foreground">
                  Your intelligent study companion
                </p>
                <p className="text-muted-foreground">
                  Let's personalize your learning experience in just a few steps
                </p>
              </div>
            </div>

            <div className="flex justify-center items-center gap-8 pt-8">
              <div className="flex items-center gap-2 text-muted-foreground">
                <div className="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center">
                  <Video className="w-4 h-4 text-red-600" />
                </div>
                <span className="text-sm font-medium">Videos</span>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                  <FileText className="w-4 h-4 text-blue-600" />
                </div>
                <span className="text-sm font-medium">Documents</span>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                  <MessageSquare className="w-4 h-4 text-green-600" />
                </div>
                <span className="text-sm font-medium">Chat</span>
              </div>
            </div>
          </div>
        );

      case 2:
        return (
          <div className="max-w-md mx-auto space-y-8">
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
                value={formData.name}
                onChange={(e) => updateFormData('name', e.target.value)}
                placeholder="Enter your name"
                className="h-12 text-base"
                autoFocus
              />
            </div>
          </div>
        );

      case 3:
        return (
          <div className="max-w-lg mx-auto space-y-8">
            <div className="text-center space-y-4">
              <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center mx-auto">
                <GraduationCap className="w-6 h-6 text-purple-600" />
              </div>
              <div className="space-y-2">
                <h2 className="text-2xl font-bold text-foreground">What's your education level?</h2>
                <p className="text-muted-foreground">This helps us match content to your needs</p>
              </div>
            </div>
            
            <RadioGroup 
              value={formData.educationLevel} 
              onValueChange={(value) => updateFormData('educationLevel', value)}
              className="space-y-3"
            >
              <div className={`flex items-center space-x-4 p-4 border-2 rounded-xl cursor-pointer transition-all ${
                formData.educationLevel === 'secondary' 
                  ? 'border-primary bg-primary/5' 
                  : 'border-border hover:border-primary/50 hover:bg-primary/5'
              }`}>
                <RadioGroupItem value="secondary" id="secondary" />
                <Label htmlFor="secondary" className="flex-1 cursor-pointer">
                  <div className="font-semibold">Secondary School</div>
                  <div className="text-sm text-muted-foreground">High school, A-levels, GCSE</div>
                </Label>
              </div>
              
              <div className={`flex items-center space-x-4 p-4 border-2 rounded-xl cursor-pointer transition-all ${
                formData.educationLevel === 'university' 
                  ? 'border-primary bg-primary/5' 
                  : 'border-border hover:border-primary/50 hover:bg-primary/5'
              }`}>
                <RadioGroupItem value="university" id="university" />
                <Label htmlFor="university" className="flex-1 cursor-pointer">
                  <div className="font-semibold">University</div>
                  <div className="text-sm text-muted-foreground">Bachelor's, Master's, PhD</div>
                </Label>
              </div>
              
              <div className={`flex items-center space-x-4 p-4 border-2 rounded-xl cursor-pointer transition-all ${
                formData.educationLevel === 'other' 
                  ? 'border-primary bg-primary/5' 
                  : 'border-border hover:border-primary/50 hover:bg-primary/5'
              }`}>
                <RadioGroupItem value="other" id="other" />
                <Label htmlFor="other" className="flex-1 cursor-pointer">
                  <div className="font-semibold">Other</div>
                  <div className="text-sm text-muted-foreground">Professional courses, self-study</div>
                </Label>
              </div>
            </RadioGroup>
          </div>
        );

      case 4:
        return (
          <div className="max-w-2xl mx-auto space-y-8">
            <div className="text-center space-y-4">
              <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center mx-auto">
                <Target className="w-6 h-6 text-green-600" />
              </div>
              <div className="space-y-2">
                <h2 className="text-2xl font-bold text-foreground">What's your preferred learning style?</h2>
                <p className="text-muted-foreground">Choose how you like to consume content</p>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              {[
                { value: 'videos', icon: Video, title: 'Videos', desc: 'YouTube, lectures', color: 'red' },
                { value: 'pdfs', icon: FileText, title: 'Documents', desc: 'PDFs, textbooks', color: 'blue' },
                { value: 'text', icon: MessageSquare, title: 'Articles', desc: 'Web content, notes', color: 'green' },
                { value: 'all', icon: ImageIcon, title: 'Everything', desc: 'I\'m flexible', color: 'purple' }
              ].map((option) => (
                <div key={option.value} className="flex flex-col">
                  <RadioGroupItem value={option.value} id={option.value} className="sr-only" />
                  <Label htmlFor={option.value} className="cursor-pointer">
                    <div className={`p-6 border-2 rounded-xl transition-all text-center space-y-3 h-full ${
                      formData.contentType === option.value 
                        ? 'border-primary bg-primary/5 shadow-sm' 
                        : 'border-border hover:border-primary/50 hover:bg-primary/5'
                    }`}>
                      <div className={`w-10 h-10 bg-${option.color}-100 rounded-lg flex items-center justify-center mx-auto`}>
                        <option.icon className={`w-5 h-5 text-${option.color}-600`} />
                      </div>
                      <div>
                        <div className="font-semibold">{option.title}</div>
                        <div className="text-sm text-muted-foreground">{option.desc}</div>
                      </div>
                    </div>
                  </Label>
                </div>
              ))}
            </div>

            <RadioGroup 
              value={formData.contentType} 
              onValueChange={(value) => updateFormData('contentType', value)}
              className="sr-only"
            />
          </div>
        );

      case 5:
        return (
          <div className="max-w-lg mx-auto space-y-8">
            <div className="text-center space-y-4">
              <div className="w-12 h-12 bg-yellow-100 rounded-xl flex items-center justify-center mx-auto">
                <Sparkles className="w-6 h-6 text-yellow-600" />
              </div>
              <div className="space-y-2">
                <h2 className="text-2xl font-bold text-foreground">What subjects are you studying?</h2>
                <p className="text-muted-foreground">Tell us your focus areas so we can help better</p>
              </div>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="subjectFocus" className="text-sm font-medium">Subjects or topics</Label>
              <Textarea
                id="subjectFocus"
                value={formData.subjectFocus}
                onChange={(e) => updateFormData('subjectFocus', e.target.value)}
                placeholder="e.g., Mathematics, Biology, Computer Science, History..."
                className="min-h-[100px] resize-none"
                autoFocus
              />
            </div>
            
            <div className="space-y-6">
              <div className="text-center">
                <h3 className="text-lg font-semibold text-foreground mb-4">How would you like to start?</h3>
              </div>
              
              <div className="grid grid-cols-2 gap-3">
                {[
                  { method: 'upload', icon: Upload, title: 'Upload Files', desc: 'PDFs, images', color: 'bg-blue-50 hover:bg-blue-100 text-blue-700' },
                  { method: 'link', icon: Link, title: 'Add Link', desc: 'Web articles', color: 'bg-green-50 hover:bg-green-100 text-green-700' },
                  { method: 'youtube', icon: Youtube, title: 'YouTube Video', desc: 'Video content', color: 'bg-red-50 hover:bg-red-100 text-red-700' },
                  { method: 'chat', icon: MessageSquare, title: 'Just Chat', desc: 'Ask questions', color: 'bg-purple-50 hover:bg-purple-100 text-purple-700' }
                ].map((option) => (
                  <Button
                    key={option.method}
                    onClick={() => handleComplete(option.method)}
                    className={`h-auto p-4 flex flex-col items-center space-y-2 ${option.color} border-0 transition-all`}
                    variant="outline"
                  >
                    <option.icon className="w-5 h-5" />
                    <div className="text-center">
                      <div className="font-medium text-sm">{option.title}</div>
                      <div className="text-xs opacity-75">{option.desc}</div>
                    </div>
                  </Button>
                ))}
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header with Progress */}
      <div className="sticky top-0 bg-background/80 backdrop-blur-sm border-b border-border z-10">
        <div className="max-w-4xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between mb-4">
            <div className="text-sm text-muted-foreground">
              Step {step} of {totalSteps}
            </div>
            <div className="text-sm font-medium text-foreground">
              {Math.round(progress)}% complete
            </div>
          </div>
          <Progress value={progress} className="h-2" />
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="w-full">
          {renderStep()}
        </div>
      </div>

      {/* Navigation Footer */}
      {step !== totalSteps && (
        <div className="sticky bottom-0 bg-background/80 backdrop-blur-sm border-t border-border">
          <div className="max-w-4xl mx-auto px-6 py-4">
            <div className="flex justify-between">
              <Button
                onClick={handleBack}
                variant="outline"
                disabled={step === 1}
                className="flex items-center px-6"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back
              </Button>

              <Button
                onClick={handleNext}
                disabled={!isStepValid()}
                className="flex items-center px-6"
              >
                {step === 1 ? "Let's Start" : "Continue"}
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OnboardingPage;
