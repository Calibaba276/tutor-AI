
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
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
  Paperclip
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
  studentType: string;
  uploadMethod?: string;
}

const Onboarding = ({ isOpen, onClose, onComplete }: OnboardingProps) => {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState<OnboardingData>({
    name: '',
    educationLevel: '',
    contentType: '',
    studentType: ''
  });

  const totalSteps = 5;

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
      case 1: return true; // Welcome step
      case 2: return formData.name.trim() !== '';
      case 3: return formData.educationLevel !== '';
      case 4: return formData.contentType !== '';
      case 5: return formData.studentType !== '';
      default: return false;
    }
  };

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <div className="text-center space-y-6">
            <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-600 rounded-3xl flex items-center justify-center mx-auto">
              <span className="text-3xl">🧠</span>
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Welcome to tutor.AI!</h2>
              <p className="text-gray-600">Let's get to know you better so we can personalize your learning experience.</p>
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-6">
            <div className="text-center">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">What do you like to be called?</h2>
              <p className="text-gray-600">We'll use this to personalize your experience</p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="name">Your name</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => updateFormData('name', e.target.value)}
                placeholder="Enter your preferred name..."
                className="text-center"
              />
            </div>
          </div>
        );

      case 3:
        return (
          <div className="space-y-6">
            <div className="text-center">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">What level of education are you in?</h2>
              <p className="text-gray-600">This helps us tailor content difficulty</p>
            </div>
            <RadioGroup 
              value={formData.educationLevel} 
              onValueChange={(value) => updateFormData('educationLevel', value)}
              className="space-y-4"
            >
              <div className="flex items-center space-x-3 p-4 border rounded-lg hover:bg-gray-50">
                <RadioGroupItem value="secondary" id="secondary" />
                <Label htmlFor="secondary" className="flex-1 cursor-pointer">
                  <div className="font-medium">Secondary School</div>
                  <div className="text-sm text-gray-500">High school level education</div>
                </Label>
              </div>
              <div className="flex items-center space-x-3 p-4 border rounded-lg hover:bg-gray-50">
                <RadioGroupItem value="university" id="university" />
                <Label htmlFor="university" className="flex-1 cursor-pointer">
                  <div className="font-medium">University</div>
                  <div className="text-sm text-gray-500">College or university level</div>
                </Label>
              </div>
              <div className="flex items-center space-x-3 p-4 border rounded-lg hover:bg-gray-50">
                <RadioGroupItem value="other" id="other" />
                <Label htmlFor="other" className="flex-1 cursor-pointer">
                  <div className="font-medium">Other</div>
                  <div className="text-sm text-gray-500">Professional development, self-study, etc.</div>
                </Label>
              </div>
            </RadioGroup>
          </div>
        );

      case 4:
        return (
          <div className="space-y-6">
            <div className="text-center">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">What kind of content do you usually study?</h2>
              <p className="text-gray-600">We'll optimize for your preferred content types</p>
            </div>
            <RadioGroup 
              value={formData.contentType} 
              onValueChange={(value) => updateFormData('contentType', value)}
              className="space-y-4"
            >
              <div className="flex items-center space-x-3 p-4 border rounded-lg hover:bg-gray-50">
                <RadioGroupItem value="videos" id="videos" />
                <Label htmlFor="videos" className="flex-1 cursor-pointer">
                  <div className="flex items-center">
                    <Video className="w-5 h-5 mr-3 text-blue-600" />
                    <div>
                      <div className="font-medium">Videos</div>
                      <div className="text-sm text-gray-500">YouTube, lectures, tutorials</div>
                    </div>
                  </div>
                </Label>
              </div>
              <div className="flex items-center space-x-3 p-4 border rounded-lg hover:bg-gray-50">
                <RadioGroupItem value="pdfs" id="pdfs" />
                <Label htmlFor="pdfs" className="flex-1 cursor-pointer">
                  <div className="flex items-center">
                    <FileText className="w-5 h-5 mr-3 text-red-600" />
                    <div>
                      <div className="font-medium">PDFs</div>
                      <div className="text-sm text-gray-500">Textbooks, research papers, documents</div>
                    </div>
                  </div>
                </Label>
              </div>
              <div className="flex items-center space-x-3 p-4 border rounded-lg hover:bg-gray-50">
                <RadioGroupItem value="text" id="text" />
                <Label htmlFor="text" className="flex-1 cursor-pointer">
                  <div className="flex items-center">
                    <MessageSquare className="w-5 h-5 mr-3 text-green-600" />
                    <div>
                      <div className="font-medium">Text</div>
                      <div className="text-sm text-gray-500">Articles, notes, web content</div>
                    </div>
                  </div>
                </Label>
              </div>
              <div className="flex items-center space-x-3 p-4 border rounded-lg hover:bg-gray-50">
                <RadioGroupItem value="all" id="all" />
                <Label htmlFor="all" className="flex-1 cursor-pointer">
                  <div className="flex items-center">
                    <ImageIcon className="w-5 h-5 mr-3 text-purple-600" />
                    <div>
                      <div className="font-medium">All of the above</div>
                      <div className="text-sm text-gray-500">I use various content types</div>
                    </div>
                  </div>
                </Label>
              </div>
            </RadioGroup>
          </div>
        );

      case 5:
        return (
          <div className="space-y-6">
            <div className="text-center">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">What kind of student are you?</h2>
              <p className="text-gray-600">Tell us about your learning style</p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="studentType">Describe yourself</Label>
              <Textarea
                id="studentType"
                value={formData.studentType}
                onChange={(e) => updateFormData('studentType', e.target.value)}
                placeholder="e.g., Visual learner, detail-oriented, prefer step-by-step explanations..."
                className="min-h-[100px]"
              />
            </div>
            
            <div className="border-t pt-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 text-center">How would you like to get started?</h3>
              <div className="grid grid-cols-2 gap-4">
                <Button
                  onClick={() => handleComplete('upload')}
                  className="h-auto p-6 flex flex-col items-center space-y-3 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200"
                  variant="outline"
                >
                  <Upload className="w-8 h-8" />
                  <div className="text-center">
                    <div className="font-medium">Upload Files</div>
                    <div className="text-xs text-blue-600">PDFs, documents, images</div>
                  </div>
                </Button>
                
                <Button
                  onClick={() => handleComplete('link')}
                  className="h-auto p-6 flex flex-col items-center space-y-3 bg-green-50 hover:bg-green-100 text-green-700 border border-green-200"
                  variant="outline"
                >
                  <Link className="w-8 h-8" />
                  <div className="text-center">
                    <div className="font-medium">Insert Link</div>
                    <div className="text-xs text-green-600">Web articles, resources</div>
                  </div>
                </Button>
                
                <Button
                  onClick={() => handleComplete('youtube')}
                  className="h-auto p-6 flex flex-col items-center space-y-3 bg-red-50 hover:bg-red-100 text-red-700 border border-red-200"
                  variant="outline"
                >
                  <Youtube className="w-8 h-8" />
                  <div className="text-center">
                    <div className="font-medium">YouTube</div>
                    <div className="text-xs text-red-600">Video lectures, tutorials</div>
                  </div>
                </Button>
                
                <Button
                  onClick={() => handleComplete('chat')}
                  className="h-auto p-6 flex flex-col items-center space-y-3 bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200"
                  variant="outline"
                >
                  <MessageSquare className="w-8 h-8" />
                  <div className="text-center">
                    <div className="font-medium">Ask Anything</div>
                    <div className="text-xs text-purple-600">Start with a question</div>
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
      <DialogContent className="sm:max-w-[500px] max-h-[80vh] overflow-y-auto">
        <DialogHeader className="text-center">
          <div className="flex justify-center items-center space-x-2 mb-2">
            <div className="flex space-x-1">
              {Array.from({ length: totalSteps }, (_, i) => (
                <div
                  key={i}
                  className={`w-2 h-2 rounded-full ${
                    i + 1 <= step ? 'bg-blue-600' : 'bg-gray-200'
                  }`}
                />
              ))}
            </div>
          </div>
          <DialogTitle className="text-sm text-gray-500">
            Step {step} of {totalSteps}
          </DialogTitle>
        </DialogHeader>

        <div className="py-6">
          {renderStep()}
        </div>

        {step !== totalSteps && (
          <div className="flex justify-between pt-6 border-t">
            <Button
              onClick={handleBack}
              variant="outline"
              disabled={step === 1}
              className="flex items-center"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>

            <Button
              onClick={handleNext}
              disabled={!isStepValid()}
              className="flex items-center bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800"
            >
              {step === 1 ? "Let's Start" : "Continue"}
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default Onboarding;
