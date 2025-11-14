/**
 * Lazy Onboarding Step Component
 * 
 * Lazy-loaded onboarding step for better performance
 */

import { lazy, Suspense, ComponentType } from 'react';
import { Card, CardContent } from '@/components/common/Card';
import { Skeleton } from '@/components/common/Skeleton';

interface LazyOnboardingStepProps {
  stepId: string;
  stepName: string;
  component: string;
  fallback?: ComponentType;
}

// Lazy load components
const OnboardingWelcome = lazy(() => import('./OnboardingWelcome'));
const OnboardingProgress = lazy(() => import('./OnboardingProgress'));
const OnboardingTours = lazy(() => import('./OnboardingTours'));
const OnboardingRecommendations = lazy(() => import('./OnboardingRecommendations'));
const OnboardingAnalytics = lazy(() => import('./OnboardingAnalytics'));

const componentMap: Record<string, ComponentType> = {
  'welcome': OnboardingWelcome,
  'progress': OnboardingProgress,
  'tours': OnboardingTours,
  'recommendations': OnboardingRecommendations,
  'analytics': OnboardingAnalytics
};

export function LazyOnboardingStep({ 
  stepId, 
  stepName, 
  component, 
  fallback: Fallback 
}: LazyOnboardingStepProps) {
  const LazyComponent = componentMap[component];

  if (!LazyComponent) {
    return (
      <Card>
        <CardContent className="p-6">
          <p className="text-center text-gray-500">
            Component not found: {component}
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Suspense fallback={<OnboardingStepSkeleton />}>
      <LazyComponent />
    </Suspense>
  );
}

function OnboardingStepSkeleton() {
  return (
    <Card>
      <CardContent className="p-6 space-y-4">
        <Skeleton className="h-8 w-3/4" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-2/3" />
        <div className="space-y-2">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-5/6" />
          <Skeleton className="h-4 w-4/5" />
        </div>
        <div className="flex space-x-2">
          <Skeleton className="h-10 w-24" />
          <Skeleton className="h-10 w-32" />
        </div>
      </CardContent>
    </Card>
  );
}
