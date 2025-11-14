/**
 * Reusable Modal Wizard Component
 * 
 * A flexible, multi-step modal wizard for forms and onboarding flows
 * Supports custom steps, validation, progress tracking, and theme integration
 */

'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { Badge } from '@/components/common/Badge';
import { Progress } from '@/components/common/Progress';
import { 
  X, 
  ChevronLeft, 
  ChevronRight, 
  CheckCircle, 
  AlertCircle,
  Loader2,
  ArrowRight,
  ArrowLeft,
  RotateCcw
} from 'lucide-react';
import { cn } from '@/lib/utils';

// Types
export interface WizardStep {
  id: string;
  title: string;
  description?: string;
  icon?: React.ComponentType<{ className?: string }>;
  component: React.ComponentType<WizardStepProps>;
  validation?: (data: any) => Promise<boolean> | boolean;
  isOptional?: boolean;
  isCompleted?: boolean;
  isDisabled?: boolean;
}

export interface WizardStepProps {
  data: any;
  setData: (data: any) => void;
  onNext: () => void;
  onPrevious: () => void;
  onComplete: () => void;
  onSkip: () => void;
  isFirstStep: boolean;
  isLastStep: boolean;
  currentStep: number;
  totalSteps: number;
  isLoading: boolean;
  errors: Record<string, string>;
  setErrors: (errors: Record<string, string>) => void;
}

export interface ModalWizardProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  steps: WizardStep[];
  initialData?: any;
  onComplete?: (data: any) => void;
  onCancel?: () => void;
  onStepChange?: (stepIndex: number, data: any) => void;
  showProgress?: boolean;
  showStepNumbers?: boolean;
  allowSkip?: boolean;
  allowBack?: boolean;
  closeOnComplete?: boolean;
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
  theme?: 'default' | 'minimal' | 'card' | 'onboarding';
}

