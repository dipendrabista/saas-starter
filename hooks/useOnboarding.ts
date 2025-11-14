'use client';

import { useState, useEffect, useCallback } from 'react';
import { logger } from '@/lib/logger';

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

interface OnboardingTour {
  id: string;
  name: string;
  description?: string;
  target: string;
  content: string;
  position: 'top' | 'bottom' | 'left' | 'right';
  order: number;
  isActive: boolean;
}

interface OnboardingRecommendation {
  id: string;
  type: 'setup' | 'feature' | 'integration' | 'upgrade';
  title: string;
  description: string;
  action?: string;
  priority: number;
  isActive: boolean;
  dismissed: boolean;
}

export function useOnboarding() {
  const [progress, setProgress] = useState<OnboardingProgress | null>(null);
  const [tours, setTours] = useState<OnboardingTour[]>([]);
  const [recommendations, setRecommendations] = useState<OnboardingRecommendation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch onboarding progress
  const fetchProgress = useCallback(async () => {
    try {
      const response = await fetch('/api/onboarding/progress');
      if (response.ok) {
        const data = await response.json();
        setProgress(data.progress);
      } else {
        throw new Error('Failed to fetch progress');
      }
    } catch (err) {
      logger.error('Failed to fetch onboarding progress', err);
      setError('Failed to load onboarding progress');
    }
  }, []);

  // Fetch available tours
  const fetchTours = useCallback(async () => {
    try {
      const response = await fetch('/api/onboarding/tours');
      if (response.ok) {
        const data = await response.json();
        setTours(data.tours);
      } else {
        throw new Error('Failed to fetch tours');
      }
    } catch (err) {
      logger.error('Failed to fetch onboarding tours', err);
      setError('Failed to load tours');
    }
  }, []);

  // Fetch recommendations
  const fetchRecommendations = useCallback(async () => {
    try {
      const response = await fetch('/api/onboarding/recommendations');
      if (response.ok) {
        const data = await response.json();
        setRecommendations(data.recommendations);
      } else {
        throw new Error('Failed to fetch recommendations');
      }
    } catch (err) {
      logger.error('Failed to fetch onboarding recommendations', err);
      setError('Failed to load recommendations');
    }
  }, []);

  // Complete an onboarding step
  const completeStep = useCallback(async (stepKey: string, data?: any) => {
    try {
      const response = await fetch('/api/onboarding/progress', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ stepKey, data })
      });

      if (response.ok) {
        await fetchProgress();
        return true;
      } else {
        throw new Error('Failed to complete step');
      }
    } catch (err) {
      logger.error('Failed to complete onboarding step', err);
      setError('Failed to complete step');
      return false;
    }
  }, [fetchProgress]);

  // Complete a tour
  const completeTour = useCallback(async (tourId: string, skipped: boolean = false) => {
    try {
      const response = await fetch('/api/onboarding/tours', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tourId, skipped })
      });

      if (response.ok) {
        await fetchTours();
        return true;
      } else {
        throw new Error('Failed to complete tour');
      }
    } catch (err) {
      logger.error('Failed to complete onboarding tour', err);
      setError('Failed to complete tour');
      return false;
    }
  }, [fetchTours]);

  // Dismiss a recommendation
  const dismissRecommendation = useCallback(async (recommendationId: string) => {
    try {
      const response = await fetch(`/api/onboarding/recommendations?id=${recommendationId}`, {
        method: 'DELETE'
      });

      if (response.ok) {
        setRecommendations(prev => 
          prev.filter(rec => rec.id !== recommendationId)
        );
        return true;
      } else {
        throw new Error('Failed to dismiss recommendation');
      }
    } catch (err) {
      logger.error('Failed to dismiss onboarding recommendation', err);
      setError('Failed to dismiss recommendation');
      return false;
    }
  }, []);

  // Initialize onboarding for new user
  const initializeOnboarding = useCallback(async () => {
    try {
      const response = await fetch('/api/onboarding/initialize', {
        method: 'POST'
      });

      if (response.ok) {
        await Promise.all([fetchProgress(), fetchTours(), fetchRecommendations()]);
        return true;
      } else {
        throw new Error('Failed to initialize onboarding');
      }
    } catch (err) {
      logger.error('Failed to initialize onboarding', err);
      setError('Failed to initialize onboarding');
      return false;
    }
  }, [fetchProgress, fetchTours, fetchRecommendations]);

  // Load all onboarding data
  const loadOnboardingData = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      await Promise.all([
        fetchProgress(),
        fetchTours(),
        fetchRecommendations()
      ]);
    } catch (err) {
      logger.error('Failed to load onboarding data', err);
      setError('Failed to load onboarding data');
    } finally {
      setLoading(false);
    }
  }, [fetchProgress, fetchTours, fetchRecommendations]);

  // Check if onboarding is complete
  const isOnboardingComplete = progress?.progressPercentage === 100;

  // Get current step
  const getCurrentStep = () => progress?.currentStep;

  // Get next step
  const getNextStep = () => progress?.nextStep;

  // Get completion percentage
  const getCompletionPercentage = () => progress?.progressPercentage || 0;

  // Get available tours count
  const getAvailableToursCount = () => tours.length;

  // Get active recommendations count
  const getActiveRecommendationsCount = () => 
    recommendations.filter(rec => !rec.dismissed).length;

  // Check if user has completed a specific step
  const hasCompletedStep = useCallback((stepKey: string) => {
    return progress?.completedSteps.some(step => step.key === stepKey) || false;
  }, [progress]);

  // Check if user has completed a specific tour
  const hasCompletedTour = useCallback((tourId: string) => {
    // This would need to be tracked separately or included in the tours data
    return false;
  }, []);

  // Get recommendations by type
  const getRecommendationsByType = useCallback((type: string) => {
    return recommendations.filter(rec => rec.type === type && !rec.dismissed);
  }, [recommendations]);

  // Get high priority recommendations
  const getHighPriorityRecommendations = useCallback(() => {
    return recommendations.filter(rec => rec.priority >= 4 && !rec.dismissed);
  }, [recommendations]);

  // Load data on mount
  useEffect(() => {
    loadOnboardingData();
  }, [loadOnboardingData]);

  return {
    // Data
    progress,
    tours,
    recommendations,
    loading,
    error,

    // Actions
    completeStep,
    completeTour,
    dismissRecommendation,
    initializeOnboarding,
    loadOnboardingData,

    // Computed values
    isOnboardingComplete,
    getCurrentStep,
    getNextStep,
    getCompletionPercentage,
    getAvailableToursCount,
    getActiveRecommendationsCount,
    hasCompletedStep,
    hasCompletedTour,
    getRecommendationsByType,
    getHighPriorityRecommendations
  };
}
