/**
 * Generic Tutorial Component
 * 
 * Advanced tutorial with validation and theme support
 */

'use client';

import React, { useState } from 'react';
import { cn } from '@/lib/utils';
import { Play, Pause, RotateCcw, SkipForward, SkipBack } from 'lucide-react';

export interface TutorialStep {
  id: string;
  title: string;
  description: string;
  content: React.ReactNode;
  duration?: number;
  autoPlay?: boolean;
}

export interface GenericTutorialProps {
  steps: TutorialStep[];
  open?: boolean;
  defaultOpen?: boolean;
  disabled?: boolean;
  showProgress?: boolean;
  showControls?: boolean;
  showSkip?: boolean;
  showPrevious?: boolean;
  showNext?: boolean;
  showFinish?: boolean;
  autoPlay?: boolean;
  loop?: boolean;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'primary' | 'success' | 'warning' | 'error';
  theme?: 'default' | 'primary' | 'success' | 'warning' | 'error';
  className?: string;
  onOpenChange?: (open: boolean) => void;
  onStepChange?: (step: TutorialStep, index: number) => void;
  onComplete?: () => void;
  onSkip?: () => void;
}

export default function GenericTutorial({
  steps = [],
  open,
  defaultOpen = false,
  disabled = false,
  showProgress = true,
  showControls = true,
  showSkip = true,
  showPrevious = true,
  showNext = true,
  showFinish = true,
  autoPlay = false,
  loop = false,
  size = 'md',
  variant = 'default',
  theme = 'default',
  className,
  onOpenChange,
  onStepChange,
  onComplete,
  onSkip
}: GenericTutorialProps) {
  const [internalOpen, setInternalOpen] = useState(open !== undefined ? open : defaultOpen);
  const [currentStep, setCurrentStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(autoPlay);
  const [progress, setProgress] = useState(0);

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
      if (loop) {
        setCurrentStep(0);
        onStepChange?.(steps[0], 0);
      } else {
        handleComplete();
      }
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

  const handlePlayPause = () => {
    setIsPlaying(!isPlaying);
  };

  const handleRestart = () => {
    setCurrentStep(0);
    setProgress(0);
    onStepChange?.(steps[0], 0);
  };

  if (!isOpen || !currentStepData) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Overlay */}
      <div
        className="absolute inset-0 bg-black bg-opacity-50"
        onClick={handleClose}
      />

      {/* Tutorial Step */}
      <div
        className={cn(
          'relative w-full max-w-4xl rounded-lg border shadow-xl',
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
          <p className="text-gray-700 text-lg leading-relaxed mb-6">
            {currentStepData.description}
          </p>
          
          {/* Step Content */}
          <div className="bg-gray-50 rounded-lg p-6">
            {currentStepData.content}
          </div>
        </div>

        {/* Controls */}
        {showControls && (
          <div className="flex items-center justify-center gap-4 mb-8">
            <button
              onClick={handleRestart}
              className="p-2 text-gray-600 hover:text-gray-800 transition-colors"
              title="Restart"
            >
              <RotateCcw className="h-5 w-5" />
            </button>
            
            <button
              onClick={handlePrevious}
              disabled={isFirstStep}
              className="p-2 text-gray-600 hover:text-gray-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              title="Previous"
            >
              <SkipBack className="h-5 w-5" />
            </button>
            
            <button
              onClick={handlePlayPause}
              className="p-2 text-blue-600 hover:text-blue-800 transition-colors"
              title={isPlaying ? 'Pause' : 'Play'}
            >
              {isPlaying ? (
                <Pause className="h-5 w-5" />
              ) : (
                <Play className="h-5 w-5" />
              )}
            </button>
            
            <button
              onClick={handleNext}
              className="p-2 text-gray-600 hover:text-gray-800 transition-colors"
              title="Next"
            >
              <SkipForward className="h-5 w-5" />
            </button>
          </div>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between">
          {/* Previous Button */}
          {showPrevious && !isFirstStep && (
            <button
              onClick={handlePrevious}
              className="px-6 py-3 text-gray-600 hover:text-gray-800 transition-colors"
            >
              Previous
            </button>
          )}

          {/* Spacer */}
          <div className="flex-1" />

          {/* Next/Finish Button */}
          {showNext && !isLastStep && (
            <button
              onClick={handleNext}
              className="px-6 py-3 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition-colors font-medium"
            >
              Next
            </button>
          )}

          {showFinish && isLastStep && (
            <button
              onClick={handleComplete}
              className="px-6 py-3 bg-green-500 text-white rounded-md hover:bg-green-600 transition-colors font-medium"
            >
              Complete
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