// Main Modal Wizard Component
export function ModalWizard({
  isOpen,
  onClose,
  title,
  description,
  steps,
  initialData = {},
  onComplete,
  onCancel,
  onStepChange,
  showProgress = true,
  showStepNumbers = true,
  allowSkip = false,
  allowBack = true,
  closeOnComplete = true,
  className,
  size = 'lg',
  theme = 'default'
}: ModalWizardProps) {
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [data, setData] = useState(initialData);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [completedSteps, setCompletedSteps] = useState<Set<number>>(new Set());

  const currentStep = steps[currentStepIndex];
  const isFirstStep = currentStepIndex === 0;
  const isLastStep = currentStepIndex === steps.length - 1;
  const progress = ((currentStepIndex + 1) / steps.length) * 100;

  // Reset state when modal opens/closes
  useEffect(() => {
    if (isOpen) {
      setCurrentStepIndex(0);
      setData(initialData);
      setErrors({});
      setCompletedSteps(new Set());
    }
  }, [isOpen, initialData]);

  // Handle step validation
  const validateCurrentStep = useCallback(async (): Promise<boolean> => {
    if (!currentStep.validation) return true;
    
    setIsLoading(true);
    try {
      const isValid = await currentStep.validation(data);
      if (!isValid) {
        setErrors({ general: 'Please complete all required fields' });
      }
      return isValid;
    } catch (error) {
      setErrors({ general: 'Validation failed. Please try again.' });
      return false;
    } finally {
      setIsLoading(false);
    }
  }, [currentStep, data]);

  // Navigation handlers
  const handleNext = useCallback(async () => {
    const isValid = await validateCurrentStep();
    if (!isValid) return;

    setCompletedSteps(prev => new Set([...prev, currentStepIndex]));
    setErrors({});

    if (isLastStep) {
      setIsLoading(true);
      try {
        await onComplete?.(data);
        if (closeOnComplete) {
          onClose();
        }
      } catch (error) {
        setErrors({ general: 'Failed to complete. Please try again.' });
      } finally {
        setIsLoading(false);
      }
    } else {
      const nextIndex = currentStepIndex + 1;
      setCurrentStepIndex(nextIndex);
      onStepChange?.(nextIndex, data);
    }
  }, [currentStepIndex, isLastStep, validateCurrentStep, data, onComplete, onClose, closeOnComplete, onStepChange]);

  const handlePrevious = useCallback(() => {
    if (currentStepIndex > 0) {
      const prevIndex = currentStepIndex - 1;
      setCurrentStepIndex(prevIndex);
      onStepChange?.(prevIndex, data);
      setErrors({});
    }
  }, [currentStepIndex, onStepChange, data]);

  const handleSkip = useCallback(() => {
    if (isLastStep) {
      handleNext();
    } else {
      const nextIndex = currentStepIndex + 1;
      setCurrentStepIndex(nextIndex);
      onStepChange?.(nextIndex, data);
      setErrors({});
    }
  }, [currentStepIndex, isLastStep, handleNext, onStepChange, data]);

  const handleCancel = useCallback(() => {
    onCancel?.();
    onClose();
  }, [onCancel, onClose]);

  // Render step component
  const StepComponent = currentStep.component;

  // Size classes
  const sizeClasses = {
    sm: 'max-w-md',
    md: 'max-w-lg',
    lg: 'max-w-2xl',
    xl: 'max-w-4xl',
    full: 'max-w-7xl'
  };

  // Theme classes
  const themeClasses = {
    default: 'bg-background border-border',
    minimal: 'bg-transparent border-0 shadow-none',
    card: 'bg-card border-border shadow-lg',
    onboarding: 'bg-gradient-to-br from-background to-muted/20 border-border'
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={handleCancel}
      />
      
      {/* Modal */}
      <div className={cn(
        'relative w-full rounded-lg border shadow-xl',
        sizeClasses[size],
        themeClasses[theme],
        className
      )}>
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-border">
          <div className="flex-1">
            <h2 className="text-xl font-semibold text-foreground">{title}</h2>
            {description && (
              <p className="text-sm text-muted-foreground mt-1">{description}</p>
            )}
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleCancel}
            className="h-8 w-8 p-0"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>

        {/* Progress Bar */}
        {showProgress && (
          <div className="px-6 py-4 border-b border-border">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-foreground">
                Step {currentStepIndex + 1} of {steps.length}
              </span>
              <span className="text-sm text-muted-foreground">
                {Math.round(progress)}% Complete
              </span>
            </div>
            <Progress value={progress} className="h-2" />
          </div>
        )}

        {/* Step Navigation */}
        <div className="px-6 py-4 border-b border-border">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              {currentStep.icon && (
                <currentStep.icon className="h-5 w-5 text-primary" />
              )}
              <div>
                <h3 className="font-medium text-foreground">{currentStep.title}</h3>
                {currentStep.description && (
                  <p className="text-sm text-muted-foreground">{currentStep.description}</p>
                )}
              </div>
            </div>
            
            {showStepNumbers && (
              <div className="flex items-center space-x-1">
                {steps.map((_, index) => (
                  <div
                    key={index}
                    className={cn(
                      'w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium transition-colors',
                      index === currentStepIndex
                        ? 'bg-primary text-primary-foreground'
                        : completedSteps.has(index)
                        ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                        : 'bg-muted text-muted-foreground'
                    )}
                  >
                    {completedSteps.has(index) ? (
                      <CheckCircle className="h-4 w-4" />
                    ) : (
                      index + 1
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Step Content */}
        <div className="p-6">
          {errors.general && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md dark:bg-red-900/20 dark:border-red-800">
              <div className="flex items-center">
                <AlertCircle className="h-4 w-4 text-red-600 dark:text-red-400 mr-2" />
                <span className="text-sm text-red-600 dark:text-red-400">
                  {errors.general}
                </span>
              </div>
            </div>
          )}

          <StepComponent
            data={data}
            setData={setData}
            onNext={handleNext}
            onPrevious={handlePrevious}
            onComplete={handleNext}
            onSkip={handleSkip}
            isFirstStep={isFirstStep}
            isLastStep={isLastStep}
            currentStep={currentStepIndex + 1}
            totalSteps={steps.length}
            isLoading={isLoading}
            errors={errors}
            setErrors={setErrors}
          />
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between p-6 border-t border-border bg-muted/20">
          <div className="flex items-center space-x-2">
            {allowBack && !isFirstStep && (
              <Button
                variant="outline"
                onClick={handlePrevious}
                disabled={isLoading}
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Previous
              </Button>
            )}
            
            {allowSkip && currentStep.isOptional && (
              <Button
                variant="ghost"
                onClick={handleSkip}
                disabled={isLoading}
              >
                Skip
              </Button>
            )}
          </div>

          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              onClick={handleCancel}
              disabled={isLoading}
            >
              Cancel
            </Button>
            
            <Button
              onClick={handleNext}
              disabled={isLoading || currentStep.isDisabled}
            >
              {isLoading ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : isLastStep ? (
                <CheckCircle className="h-4 w-4 mr-2" />
              ) : (
                <ArrowRight className="h-4 w-4 mr-2" />
              )}
              {isLastStep ? 'Complete' : 'Next'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

// Hook for managing wizard state
export function useWizard(initialSteps: WizardStep[], initialData: any = {}) {
  const [isOpen, setIsOpen] = useState(false);
  const [steps, setSteps] = useState(initialSteps);
  const [data, setData] = useState(initialData);

  const openWizard = useCallback((customData?: any) => {
    if (customData) {
      setData(customData);
    }
    setIsOpen(true);
  }, []);

  const closeWizard = useCallback(() => {
    setIsOpen(false);
  }, []);

  const updateStep = useCallback((stepId: string, updates: Partial<WizardStep>) => {
    setSteps(prev => prev.map(step => 
      step.id === stepId ? { ...step, ...updates } : step
    ));
  }, []);

  const addStep = useCallback((step: WizardStep, index?: number) => {
    setSteps(prev => {
      if (index !== undefined) {
        const newSteps = [...prev];
        newSteps.splice(index, 0, step);
        return newSteps;
      }
      return [...prev, step];
    });
  }, []);

  const removeStep = useCallback((stepId: string) => {
    setSteps(prev => prev.filter(step => step.id !== stepId));
  }, []);

  return {
    isOpen,
    steps,
    data,
    setData,
    openWizard,
    closeWizard,
    updateStep,
    addStep,
    removeStep
  };
}

// Pre-built step components for common use cases
export const CommonWizardSteps = {
  // Welcome step
  Welcome: ({ onNext, title, description, icon }: any) => (
    <div className="text-center py-8">
      {icon && <div className="text-6xl mb-4">{icon}</div>}
      <h3 className="text-2xl font-bold text-foreground mb-4">{title}</h3>
      <p className="text-muted-foreground mb-8">{description}</p>
      <Button onClick={onNext} size="lg">
        Get Started
        <ArrowRight className="h-4 w-4 ml-2" />
      </Button>
    </div>
  ),

  // Form step
  Form: ({ children, onNext, onPrevious, isFirstStep, isLastStep }: any) => (
    <div className="space-y-6">
      {children}
      <div className="flex justify-end space-x-2">
        {!isFirstStep && (
          <Button variant="outline" onClick={onPrevious}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Previous
          </Button>
        )}
        <Button onClick={onNext}>
          {isLastStep ? 'Complete' : 'Next'}
          {!isLastStep && <ArrowRight className="h-4 w-4 ml-2" />}
        </Button>
      </div>
    </div>
  ),

  // Confirmation step
  Confirmation: ({ data, onComplete, onPrevious }: any) => (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-foreground">Review Your Information</h3>
      <div className="bg-muted/50 rounded-lg p-4 space-y-2">
        {Object.entries(data).map(([key, value]) => (
          <div key={key} className="flex justify-between">
            <span className="font-medium text-foreground capitalize">
              {key.replace(/([A-Z])/g, ' $1').trim()}:
            </span>
            <span className="text-muted-foreground">{String(value)}</span>
          </div>
        ))}
      </div>
      <div className="flex justify-between">
        <Button variant="outline" onClick={onPrevious}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </Button>
        <Button onClick={onComplete}>
          <CheckCircle className="h-4 w-4 mr-2" />
          Confirm & Complete
        </Button>
      </div>
    </div>
  )
};

export default ModalWizard;
