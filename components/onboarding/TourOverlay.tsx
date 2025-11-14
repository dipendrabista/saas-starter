'use client';

import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/common/Button';
import { Card, CardContent } from '@/components/common/Card';
import { X, ChevronLeft, ChevronRight, SkipForward } from 'lucide-react';

interface TourStep {
  id: string;
  target: string;
  content: string;
  position: 'top' | 'bottom' | 'left' | 'right';
  title?: string;
}

interface TourOverlayProps {
  isActive: boolean;
  steps: TourStep[];
  currentStep: number;
  onNext: () => void;
  onPrev: () => void;
  onSkip: () => void;
  onClose: () => void;
}

export function TourOverlay({
  isActive,
  steps,
  currentStep,
  onNext,
  onPrev,
  onSkip,
  onClose
}: TourOverlayProps) {
  const [highlightedElement, setHighlightedElement] = useState<HTMLElement | null>(null);
  const [overlayPosition, setOverlayPosition] = useState({ top: 0, left: 0, width: 0, height: 0 });
  const overlayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isActive && steps.length > 0) {
      highlightCurrentStep();
    }
  }, [isActive, currentStep, steps]);

  const highlightCurrentStep = () => {
    const step = steps[currentStep];
    if (!step) return;

    const element = document.querySelector(step.target) as HTMLElement;
    if (!element) return;

    // Remove previous highlight
    if (highlightedElement) {
      highlightedElement.style.outline = '';
      highlightedElement.style.outlineOffset = '';
      highlightedElement.style.borderRadius = '';
    }

    // Highlight current element
    element.style.outline = '2px solid #3b82f6';
    element.style.outlineOffset = '4px';
    element.style.borderRadius = '4px';
    setHighlightedElement(element);

    // Calculate overlay position
    const rect = element.getBoundingClientRect();
    const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
    const scrollLeft = window.pageXOffset || document.documentElement.scrollLeft;

    setOverlayPosition({
      top: rect.top + scrollTop,
      left: rect.left + scrollLeft,
      width: rect.width,
      height: rect.height
    });

    // Scroll element into view
    element.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const getTooltipPosition = () => {
    if (!highlightedElement) return { top: 0, left: 0 };

    const rect = highlightedElement.getBoundingClientRect();
    const step = steps[currentStep];
    const tooltipOffset = 20;

    switch (step.position) {
      case 'top':
        return {
          top: rect.top - tooltipOffset,
          left: rect.left + rect.width / 2,
          transform: 'translateX(-50%) translateY(-100%)'
        };
      case 'bottom':
        return {
          top: rect.bottom + tooltipOffset,
          left: rect.left + rect.width / 2,
          transform: 'translateX(-50%)'
        };
      case 'left':
        return {
          top: rect.top + rect.height / 2,
          left: rect.left - tooltipOffset,
          transform: 'translateX(-100%) translateY(-50%)'
        };
      case 'right':
        return {
          top: rect.top + rect.height / 2,
          left: rect.right + tooltipOffset,
          transform: 'translateY(-50%)'
        };
      default:
        return {
          top: rect.bottom + tooltipOffset,
          left: rect.left + rect.width / 2,
          transform: 'translateX(-50%)'
        };
    }
  };

  const cleanup = () => {
    if (highlightedElement) {
      highlightedElement.style.outline = '';
      highlightedElement.style.outlineOffset = '';
      highlightedElement.style.borderRadius = '';
      setHighlightedElement(null);
    }
  };

  useEffect(() => {
    return cleanup;
  }, []);

  if (!isActive || steps.length === 0) {
    return null;
  }

  const step = steps[currentStep];
  const tooltipPosition = getTooltipPosition();
  const isFirstStep = currentStep === 0;
  const isLastStep = currentStep === steps.length - 1;

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 z-40 bg-black bg-opacity-50" />
      
      {/* Highlighted element overlay */}
      <div
        ref={overlayRef}
        className="fixed z-50 pointer-events-none"
        style={{
          top: overlayPosition.top,
          left: overlayPosition.left,
          width: overlayPosition.width,
          height: overlayPosition.height,
          boxShadow: '0 0 0 9999px rgba(0, 0, 0, 0.5)'
        }}
      />

      {/* Tooltip */}
      <div
        className="fixed z-50 max-w-sm"
        style={{
          top: tooltipPosition.top,
          left: tooltipPosition.left,
          transform: tooltipPosition.transform
        }}
      >
        <Card className="shadow-xl">
          <CardContent className="p-4">
            <div className="flex items-start justify-between mb-3">
              <div className="flex-1">
                {step.title && (
                  <h3 className="font-semibold text-gray-900 mb-1">
                    {step.title}
                  </h3>
                )}
                <p className="text-sm text-gray-600">
                  {step.content}
                </p>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={onClose}
                className="ml-2 flex-shrink-0"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={onPrev}
                  disabled={isFirstStep}
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <span className="text-xs text-gray-500">
                  {currentStep + 1} of {steps.length}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={onSkip}
                >
                  <SkipForward className="h-4 w-4 mr-1" />
                  Skip
                </Button>
                <Button
                  size="sm"
                  onClick={onNext}
                >
                  {isLastStep ? 'Finish' : 'Next'}
                  <ChevronRight className="h-4 w-4 ml-1" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
