/**
 * Generic Onboarding Component
 * 
 * Advanced onboarding with validation and theme support
 */

'use client';

import React, { useState } from 'react';
import { cn } from '@/lib/utils';
import { CheckCircle, ArrowRight, ArrowLeft } from 'lucide-react';

export interface OnboardingStep {
  id: string;
  title: string;
  description: string;
  image?: string;
  icon?: React.ReactNode;
  action?: {
    label: string;
    onClick: () => void;
  };
  skipable?: boolean;
}

export interface GenericOnboardingProps {
  steps: OnboardingStep[];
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
  onStepChange?: (step: OnboardingStep, index: number) => void;
  onComplete?: () => void;
  onSkip?: () => void;
}

export default function GenericOnboarding({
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
}: GenericOnboardingProps) {
  const [internalOpen, setInternalOpen] = useState(open !== undefined ? open : defaultOpen);
  const [currentStep, setCurrentStep] = useState(0);

  const isOpen = open !== undefined ? open : internalOpen;
  const currentStepData = steps[currentStep];
  const isFirstStep = currentStep === 0;
  const isLastStep = currentStep === steps.length - 1;

  const sizeClasses = {
    sm: 'text-sm p-6',
    md: 'text-base p-8',
    lg: 'text-lg p-12'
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

  if (!isOpen || !currentStepData) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Overlay */}
      <div
        className="absolute inset-0 bg-black bg-opacity-50"
        onClick={handleClose}
      />

      {/* Onboarding Step */}
      <div
        className={cn(
          'relative w-full max-w-2xl rounded-lg border shadow-xl',
          sizeClasses[size],
          variantClasses[theme],
          className
        )}
      >
        {/* Header */}
        <div className="flex items-start justify-between mb-6">
          <div className="flex-1">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              {currentStepData.title}
            </h2>
            {showProgress && (
              <div className="text-sm text-gray-500">
                Step {currentStep + 1} of {steps.length}
              </div>
            )}
          </div>
          {showSkip && (
            <button
              onClick={handleSkip}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              Skip
            </button>
          )}
        </div>

        {/* Content */}
        <div className="mb-8">
          {/* Image */}
          {currentStepData.image && (
            <div className="mb-6">
              <img
                src={currentStepData.image}
                alt={currentStepData.title}
                className="w-full h-48 object-cover rounded-lg"
              />
            </div>
          )}

          {/* Icon */}
          {currentStepData.icon && !currentStepData.image && (
            <div className="flex justify-center mb-6">
              <div className="h-16 w-16 text-blue-500">
                {currentStepData.icon}
              </div>
            </div>
          )}

          {/* Description */}
          <p className="text-gray-700 text-lg leading-relaxed">
            {currentStepData.description}
          </p>
        </div>

        {/* Action */}
        {currentStepData.action && (
          <div className="mb-8">
            <button
              onClick={currentStepData.action.onClick}
              className="w-full px-6 py-3 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition-colors font-medium"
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
              className="flex items-center gap-2 px-6 py-3 text-gray-600 hover:text-gray-800 transition-colors"
            >
              <ArrowLeft className="h-4 w-4" />
              Previous
            </button>
          )}

          {/* Spacer */}
          <div className="flex-1" />

          {/* Next/Finish Button */}
          {showNext && !isLastStep && (
            <button
              onClick={handleNext}
              className="flex items-center gap-2 px-6 py-3 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition-colors font-medium"
            >
              Next
              <ArrowRight className="h-4 w-4" />
            </button>
          )}

          {showFinish && isLastStep && (
            <button
              onClick={handleComplete}
              className="flex items-center gap-2 px-6 py-3 bg-green-500 text-white rounded-md hover:bg-green-600 transition-colors font-medium"
            >
              <CheckCircle className="h-4 w-4" />
              Get Started
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
