/**
 * Smart Onboarding Flow Component
 * 
 * Intelligent onboarding flow based on user profile and behavior
 */

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { Badge } from '@/components/common/Badge';
import { Progress } from '@/components/common/Progress';
import { 
  Brain, 
  User, 
  Target, 
  Clock, 
  CheckCircle, 
  ArrowRight,
  ArrowLeft,
  SkipForward,
  Settings,
  Lightbulb,
  Zap,
  BookOpen,
  PlayCircle
} from 'lucide-react';

interface PersonalizedFlow {
  userId: string;
  flowId: string;
  steps: PersonalizedStep[];
  currentStep: number;
  completedSteps: string[];
  skippedSteps: string[];
  totalTime: number;
  startTime: Date;
  lastActivity: Date;
  status: 'active' | 'completed' | 'paused' | 'abandoned';
}

interface PersonalizedStep {
  stepId: string;
  title: string;
  description: string;
  type: string;
  content: any;
  order: number;
  estimatedTime: number;
  difficulty: string;
  isCompleted: boolean;
  isSkipped: boolean;
  completedAt?: Date;
  timeSpent: number;
}

interface UserProfile {
  role: string;
  companySize: string;
  industry: string;
  experience: string;
  preferences: {
    learningStyle: string;
    pace: string;
    complexity: string;
    language: string;
    timezone: string;
  };
  behavior: {
    sessionDuration: number;
    clickPatterns: string[];
    dropOffPoints: string[];
    completionRate: number;
    engagementScore: number;
  };
}

