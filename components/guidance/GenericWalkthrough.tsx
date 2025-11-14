/**
 * Generic Walkthrough Component
 * 
 * Advanced walkthrough with validation and theme support
 */

'use client';

import React, { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { ChevronLeft, ChevronRight, X, CheckCircle } from 'lucide-react';

export interface WalkthroughStep {
  id: string;
  title: string;
  description: string;
  target?: string;
  position?: 'top' | 'bottom' | 'left' | 'right';
  action?: {
    label: string;
    onClick: () => void;
  };
  skipable?: boolean;
}

export interface GenericWalkthroughProps {
  steps: WalkthroughStep[];
  open?: boolean;
  defaultOpen?: boolean;
  disabled?: boolean;
  showProgress?: boolean;
  showSkip?: boolean;
  showPrevious?: boolean;
  showNext?: boolean;
  showFinish?: boolean;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'primary' | 'success' | 'warning' | 'error';
  theme?: 'default' | 'primary' | 'success' | 'warning' | 'error';
  className?: string;
  onOpenChange?: (open: boolean) => void;
  onStepChange?: (step: WalkthroughStep, index: number) => void;
  onComplete?: () => void;
  onSkip?: () => void;
}

export default function GenericWalkthrough({
  steps = [],
  open,
  defaultOpen = false,
  disabled = false,
  showProgress = true,
  showSkip = true,
  showPrevious = true,
  showNext = true,
  showFinish = true,
  size = 'md',
  variant = 'default',
  theme = 'default',
  className,
  onOpenChange,
  onStepChange,
  onComplete,
  onSkip
}: GenericWalkthroughProps) {
  const [internalOpen, setInternalOpen] = useState(open !== undefined ? open : defaultOpen);
  const [currentStep, setCurrentStep] = useState(0);
  const [position, setPosition] = useState({ top: 0, left: 0 });

  const isOpen = open !== undefined ? open : internalOpen;
  const currentStepData = steps[currentStep];
  const isFirstStep = currentStep === 0;
  const isLastStep = currentStep === steps.length - 1;

  const sizeClasses = {
    sm: 'text-sm p-4',
    md: 'text-base p-6',
    lg: 'text-lg p-8'
  };

  const variantClasses = {
    default: 'bg-white border-gray-200',
    primary: 'bg-blue-50 border-blue-200',
    success: 'bg-green-50 border-green-200',
    warning: 'bg-yellow-50 border-yellow-200',
    error: 'bg-red-50 border-red-200'
  };

  const handleOpen = () => {
    if (disabled) return;
    setInternalOpen(true);
    onOpenChange?.(true);
  };

  const handleClose = () => {
    setInternalOpen(false);
    onOpenChange?.(false);
  };

  const handleNext = () => {
    if (isLastStep) {
      handleComplete();
    } else {
      const nextStep = currentStep + 1;
      setCurrentStep(nextStep);
      onStepChange?.(steps[nextStep], nextStep);
    }
  };

  const handlePrevious = () => {
    if (!isFirstStep) {
      const prevStep = currentStep - 1;
      setCurrentStep(prevStep);
      onStepChange?.(steps[prevStep], prevStep);
    }
  };

  const handleComplete = () => {
    handleClose();
    onComplete?.();
  };

  const handleSkip = () => {
    handleClose();
    onSkip?.();
  };

  const updatePosition = () => {
    if (!currentStepData?.target) return;
    
    const targetElement = document.querySelector(currentStepData.target);
    if (!targetElement) return;

    const rect = targetElement.getBoundingClientRect();
    const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
    const scrollLeft = window.pageXOffset || document.documentElement.scrollLeft;

    let top = rect.bottom + scrollTop + 10;
    let left = rect.left + scrollLeft;

    // Adjust position based on step position
    switch (currentStepData.position) {
      case 'top':
        top = rect.top + scrollTop - 10;
        break;
      case 'bottom':
        top = rect.bottom + scrollTop + 10;
        break;
      case 'left':
        left = rect.left + scrollLeft - 10;
        top = rect.top + scrollTop;
        break;
      case 'right':
        left = rect.right + scrollLeft + 10;
        top = rect.top + scrollTop;
        break;
    }

    setPosition({ top, left });
  };

  useEffect(() => {
    if (isOpen && currentStepData) {
      updatePosition();
    }
  }, [isOpen, currentStep, currentStepData]);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }

    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  if (!isOpen || !currentStepData) return null;

  return (
    <div className="fixed inset-0 z-50">
      {/* Overlay */}
      <div className="absolute inset-0 bg-black bg-opacity-50" />

      {/* Walkthrough Step */}
      <div
        className={cn(
          'absolute z-10 max-w-sm rounded-lg border shadow-xl',
          sizeClasses[size],
          variantClasses[theme],
          className
        )}
        style={{
          top: `${position.top}px`,
          left: `${position.left}px`
        }}
      >
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <h3 className="font-semibold text-gray-900">
              {currentStepData.title}
            </h3>
            {showProgress && (
              <div className="text-sm text-gray-500 mt-1">
                Step {currentStep + 1} of {steps.length}
              </div>
            )}
          </div>
          {showSkip && (
            <button
              onClick={handleSkip}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Content */}
        <div className="mb-6">
          <p className="text-gray-700">
            {currentStepData.description}
          </p>
        </div>

        {/* Action */}
        {currentStepData.action && (
          <div className="mb-6">
            <button
              onClick={currentStepData.action.onClick}
              className="w-full px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition-colors"
            >
              {currentStepData.action.label}
            </button>
          </div>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between">
          {/* Previous Button */}
          {showPrevious && !isFirstStep && (
            <button
              onClick={handlePrevious}
              className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
            >
              <ChevronLeft className="h-4 w-4" />
              Previous
            </button>
          )}

          {/* Spacer */}
          <div className="flex-1" />

          {/* Next/Finish Button */}
          {showNext && !isLastStep && (
            <button
              onClick={handleNext}
              className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition-colors"
            >
              Next
              <ChevronRight className="h-4 w-4" />
            </button>
          )}

          {showFinish && isLastStep && (
            <button
              onClick={handleComplete}
              className="flex items-center gap-2 px-4 py-2 bg-green-500 text-white rounded-md hover:bg-green-600 transition-colors"
            >
              <CheckCircle className="h-4 w-4" />
              Finish
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
