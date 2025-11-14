'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { Badge } from '@/components/common/Badge';
import { CheckCircle, ArrowRight, Sparkles, Users, Zap, Shield } from 'lucide-react';

interface WelcomeStep {
  id: string;
  title: string;
  description: string;
  icon: string;
  completed: boolean;
  action?: string;
}

export function OnboardingWelcome() {
  const [welcomeSteps, setWelcomeSteps] = useState<WelcomeStep[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentStep, setCurrentStep] = useState(0);

  useEffect(() => {
    initializeWelcomeSteps();
  }, []);

  const initializeWelcomeSteps = async () => {
    try {
      const response = await fetch('/api/onboarding/progress');
      if (response.ok) {
        const data = await response.json();
        const progress = data.progress;
        
        // Convert database steps to welcome steps
        const steps: WelcomeStep[] = [
          {
            id: 'welcome_message',
            title: 'Welcome to the Platform!',
            description: 'We\'re excited to have you here. Let\'s get you set up.',
            icon: 'Sparkles',
            completed: progress.completedSteps.some((step: any) => step.key === 'welcome_message'),
            action: '/dashboard'
          },
          {
            id: 'profile_setup',
            title: 'Complete Your Profile',
            description: 'Add your profile picture and bio to personalize your experience.',
            icon: 'Users',
            completed: progress.completedSteps.some((step: any) => step.key === 'profile_setup'),
            action: '/profile'
          },
          {
            id: 'dashboard_tour',
            title: 'Explore Your Dashboard',
            description: 'Take a quick tour to learn about the key features.',
            icon: 'Zap',
            completed: progress.completedSteps.some((step: any) => step.key === 'dashboard_tour'),
            action: '/dashboard'
          },
          {
            id: 'security_setup',
            title: 'Secure Your Account',
            description: 'Set up two-factor authentication for added security.',
            icon: 'Shield',
            completed: progress.completedSteps.some((step: any) => step.key === 'security_setup'),
            action: '/settings/security'
          }
        ];

        setWelcomeSteps(steps);
      }
    } catch (error) {
      console.error('Failed to fetch onboarding progress:', error);
    } finally {
      setLoading(false);
    }
  };

  const completeStep = async (stepId: string) => {
    try {
      const response = await fetch('/api/onboarding/progress', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ stepKey: stepId })
      });

      if (response.ok) {
        setWelcomeSteps(prev => 
          prev.map(step => 
            step.id === stepId 
              ? { ...step, completed: true }
              : step
          )
        );
      }
    } catch (error) {
      console.error('Failed to complete step:', error);
    }
  };

  const handleAction = (action?: string) => {
    if (action) {
      window.location.href = action;
    }
  };

  const getIcon = (iconName: string) => {
    const icons = {
      Sparkles,
      Users,
      Zap,
      Shield
    };
    return icons[iconName as keyof typeof icons] || Sparkles;
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="animate-pulse">
            <div className="h-6 bg-gray-200 rounded w-1/2 mb-4"></div>
            <div className="space-y-3">
              <div className="h-4 bg-gray-200 rounded"></div>
              <div className="h-4 bg-gray-200 rounded w-3/4"></div>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  const completedSteps = welcomeSteps.filter(step => step.completed).length;
  const totalSteps = welcomeSteps.length;
  const progressPercentage = (completedSteps / totalSteps) * 100;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-blue-500" />
          Welcome to Your New Workspace!
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Progress Overview */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-blue-900">
              Getting Started Progress
            </span>
            <span className="text-sm text-blue-700">
              {completedSteps} of {totalSteps} completed
            </span>
          </div>
          <div className="w-full bg-blue-200 rounded-full h-2">
            <div 
              className="bg-blue-500 h-2 rounded-full transition-all duration-300"
              style={{ width: `${progressPercentage}%` }}
            ></div>
          </div>
        </div>

        {/* Welcome Steps */}
        <div className="space-y-4">
          {welcomeSteps.map((step, index) => {
            const Icon = getIcon(step.icon);
            const isCurrentStep = index === currentStep && !step.completed;
            
            return (
              <div
                key={step.id}
                className={`border rounded-lg p-4 transition-all ${
                  step.completed 
                    ? 'bg-green-50 border-green-200' 
                    : isCurrentStep 
                    ? 'bg-blue-50 border-blue-200' 
                    : 'bg-gray-50 border-gray-200'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className={`p-2 rounded-lg ${
                    step.completed 
                      ? 'bg-green-100 text-green-600' 
                      : isCurrentStep 
                      ? 'bg-blue-100 text-blue-600' 
                      : 'bg-gray-100 text-gray-600'
                  }`}>
                    {step.completed ? (
                      <CheckCircle className="h-4 w-4" />
                    ) : (
                      <Icon className="h-4 w-4" />
                    )}
                  </div>
                  
                  <div className="flex-1">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h3 className={`font-medium ${
                          step.completed ? 'text-green-900' : 'text-gray-900'
                        }`}>
                          {step.title}
                        </h3>
                        <p className={`text-sm mt-1 ${
                          step.completed ? 'text-green-700' : 'text-gray-600'
                        }`}>
                          {step.description}
                        </p>
                      </div>
                      
                      <div className="flex items-center gap-2 ml-4">
                        {step.completed ? (
                          <Badge variant="secondary" className="text-xs">
                            Completed
                          </Badge>
                        ) : (
                          <Badge variant="outline" className="text-xs">
                            Step {index + 1}
                          </Badge>
                        )}
                      </div>
                    </div>
                    
                    {!step.completed && (
                      <div className="flex items-center gap-2 mt-3">
                        <Button
                          size="sm"
                          onClick={() => completeStep(step.id)}
                          className="text-xs"
                        >
                          {step.completed ? 'Completed' : 'Mark Complete'}
                          <ArrowRight className="h-3 w-3 ml-1" />
                        </Button>
                        
                        {step.action && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleAction(step.action)}
                            className="text-xs"
                          >
                            {step.action.includes('profile') && 'Go to Profile'}
                            {step.action.includes('dashboard') && 'View Dashboard'}
                            {step.action.includes('settings') && 'Open Settings'}
                            {!step.action.includes('profile') && !step.action.includes('dashboard') && !step.action.includes('settings') && 'Take Action'}
                          </Button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Completion Message */}
        {completedSteps === totalSteps && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <div className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-green-500" />
              <div>
                <h3 className="font-medium text-green-900">
                  🎉 All Set! You're Ready to Go
                </h3>
                <p className="text-green-700 text-sm mt-1">
                  You've completed the welcome setup. Start exploring your new workspace!
                </p>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
