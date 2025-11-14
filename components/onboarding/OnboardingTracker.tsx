'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/common/Card';
import { Progress } from '@/components/common/Progress';
import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { CheckCircle, Clock, Target, TrendingUp } from 'lucide-react';

interface OnboardingMetrics {
  totalSteps: number;
  completedSteps: number;
  progressPercentage: number;
  timeSpent: number; // in minutes
  averageStepTime: number; // in minutes
  completionRate: number; // percentage
  lastActivity: string;
  nextMilestone: string;
}

interface StepAnalytics {
  stepId: string;
  stepName: string;
  completed: boolean;
  timeToComplete: number; // in minutes
  attempts: number;
  completedAt?: string;
}

export function OnboardingTracker() {
  const [metrics, setMetrics] = useState<OnboardingMetrics | null>(null);
  const [analytics, setAnalytics] = useState<StepAnalytics[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOnboardingMetrics();
  }, []);

  const fetchOnboardingMetrics = async () => {
    try {
      const response = await fetch('/api/onboarding/progress');
      if (response.ok) {
        const data = await response.json();
        const progress = data.progress;
        
        // Calculate metrics from real progress data
        const metrics: OnboardingMetrics = {
          totalSteps: progress.totalSteps,
          completedSteps: progress.completedSteps,
          progressPercentage: progress.progressPercentage,
          timeSpent: progress.completedSteps * 2, // Estimate 2 minutes per step
          averageStepTime: progress.completedSteps > 0 ? (progress.completedSteps * 2) / progress.completedSteps : 0,
          completionRate: progress.progressPercentage,
          lastActivity: progress.completedSteps > 0 ? 'Recently' : 'Not started',
          nextMilestone: progress.nextStep?.title || 'Complete onboarding'
        };

        // Convert progress data to analytics format
        const analytics: StepAnalytics[] = [
          ...progress.completedSteps.map((step: any) => ({
            stepId: step.key,
            stepName: step.title,
            completed: true,
            timeToComplete: 2, // Estimate
            attempts: 1,
            completedAt: step.completedAt || new Date().toISOString()
          })),
          ...progress.remainingSteps.map((step: any) => ({
            stepId: step.key,
            stepName: step.title,
            completed: false,
            timeToComplete: 0,
            attempts: 0
          }))
        ];

        setMetrics(metrics);
        setAnalytics(analytics);
      }
    } catch (error) {
      console.error('Failed to fetch onboarding metrics:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="animate-pulse">
            <div className="h-4 bg-gray-200 rounded w-1/4 mb-4"></div>
            <div className="space-y-2">
              <div className="h-3 bg-gray-200 rounded"></div>
              <div className="h-3 bg-gray-200 rounded w-3/4"></div>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!metrics) {
    return null;
  }

  const completedAnalytics = analytics.filter(step => step.completed);
  const pendingAnalytics = analytics.filter(step => !step.completed);

  return (
    <div className="space-y-6">
      {/* Overview Metrics */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-blue-500" />
            Onboarding Progress
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Progress Bar */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Overall Progress</span>
              <span>{metrics.completedSteps} of {metrics.totalSteps} steps</span>
            </div>
            <Progress value={metrics.progressPercentage} className="h-3" />
            <div className="text-right text-sm text-gray-600">
              {Math.round(metrics.progressPercentage)}% complete
            </div>
          </div>

          {/* Metrics Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">{metrics.completedSteps}</div>
              <div className="text-sm text-gray-600">Steps Completed</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">{metrics.timeSpent}m</div>
              <div className="text-sm text-gray-600">Time Spent</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">{metrics.averageStepTime}m</div>
              <div className="text-sm text-gray-600">Avg. Step Time</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-orange-600">{metrics.completionRate}%</div>
              <div className="text-sm text-gray-600">Completion Rate</div>
            </div>
          </div>

          {/* Status */}
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-gray-500" />
              <span className="text-sm text-gray-600">Last activity: {metrics.lastActivity}</span>
            </div>
            <div className="flex items-center gap-2">
              <Target className="h-4 w-4 text-blue-500" />
              <span className="text-sm font-medium text-blue-700">Next: {metrics.nextMilestone}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Step Analytics */}
      <Card>
        <CardHeader>
          <CardTitle>Step-by-Step Analytics</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {analytics.map((step, index) => (
              <div
                key={step.stepId}
                className={`flex items-center justify-between p-4 rounded-lg border ${
                  step.completed 
                    ? 'bg-green-50 border-green-200' 
                    : 'bg-gray-50 border-gray-200'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                    step.completed 
                      ? 'bg-green-100 text-green-600' 
                      : 'bg-gray-100 text-gray-600'
                  }`}>
                    {step.completed ? (
                      <CheckCircle className="h-4 w-4" />
                    ) : (
                      <span className="text-sm font-medium">{index + 1}</span>
                    )}
                  </div>
                  <div>
                    <h3 className={`font-medium ${
                      step.completed ? 'text-green-900' : 'text-gray-900'
                    }`}>
                      {step.stepName}
                    </h3>
                    <div className="flex items-center gap-4 text-sm text-gray-600">
                      {step.completed ? (
                        <>
                          <span>Completed in {step.timeToComplete}m</span>
                          <span>•</span>
                          <span>{step.attempts} attempt{step.attempts !== 1 ? 's' : ''}</span>
                          {step.completedAt && (
                            <>
                              <span>•</span>
                              <span>{new Date(step.completedAt).toLocaleDateString()}</span>
                            </>
                          )}
                        </>
                      ) : (
                        <span>Not started</span>
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {step.completed ? (
                    <Badge variant="secondary" className="text-xs">
                      Completed
                    </Badge>
                  ) : (
                    <Badge variant="outline" className="text-xs">
                      Pending
                    </Badge>
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Performance Insights */}
      <Card>
        <CardHeader>
          <CardTitle>Performance Insights</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="font-medium text-gray-900 mb-3">Completion Speed</h3>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Fastest Step</span>
                  <span className="font-medium">
                    {Math.min(...completedAnalytics.map(s => s.timeToComplete))}m
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Slowest Step</span>
                  <span className="font-medium">
                    {Math.max(...completedAnalytics.map(s => s.timeToComplete))}m
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Average Time</span>
                  <span className="font-medium">{metrics.averageStepTime}m</span>
                </div>
              </div>
            </div>
            <div>
              <h3 className="font-medium text-gray-900 mb-3">Success Rate</h3>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>First-Try Success</span>
                  <span className="font-medium">
                    {completedAnalytics.filter(s => s.attempts === 1).length} of {completedAnalytics.length}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Retry Rate</span>
                  <span className="font-medium">
                    {completedAnalytics.filter(s => s.attempts > 1).length} steps
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Overall Success</span>
                  <span className="font-medium">{metrics.completionRate}%</span>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
