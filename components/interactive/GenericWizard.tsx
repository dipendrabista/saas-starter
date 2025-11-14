'use client';

import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Check, X, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface WizardStep {
  id: string;
  title: string;
  description?: string;
  content: React.ReactNode;
  isValid?: boolean;
  isOptional?: boolean;
  icon?: React.ReactNode;
  validation?: {
    required?: boolean;
    message?: string;
  };
}

export interface GenericWizardProps {
  steps: WizardStep[];
  currentStep?: number;
  onStepChange?: (step: number) => void;
  onComplete?: (data: any) => void;
  onCancel?: () => void;
  showProgress?: boolean;
  showStepNumbers?: boolean;
  showStepIcons?: boolean;
  allowSkip?: boolean;
  allowBack?: boolean;
  showCancel?: boolean;
  showFinish?: boolean;
  className?: string;
  headerClassName?: string;
  contentClassName?: string;
  footerClassName?: string;
}

export default function GenericWizard({
  steps,
  currentStep: controlledCurrentStep,
  onStepChange,
  onComplete,
  onCancel,
  showProgress = true,
  showStepNumbers = true,
  showStepIcons = true,
  allowSkip = false,
  allowBack = true,
  showCancel = true,
  showFinish = true,
  className,
  headerClassName,
  contentClassName,
  footerClassName
}: GenericWizardProps) {
  const [internalCurrentStep, setInternalCurrentStep] = useState(0);
  const [wizardData, setWizardData] = useState<any>({});
  
  const currentStep = controlledCurrentStep ?? internalCurrentStep;
  const isLastStep = currentStep === steps.length - 1;
  const isFirstStep = currentStep === 0;
  const currentStepData = steps[currentStep];
  
  const progress = ((currentStep + 1) / steps.length) * 100;

  const handleStepChange = (newStep: number) => {
    if (newStep >= 0 && newStep < steps.length) {
      if (controlledCurrentStep !== undefined) {
        onStepChange?.(newStep);
      } else {
        setInternalCurrentStep(newStep);
      }
    }
  };

  const handleNext = () => {
    if (isLastStep) {
      onComplete?.(wizardData);
    } else {
      handleStepChange(currentStep + 1);
    }
  };

  const handleBack = () => {
    if (!isFirstStep) {
      handleStepChange(currentStep - 1);
    }
  };

  const handleSkip = () => {
    if (allowSkip && !isLastStep) {
      handleStepChange(currentStep + 1);
    }
  };

  const handleCancel = () => {
    onCancel?.();
  };

  const canProceed = () => {
    const step = steps[currentStep];
    if (step.isOptional) return true;
    if (step.isValid !== undefined) return step.isValid;
    if (step.validation?.required) return false;
    return true;
  };

  const getStepStatus = (stepIndex: number) => {
    if (stepIndex < currentStep) return 'completed';
    if (stepIndex === currentStep) return 'current';
    return 'upcoming';
  };

  const getStepIcon = (step: WizardStep, stepIndex: number) => {
    const status = getStepStatus(stepIndex);
    
    if (showStepIcons && step.icon) {
      return step.icon;
    }
    
    switch (status) {
      case 'completed':
        return <Check className="h-5 w-5" />;
      case 'current':
        return showStepNumbers ? stepIndex + 1 : <AlertCircle className="h-5 w-5" />;
      case 'upcoming':
        return showStepNumbers ? stepIndex + 1 : null;
      default:
        return null;
    }
  };

  return (
    <div className={cn('w-full max-w-4xl mx-auto', className)}>
      {/* Header */}
      <div className={cn('mb-8', headerClassName)}>
        {/* Progress Bar */}
        {showProgress && (
          <div className="mb-6">
            <div className="flex justify-between text-sm text-gray-600 mb-2">
              <span>Step {currentStep + 1} of {steps.length}</span>
              <span>{Math.round(progress)}% Complete</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-primary h-2 rounded-full transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}

        {/* Step Indicators */}
        <div className="flex items-center justify-between">
          {steps.map((step, index) => {
            const status = getStepStatus(index);
            const isClickable = index <= currentStep || allowSkip;
            
            return (
              <div
                key={step.id}
                className={cn(
                  'flex flex-col items-center flex-1 relative',
                  index < steps.length - 1 && 'after:content-[""] after:absolute after:top-6 after:left-1/2 after:w-full after:h-0.5 after:bg-gray-200 after:-z-10'
                )}
              >
                <button
                  onClick={() => isClickable && handleStepChange(index)}
                  disabled={!isClickable}
                  className={cn(
                    'w-12 h-12 rounded-full flex items-center justify-center text-sm font-medium transition-all',
                    status === 'completed' && 'bg-green-500 text-white',
                    status === 'current' && 'bg-primary text-white ring-4 ring-primary/20',
                    status === 'upcoming' && 'bg-gray-200 text-gray-500',
                    isClickable && 'hover:scale-105 cursor-pointer',
                    !isClickable && 'cursor-not-allowed'
                  )}
                >
                  {getStepIcon(step, index)}
                </button>
                
                <div className="mt-2 text-center">
                  <h3 className={cn(
                    'text-sm font-medium',
                    status === 'current' && 'text-primary',
                    status === 'completed' && 'text-green-600',
                    status === 'upcoming' && 'text-gray-500'
                  )}>
                    {step.title}
                  </h3>
                  {step.description && (
                    <p className="text-xs text-gray-500 mt-1 max-w-24">
                      {step.description}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Content */}
      <div className={cn('mb-8', contentClassName)}>
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <div className="mb-4">
            <h2 className="text-2xl font-bold text-gray-900">
              {currentStepData.title}
            </h2>
            {currentStepData.description && (
              <p className="text-gray-600 mt-2">
                {currentStepData.description}
              </p>
            )}
          </div>
          
          <div className="min-h-64">
            {currentStepData.content}
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className={cn('flex items-center justify-between', footerClassName)}>
        <div className="flex items-center gap-2">
          {showCancel && (
            <button
              onClick={handleCancel}
              className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors flex items-center gap-2"
            >
              <X className="h-4 w-4" />
              Cancel
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          {allowBack && !isFirstStep && (
            <button
              onClick={handleBack}
              className="px-4 py-2 border border-gray-300 text-gray-700 hover:bg-gray-50 transition-colors flex items-center gap-2"
            >
              <ChevronLeft className="h-4 w-4" />
              Back
            </button>
          )}
          
          {allowSkip && !isLastStep && (
            <button
              onClick={handleSkip}
              className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
            >
              Skip
            </button>
          )}
          
          <button
            onClick={handleNext}
            disabled={!canProceed()}
            className={cn(
              'px-6 py-2 rounded-lg font-medium transition-colors flex items-center gap-2',
              canProceed()
                ? 'bg-primary text-white hover:bg-primary/90'
                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
            )}
          >
            {isLastStep ? (
              <>
                <Check className="h-4 w-4" />
                Finish
              </>
            ) : (
              <>
                Next
                <ChevronRight className="h-4 w-4" />
              </>
            )}
          </button>
        </div>
      </div>

      {/* Validation Messages */}
      {currentStepData.validation?.message && !canProceed() && (
        <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2">
          <AlertCircle className="h-4 w-4 text-red-500" />
          <span className="text-sm text-red-700">
            {currentStepData.validation.message}
          </span>
        </div>
      )}
    </div>
  );
}
