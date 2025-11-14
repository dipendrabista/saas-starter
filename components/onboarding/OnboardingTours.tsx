'use client';

import { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { Badge } from '@/components/common/Badge';
import { X, Play, SkipForward, ChevronLeft, ChevronRight } from 'lucide-react';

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

interface TourStep {
  id: string;
  name: string;
  target: string;
  content: string;
  position: 'top' | 'bottom' | 'left' | 'right';
}

export function OnboardingTours() {
  const [tours, setTours] = useState<OnboardingTour[]>([]);
  const [currentTour, setCurrentTour] = useState<OnboardingTour | null>(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [isActive, setIsActive] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showTourModal, setShowTourModal] = useState(false);
  
  const tourSteps = useRef<TourStep[]>([]);
  const targetElement = useRef<HTMLElement | null>(null);

  useEffect(() => {
    fetchTours();
  }, []);

  useEffect(() => {
    if (isActive && currentTour) {
      startTour();
    }
  }, [isActive, currentTour]);

  const fetchTours = async () => {
    try {
      const response = await fetch('/api/onboarding/tours');
      if (response.ok) {
        const data = await response.json();
        setTours(data.tours);
      }
    } catch (error) {
      console.error('Failed to fetch tours:', error);
    } finally {
      setLoading(false);
    }
  };

  const startTour = async (tour?: OnboardingTour) => {
    if (tour) {
      setCurrentTour(tour);
    }

    if (!currentTour && !tour) return;

    const tourToUse = tour || currentTour;
    if (!tourToUse) return;

    // Parse tour steps from content (assuming JSON format)
    try {
      const steps = JSON.parse(tourToUse.content);
      tourSteps.current = steps;
      setCurrentStep(0);
      setIsActive(true);
      setShowTourModal(true);
      highlightTarget();
    } catch (error) {
      console.error('Failed to parse tour steps:', error);
    }
  };

  const highlightTarget = () => {
    if (tourSteps.current.length === 0) return;

    const step = tourSteps.current[currentStep];
    const element = document.querySelector(step.target) as HTMLElement;
    
    if (element) {
      targetElement.current = element;
      element.scrollIntoView({ behavior: 'smooth', block: 'center' });
      
      // Add highlight effect
      element.style.outline = '2px solid #3b82f6';
      element.style.outlineOffset = '4px';
      element.style.borderRadius = '4px';
    }
  };

  const nextStep = () => {
    if (currentStep < tourSteps.current.length - 1) {
      setCurrentStep(currentStep + 1);
      highlightTarget();
    } else {
      completeTour();
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
      highlightTarget();
    }
  };

  const skipTour = async () => {
    if (currentTour) {
      try {
        await fetch('/api/onboarding/tours', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ tourId: currentTour.id, skipped: true })
        });
      } catch (error) {
        console.error('Failed to skip tour:', error);
      }
    }
    endTour();
  };

  const completeTour = async () => {
    if (currentTour) {
      try {
        await fetch('/api/onboarding/tours', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ tourId: currentTour.id, skipped: false })
        });
      } catch (error) {
        console.error('Failed to complete tour:', error);
      }
    }
    endTour();
  };

  const endTour = () => {
    setIsActive(false);
    setShowTourModal(false);
    setCurrentTour(null);
    setCurrentStep(0);
    
    // Remove highlight
    if (targetElement.current) {
      targetElement.current.style.outline = '';
      targetElement.current.style.outlineOffset = '';
      targetElement.current.style.borderRadius = '';
    }
    
    targetElement.current = null;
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

  if (tours.length === 0) {
    return (
      <Card>
        <CardContent className="p-6 text-center">
          <p className="text-gray-500">No tours available at the moment.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>Feature Tours</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {tours.map((tour) => (
            <div key={tour.id} className="flex items-center justify-between p-4 border rounded-lg">
              <div className="flex-1">
                <h3 className="font-medium">{tour.name}</h3>
                {tour.description && (
                  <p className="text-sm text-gray-600 mt-1">{tour.description}</p>
                )}
                <div className="flex items-center gap-2 mt-2">
                  <Badge variant="outline" className="text-xs">
                    Step {tour.order}
                  </Badge>
                  <Badge variant="secondary" className="text-xs">
                    {tour.position}
                  </Badge>
                </div>
              </div>
              <Button
                size="sm"
                onClick={() => startTour(tour)}
                className="ml-4"
              >
                <Play className="h-4 w-4 mr-1" />
                Start Tour
              </Button>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Tour Modal */}
      {showTourModal && currentTour && tourSteps.current.length > 0 && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold">
                  {currentTour.name}
                </h3>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={skipTour}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>

              <div className="mb-6">
                <p className="text-gray-700">
                  {tourSteps.current[currentStep]?.content}
                </p>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={prevStep}
                    disabled={currentStep === 0}
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  <span className="text-sm text-gray-600">
                    {currentStep + 1} of {tourSteps.current.length}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={skipTour}
                  >
                    <SkipForward className="h-4 w-4 mr-1" />
                    Skip
                  </Button>
                  <Button
                    size="sm"
                    onClick={nextStep}
                  >
                    {currentStep === tourSteps.current.length - 1 ? 'Finish' : 'Next'}
                    <ChevronRight className="h-4 w-4 ml-1" />
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
