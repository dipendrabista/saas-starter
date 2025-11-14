'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/common/Card';
import { Progress } from '@/components/common/Progress';
import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { CheckCircle, Circle, ArrowRight } from 'lucide-react';

interface OnboardingStep {
  id: string;
  key: string;
  title: string;
  description?: string;
  type: string;
  order: number;
  completed: boolean;
  completedAt?: string;
}

interface OnboardingProgress {
  totalSteps: number;
  completedSteps: number;
  progressPercentage: number;
  currentStep?: OnboardingStep;
  nextStep?: OnboardingStep;
  completedSteps: OnboardingStep[];
  remainingSteps: OnboardingStep[];
}

export function OnboardingProgress() {
  const [progress, setProgress] = useState<OnboardingProgress | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProgress();
  }, []);

  const fetchProgress = async () => {
    try {
      const response = await fetch('/api/onboarding/progress');
      if (response.ok) {
        const data = await response.json();
        setProgress(data.progress);
      }
    } catch (error) {
      console.error('Failed to fetch onboarding progress:', error);
    } finally {
      setLoading(false);
    }
  };

  const completeStep = async (stepKey: string) => {
    try {
      const response = await fetch('/api/onboarding/progress', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ stepKey })
      });

      if (response.ok) {
        await fetchProgress();
      }
    } catch (error) {
      console.error('Failed to complete step:', error);
    }
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="animate-pulse">
            <div className="h-4 bg-gray-200 rounded w-1/4 mb-4"></div>
            <div className="h-2 bg-gray-200 rounded mb-2"></div>
            <div className="h-2 bg-gray-200 rounded w-3/4"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!progress) {
    return null;
  }

  const isComplete = progress.progressPercentage === 100;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          {isComplete ? (
            <>
              <CheckCircle className="h-5 w-5 text-green-500" />
              Onboarding Complete!
            </>
          ) : (
            <>
              <Circle className="h-5 w-5 text-blue-500" />
              Getting Started
            </>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Progress Bar */}
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span>Progress</span>
            <span>{progress.completedSteps} of {progress.totalSteps} steps</span>
          </div>
          <Progress value={progress.progressPercentage} className="h-2" />
          <div className="text-right text-sm text-gray-600">
            {Math.round(progress.progressPercentage)}% complete
          </div>
        </div>

        {/* Current Step */}
        {progress.currentStep && !isComplete && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <div className="flex-shrink-0">
                <Circle className="h-5 w-5 text-blue-500 mt-0.5" />
              </div>
              <div className="flex-1">
                <h3 className="font-medium text-blue-900">
                  {progress.currentStep.title}
                </h3>
                {progress.currentStep.description && (
                  <p className="text-blue-700 text-sm mt-1">
                    {progress.currentStep.description}
                  </p>
                )}
                <Button
                  size="sm"
                  className="mt-3"
                  onClick={() => completeStep(progress.currentStep!.key)}
                >
                  Mark as Complete
                  <ArrowRight className="h-4 w-4 ml-1" />
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Completed Steps */}
        {progress.completedSteps.length > 0 && (
          <div className="space-y-2">
            <h4 className="font-medium text-sm text-gray-700">Completed Steps</h4>
            <div className="space-y-1">
              {progress.completedSteps.map((step) => (
                <div key={step.id} className="flex items-center gap-2 text-sm">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  <span className="text-gray-600">{step.title}</span>
                  <Badge variant="secondary" className="text-xs">
                    {step.type}
                  </Badge>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Remaining Steps */}
        {progress.remainingSteps.length > 0 && (
          <div className="space-y-2">
            <h4 className="font-medium text-sm text-gray-700">Upcoming Steps</h4>
            <div className="space-y-1">
              {progress.remainingSteps.slice(0, 3).map((step) => (
                <div key={step.id} className="flex items-center gap-2 text-sm">
                  <Circle className="h-4 w-4 text-gray-400" />
                  <span className="text-gray-500">{step.title}</span>
                  <Badge variant="outline" className="text-xs">
                    {step.type}
                  </Badge>
                </div>
              ))}
              {progress.remainingSteps.length > 3 && (
                <div className="text-xs text-gray-500">
                  +{progress.remainingSteps.length - 3} more steps
                </div>
              )}
            </div>
          </div>
        )}

        {/* Completion Message */}
        {isComplete && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <div className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-green-500" />
              <div>
                <h3 className="font-medium text-green-900">
                  Congratulations! 🎉
                </h3>
                <p className="text-green-700 text-sm mt-1">
                  You've completed the onboarding process. You're now ready to make the most of our platform!
                </p>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