export function SmartOnboardingFlow() {
  const [flow, setFlow] = useState<PersonalizedFlow | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [stepStartTime, setStepStartTime] = useState<Date>(new Date());

  useEffect(() => {
    initializeSmartFlow();
  }, []);

  const initializeSmartFlow = async () => {
    try {
      setLoading(true);
      
      // Fetch personalized flow
      const response = await fetch('/api/onboarding/smart-flow');
      if (response.ok) {
        const data = await response.json();
        setFlow(data.data.flow);
        setUserProfile(data.data.profile);
        setCurrentStepIndex(data.data.flow?.currentStep || 0);
      }
    } catch (error) {
      console.error('Failed to initialize smart flow:', error);
    } finally {
      setLoading(false);
    }
  };

  const completeStep = async (stepId: string) => {
    if (!flow) return;

    try {
      const response = await fetch('/api/onboarding/smart-flow/complete', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ stepId }),
      });

      if (response.ok) {
        // Update local state
        setFlow(prevFlow => {
          if (!prevFlow) return prevFlow;
          
          const updatedSteps = prevFlow.steps.map(step =>
            step.stepId === stepId
              ? { ...step, isCompleted: true, completedAt: new Date() }
              : step
          );
          
          const updatedCompletedSteps = [...prevFlow.completedSteps, stepId];
          
          return {
            ...prevFlow,
            steps: updatedSteps,
            completedSteps: updatedCompletedSteps,
            currentStep: Math.min(prevFlow.currentStep + 1, updatedSteps.length - 1)
          };
        });

        // Move to next step
        if (currentStepIndex < (flow.steps.length - 1)) {
          setCurrentStepIndex(currentStepIndex + 1);
          setStepStartTime(new Date());
        }
      }
    } catch (error) {
      console.error('Failed to complete step:', error);
    }
  };

  const skipStep = async (stepId: string) => {
    if (!flow) return;

    try {
      const response = await fetch('/api/onboarding/smart-flow/skip', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ stepId }),
      });

      if (response.ok) {
        // Update local state
        setFlow(prevFlow => {
          if (!prevFlow) return prevFlow;
          
          const updatedSteps = prevFlow.steps.map(step =>
            step.stepId === stepId
              ? { ...step, isSkipped: true }
              : step
          );
          
          const updatedSkippedSteps = [...prevFlow.skippedSteps, stepId];
          
          return {
            ...prevFlow,
            steps: updatedSteps,
            skippedSteps: updatedSkippedSteps,
            currentStep: Math.min(prevFlow.currentStep + 1, updatedSteps.length - 1)
          };
        });

        // Move to next step
        if (currentStepIndex < (flow.steps.length - 1)) {
          setCurrentStepIndex(currentStepIndex + 1);
          setStepStartTime(new Date());
        }
      }
    } catch (error) {
      console.error('Failed to skip step:', error);
    }
  };

  const goToPreviousStep = () => {
    if (currentStepIndex > 0) {
      setCurrentStepIndex(currentStepIndex - 1);
      setStepStartTime(new Date());
    }
  };

  const goToNextStep = () => {
    if (currentStepIndex < (flow?.steps.length || 0) - 1) {
      setCurrentStepIndex(currentStepIndex + 1);
      setStepStartTime(new Date());
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      case 'medium': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
      case 'hard': return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200';
    }
  };

  const getLearningStyleIcon = (style: string) => {
    switch (style) {
      case 'visual': return <PlayCircle className="h-4 w-4" />;
      case 'textual': return <BookOpen className="h-4 w-4" />;
      case 'interactive': return <Zap className="h-4 w-4" />;
      case 'video': return <PlayCircle className="h-4 w-4" />;
      default: return <Lightbulb className="h-4 w-4" />;
    }
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6 text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p>Analyzing your profile and creating personalized onboarding...</p>
        </CardContent>
      </Card>
    );
  }

  if (!flow || !userProfile) {
    return (
      <Card>
        <CardContent className="p-6 text-center">
          <p className="text-gray-500">Unable to create personalized onboarding flow.</p>
          <Button onClick={initializeSmartFlow} className="mt-4">
            Try Again
          </Button>
        </CardContent>
      </Card>
    );
  }

  const currentStep = flow.steps[currentStepIndex];
  const progress = ((flow.completedSteps.length + flow.skippedSteps.length) / flow.steps.length) * 100;
  const isLastStep = currentStepIndex === flow.steps.length - 1;
  const isFirstStep = currentStepIndex === 0;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Brain className="h-8 w-8 text-blue-600" />
              <div>
                <CardTitle className="text-xl">Smart Onboarding</CardTitle>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Personalized for your role and preferences
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Badge variant="outline" className="flex items-center space-x-1">
                <Target className="h-3 w-3" />
                <span>{userProfile.role}</span>
              </Badge>
              <Badge variant="outline" className="flex items-center space-x-1">
                {getLearningStyleIcon(userProfile.preferences.learningStyle)}
                <span>{userProfile.preferences.learningStyle}</span>
              </Badge>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Progress</span>
              <span className="text-sm text-gray-600 dark:text-gray-400">
                {flow.completedSteps.length + flow.skippedSteps.length} of {flow.steps.length} steps
              </span>
            </div>
            <Progress value={progress} className="w-full" />
          </div>
        </CardContent>
      </Card>

      {/* User Profile Insights */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <User className="h-5 w-5" />
            <span>Your Profile</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">{userProfile.role}</div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Role</p>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">{userProfile.companySize}</div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Company Size</p>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">{userProfile.experience}</div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Experience</p>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-orange-600">
                {Math.round(userProfile.behavior.engagementScore * 100)}%
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Engagement</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Current Step */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-lg">{currentStep.title}</CardTitle>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                {currentStep.description}
              </p>
            </div>
            <div className="flex items-center space-x-2">
              <Badge className={getDifficultyColor(currentStep.difficulty)}>
                {currentStep.difficulty}
              </Badge>
              <Badge variant="outline" className="flex items-center space-x-1">
                <Clock className="h-3 w-3" />
                <span>{currentStep.estimatedTime}m</span>
              </Badge>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {/* Step Content */}
            <div className="prose dark:prose-invert max-w-none">
              {currentStep.type === 'welcome' && (
                <div className="text-center py-8">
                  <div className="text-6xl mb-4">🎉</div>
                  <h3 className="text-2xl font-bold mb-2">Welcome!</h3>
                  <p className="text-gray-600 dark:text-gray-400">
                    {currentStep.content.message}
                  </p>
                </div>
              )}

              {currentStep.type === 'setup' && (
                <div className="space-y-4">
                  <h4 className="text-lg font-semibold">Setup Required</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {currentStep.content.settings?.map((setting: string, index: number) => (
                      <div key={index} className="flex items-center space-x-3 p-3 border rounded-lg">
                        <Settings className="h-5 w-5 text-blue-500" />
                        <span className="font-medium capitalize">{setting}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {currentStep.type === 'tour' && (
                <div className="space-y-4">
                  <h4 className="text-lg font-semibold">Feature Tour</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {currentStep.content.features?.map((feature: string, index: number) => (
                      <div key={index} className="flex items-center space-x-3 p-3 border rounded-lg">
                        <Target className="h-5 w-5 text-green-500" />
                        <span className="font-medium capitalize">{feature}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Step Actions */}
            <div className="flex items-center justify-between pt-6 border-t">
              <div className="flex items-center space-x-2">
                {!isFirstStep && (
                  <Button variant="outline" onClick={goToPreviousStep}>
                    <ArrowLeft className="h-4 w-4 mr-2" />
                    Previous
                  </Button>
                )}
              </div>

              <div className="flex items-center space-x-2">
                <Button
                  variant="outline"
                  onClick={() => skipStep(currentStep.stepId)}
                  className="text-gray-600 hover:text-gray-800"
                >
                  <SkipForward className="h-4 w-4 mr-2" />
                  Skip
                </Button>
                <Button
                  onClick={() => completeStep(currentStep.stepId)}
                  className="bg-green-600 hover:bg-green-700"
                >
                  {isLastStep ? (
                    <>
                      <CheckCircle className="h-4 w-4 mr-2" />
                      Complete
                    </>
                  ) : (
                    <>
                      Next
                      <ArrowRight className="h-4 w-4 ml-2" />
                    </>
                  )}
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Step Overview */}
      <Card>
        <CardHeader>
          <CardTitle>Onboarding Steps</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {flow.steps.map((step, index) => (
              <div
                key={step.stepId}
                className={`flex items-center space-x-3 p-3 rounded-lg border ${
                  index === currentStepIndex
                    ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                    : step.isCompleted
                    ? 'border-green-500 bg-green-50 dark:bg-green-900/20'
                    : step.isSkipped
                    ? 'border-yellow-500 bg-yellow-50 dark:bg-yellow-900/20'
                    : 'border-gray-200 dark:border-gray-700'
                }`}
              >
                <div className="flex-shrink-0">
                  {step.isCompleted ? (
                    <CheckCircle className="h-5 w-5 text-green-500" />
                  ) : step.isSkipped ? (
                    <SkipForward className="h-5 w-5 text-yellow-500" />
                  ) : index === currentStepIndex ? (
                    <div className="h-5 w-5 rounded-full bg-blue-500 flex items-center justify-center">
                      <span className="text-xs text-white font-bold">{index + 1}</span>
                    </div>
                  ) : (
                    <div className="h-5 w-5 rounded-full border-2 border-gray-300 dark:border-gray-600 flex items-center justify-center">
                      <span className="text-xs text-gray-500 dark:text-gray-400">{index + 1}</span>
                    </div>
                  )}
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <h4 className="font-medium">{step.title}</h4>
                    <div className="flex items-center space-x-2">
                      <Badge className={getDifficultyColor(step.difficulty)}>
                        {step.difficulty}
                      </Badge>
                      <span className="text-sm text-gray-500 dark:text-gray-400">
                        {step.estimatedTime}m
                      </span>
                    </div>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                    {step.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
