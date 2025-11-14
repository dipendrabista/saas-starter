/**
 * Generic Reusable Modal Wizard System
 * 
 * A comprehensive, production-ready modal wizard system that can be used
 * in any project. Built with TypeScript, React, and full customization support.
 * 
 * Features:
 * - Generic step components
 * - Database integration (optional)
 * - Theme support
 * - Validation system
 * - Progress tracking
 * - Multi-step navigation
 * - Customizable styling
 * - TypeScript support
 */

'use client';

import React, { useState, useEffect, useCallback, createContext, useContext, useMemo } from 'react';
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
  RotateCcw,
  Save,
  SkipForward
} from 'lucide-react';
import { cn } from '@/lib/utils';

// ============================================================================
// TYPES & INTERFACES
// ============================================================================

export interface WizardStep {
  id: string;
  title: string;
  description?: string;
  icon?: React.ComponentType<{ className?: string }> | string;
  component: React.ComponentType<WizardStepProps>;
  validation?: (data: any) => Promise<boolean> | boolean;
  isOptional?: boolean;
  isCompleted?: boolean;
  isDisabled?: boolean;
  metadata?: any;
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
  stepData?: any;
  setStepData?: (data: any) => void;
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
  theme?: 'default' | 'minimal' | 'card' | 'onboarding' | 'modern';
  autoSave?: boolean;
  autoSaveDelay?: number;
  onAutoSave?: (data: any) => void;
  persistData?: boolean;
  storageKey?: string;
}

export interface WizardContextType {
  currentStep: number;
  totalSteps: number;
  data: any;
  setData: (data: any) => void;
  errors: Record<string, string>;
  setErrors: (errors: Record<string, string>) => void;
  isLoading: boolean;
  setIsLoading: (loading: boolean) => void;
  goToStep: (step: number) => void;
  nextStep: () => void;
  previousStep: () => void;
  completeWizard: () => void;
  skipStep: () => void;
}

// ============================================================================
// CONTEXT
// ============================================================================

const WizardContext = createContext<WizardContextType | null>(null);

export const useWizard = () => {
  const context = useContext(WizardContext);
  if (!context) {
    throw new Error('useWizard must be used within a WizardProvider');
  }
  return context;
};

// ============================================================================
// GENERIC STEP COMPONENTS
// ============================================================================

export const GenericWizardSteps = {
  // Welcome Step
  Welcome: ({ 
    title = "Welcome!", 
    description, 
    icon: Icon = CheckCircle,
    onNext,
    buttonText = "Get Started",
    showIcon = true 
  }: any) => (
    <div className="text-center space-y-6">
      {showIcon && (
        <div className="flex justify-center">
          <div className="p-4 bg-primary/10 rounded-full">
            {typeof Icon === 'string' ? (
              <span className="text-4xl">{Icon}</span>
            ) : (
              <Icon className="h-12 w-12 text-primary" />
            )}
          </div>
        </div>
      )}
      <div>
        <h3 className="text-2xl font-bold text-foreground mb-2">{title}</h3>
        {description && (
          <p className="text-muted-foreground">{description}</p>
        )}
      </div>
      <Button onClick={onNext} size="lg" className="w-full">
        {buttonText}
        <ArrowRight className="h-4 w-4 ml-2" />
      </Button>
    </div>
  ),

  // Form Step
  Form: ({ 
    fields = [], 
    data, 
    setData, 
    onNext, 
    onPrevious, 
    isFirstStep,
    errors,
    setErrors,
    title,
    description 
  }: any) => {
    const handleFieldChange = (fieldName: string, value: any) => {
      setData({ ...data, [fieldName]: value });
      // Clear error when user starts typing
      if (errors[fieldName]) {
        setErrors({ ...errors, [fieldName]: '' });
      }
    };

    const validateForm = () => {
      const newErrors: Record<string, string> = {};
      fields.forEach((field: any) => {
        if (field.required && !data[field.name]) {
          newErrors[field.name] = `${field.label} is required`;
        }
        if (field.validation && data[field.name]) {
          const isValid = field.validation(data[field.name]);
          if (!isValid) {
            newErrors[field.name] = field.errorMessage || `${field.label} is invalid`;
          }
        }
      });
      setErrors(newErrors);
      return Object.keys(newErrors).length === 0;
    };

    const handleNext = () => {
      if (validateForm()) {
        onNext();
      }
    };

    return (
      <div className="space-y-6">
        {(title || description) && (
          <div className="text-center">
            {title && <h3 className="text-xl font-semibold text-foreground mb-2">{title}</h3>}
            {description && <p className="text-muted-foreground">{description}</p>}
          </div>
        )}
        
        <div className="space-y-4">
          {fields.map((field: any) => (
            <div key={field.name}>
              <label className="block text-sm font-medium text-foreground mb-2">
                {field.label} {field.required && <span className="text-red-500">*</span>}
              </label>
              
              {field.type === 'text' || field.type === 'email' || field.type === 'password' || field.type === 'tel' || field.type === 'url' ? (
                <input
                  type={field.type}
                  value={data[field.name] || ''}
                  onChange={(e) => handleFieldChange(field.name, e.target.value)}
                  placeholder={field.placeholder}
                  required={field.required}
                  className={cn(
                    "w-full px-3 py-2 border border-border rounded-md bg-background text-foreground",
                    "focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent",
                    errors[field.name] && "border-red-500"
                  )}
                />
              ) : field.type === 'textarea' ? (
                <textarea
                  value={data[field.name] || ''}
                  onChange={(e) => handleFieldChange(field.name, e.target.value)}
                  placeholder={field.placeholder}
                  rows={field.rows || 4}
                  required={field.required}
                  className={cn(
                    "w-full px-3 py-2 border border-border rounded-md bg-background text-foreground",
                    "focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent",
                    errors[field.name] && "border-red-500"
                  )}
                />
              ) : field.type === 'select' ? (
                <select
                  value={data[field.name] || ''}
                  onChange={(e) => handleFieldChange(field.name, e.target.value)}
                  required={field.required}
                  className={cn(
                    "w-full px-3 py-2 border border-border rounded-md bg-background text-foreground",
                    "focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent",
                    errors[field.name] && "border-red-500"
                  )}
                >
                  <option value="">{field.placeholder || 'Select an option'}</option>
                  {field.options?.map((option: any) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              ) : field.type === 'checkbox' ? (
                <div className="space-y-2">
                  {field.options?.map((option: any) => (
                    <label key={option.value} className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        checked={data[field.name]?.includes(option.value) || false}
                        onChange={(e) => {
                          const currentValues = data[field.name] || [];
                          const newValues = e.target.checked
                            ? [...currentValues, option.value]
                            : currentValues.filter((v: any) => v !== option.value);
                          handleFieldChange(field.name, newValues);
                        }}
                        className="rounded border-gray-300"
                      />
                      <span className="text-sm text-foreground">{option.label}</span>
                    </label>
                  ))}
                </div>
              ) : field.type === 'radio' ? (
                <div className="space-y-2">
                  {field.options?.map((option: any) => (
                    <label key={option.value} className="flex items-center space-x-2">
                      <input
                        type="radio"
                        name={field.name}
                        value={option.value}
                        checked={data[field.name] === option.value}
                        onChange={(e) => handleFieldChange(field.name, e.target.value)}
                        className="border-gray-300"
                      />
                      <span className="text-sm text-foreground">{option.label}</span>
                    </label>
                  ))}
                </div>
              ) : field.type === 'file' ? (
                <input
                  type="file"
                  onChange={(e) => handleFieldChange(field.name, e.target.files?.[0])}
                  accept={field.accept}
                  className="w-full px-3 py-2 border border-border rounded-md bg-background text-foreground"
                />
              ) : field.type === 'date' ? (
                <input
                  type="date"
                  value={data[field.name] || ''}
                  onChange={(e) => handleFieldChange(field.name, e.target.value)}
                  required={field.required}
                  className={cn(
                    "w-full px-3 py-2 border border-border rounded-md bg-background text-foreground",
                    "focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent",
                    errors[field.name] && "border-red-500"
                  )}
                />
              ) : field.type === 'number' ? (
                <input
                  type="number"
                  value={data[field.name] || ''}
                  onChange={(e) => handleFieldChange(field.name, parseFloat(e.target.value) || '')}
                  placeholder={field.placeholder}
                  min={field.min}
                  max={field.max}
                  step={field.step}
                  required={field.required}
                  className={cn(
                    "w-full px-3 py-2 border border-border rounded-md bg-background text-foreground",
                    "focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent",
                    errors[field.name] && "border-red-500"
                  )}
                />
              ) : null}
              
              {errors[field.name] && (
                <p className="text-sm text-red-500 mt-1">{errors[field.name]}</p>
              )}
            </div>
          ))}
        </div>
        
        <div className="flex justify-between">
          {!isFirstStep && (
            <Button variant="outline" onClick={onPrevious}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Previous
            </Button>
          )}
          <Button onClick={handleNext} className="ml-auto">
            Next
            <ArrowRight className="h-4 w-4 ml-2" />
          </Button>
        </div>
      </div>
    );
  },

  // Confirmation Step
  Confirmation: ({ 
    data, 
    onComplete, 
    onPrevious, 
    title = "Review & Confirm",
    description = "Please review your information before completing",
    summaryFields = [],
    showSummary = true,
    confirmText = "Complete",
    confirmIcon = CheckCircle
  }: any) => (
    <div className="space-y-6">
      <div className="text-center">
        <div className="flex justify-center mb-4">
          <div className="p-4 bg-green-100 dark:bg-green-900/20 rounded-full">
            <CheckCircle className="h-12 w-12 text-green-600" />
          </div>
        </div>
        <h3 className="text-xl font-semibold text-foreground mb-2">{title}</h3>
        <p className="text-muted-foreground">{description}</p>
      </div>
      
      {showSummary && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Summary</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {summaryFields.length > 0 ? (
              summaryFields.map((field: any) => (
                <div key={field.key}>
                  <h4 className="font-medium text-foreground mb-2">{field.label}</h4>
                  <div className="space-y-1 text-sm text-muted-foreground">
                    {field.fields?.map((subField: any) => (
                      <p key={subField}>
                        {subField}: {data[subField] || 'N/A'}
                      </p>
                    ))}
                  </div>
                </div>
              ))
            ) : (
              <div className="space-y-2 text-sm text-muted-foreground">
                {Object.entries(data).map(([key, value]) => (
                  <p key={key}>
                    <span className="font-medium capitalize">{key.replace(/([A-Z])/g, ' $1')}:</span> {String(value)}
                  </p>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}
      
      <div className="flex justify-between">
        <Button variant="outline" onClick={onPrevious}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Previous
        </Button>
        <Button onClick={onComplete} className="bg-green-600 hover:bg-green-700">
          <CheckCircle className="h-4 w-4 mr-2" />
          {confirmText}
        </Button>
      </div>
    </div>
  ),

  // Custom Step Wrapper
  Custom: ({ children, ...props }: any) => {
    return <div>{children}</div>;
  }
};

// ============================================================================
// MAIN MODAL WIZARD COMPONENT
// ============================================================================

export function GenericModalWizard({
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
  theme = 'default',
  autoSave = false,
  autoSaveDelay = 2000,
  onAutoSave,
  persistData = false,
  storageKey = 'wizard-data'
}: ModalWizardProps) {
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [data, setData] = useState(initialData);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [stepData, setStepData] = useState<Record<string, any>>({});

  // Memoize initialData to prevent unnecessary re-renders
  const memoizedInitialData = useMemo(() => initialData, [JSON.stringify(initialData)]);

  // Load persisted data on mount
  useEffect(() => {
    if (persistData && typeof window !== 'undefined') {
      const savedData = localStorage.getItem(storageKey);
      if (savedData) {
        try {
          const parsedData = JSON.parse(savedData);
          setData(parsedData);
        } catch (error) {
          console.error('Failed to parse saved wizard data:', error);
        }
      }
    }
  }, [persistData, storageKey]);

  // Auto-save functionality
  useEffect(() => {
    if (autoSave && Object.keys(data).length > 0) {
      const timeoutId = setTimeout(() => {
        onAutoSave?.(data);
        if (persistData && typeof window !== 'undefined') {
          localStorage.setItem(storageKey, JSON.stringify(data));
        }
      }, autoSaveDelay);

      return () => clearTimeout(timeoutId);
    }
    return undefined;
  }, [data, autoSave, autoSaveDelay, onAutoSave, persistData, storageKey]);

  // Reset wizard when opened
  useEffect(() => {
    if (isOpen) {
      setCurrentStepIndex(0);
      setData(memoizedInitialData);
      setErrors({});
      setStepData({});
    }
  }, [isOpen, memoizedInitialData]);

  const currentStep = steps[currentStepIndex];
  const isFirstStep = currentStepIndex === 0;
  const isLastStep = currentStepIndex === steps.length - 1;

  const validateCurrentStep = async (): Promise<boolean> => {
    if (currentStep?.validation) {
      try {
        const isValid = await currentStep.validation(data);
        if (!isValid) {
          setErrors({ ...errors, general: 'Please complete all required fields' });
          return false;
        }
      } catch (error) {
        setErrors({ ...errors, general: 'Validation failed' });
        return false;
      }
    }
    return true;
  };

  const nextStep = useCallback(async () => {
    const isValid = await validateCurrentStep();
    if (!isValid) return;

    setErrors({});
    
    if (isLastStep) {
      completeWizard();
    } else {
      const nextIndex = currentStepIndex + 1;
      setCurrentStepIndex(nextIndex);
      onStepChange?.(nextIndex, data);
    }
  }, [currentStepIndex, isLastStep, data, currentStep, onStepChange]);

  const previousStep = useCallback(() => {
    if (currentStepIndex > 0) {
      const prevIndex = currentStepIndex - 1;
      setCurrentStepIndex(prevIndex);
      onStepChange?.(prevIndex, data);
    }
  }, [currentStepIndex, onStepChange, data]);

  const skipStep = useCallback(() => {
    if (isLastStep) {
      completeWizard();
    } else {
      const nextIndex = currentStepIndex + 1;
      setCurrentStepIndex(nextIndex);
      onStepChange?.(nextIndex, data);
    }
  }, [currentStepIndex, isLastStep, onStepChange, data]);

  const completeWizard = useCallback(() => {
    setIsLoading(true);
    
    // Save final data
    if (persistData && typeof window !== 'undefined') {
      localStorage.setItem(storageKey, JSON.stringify(data));
    }

    setTimeout(() => {
      onComplete?.(data);
      setIsLoading(false);
      
      if (closeOnComplete) {
        onClose();
      }
    }, 500);
  }, [data, onComplete, onClose, closeOnComplete, persistData, storageKey]);

  const goToStep = useCallback((stepIndex: number) => {
    if (stepIndex >= 0 && stepIndex < steps.length) {
      setCurrentStepIndex(stepIndex);
      onStepChange?.(stepIndex, data);
    }
  }, [steps.length, onStepChange, data]);

  const handleCancel = () => {
    onCancel?.();
    onClose();
  };

  const contextValue: WizardContextType = {
    currentStep: currentStepIndex,
    totalSteps: steps.length,
    data,
    setData,
    errors,
    setErrors,
    isLoading,
    setIsLoading,
    goToStep,
    nextStep,
    previousStep,
    completeWizard,
    skipStep
  };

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
    onboarding: 'bg-gradient-to-br from-primary/5 to-secondary/5 border-primary/20',
    modern: 'bg-background border-border shadow-2xl backdrop-blur-sm'
  };

  if (!isOpen) return null;

  return (
    <WizardContext.Provider value={contextValue}>
      <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 overflow-y-auto">
        {/* Backdrop */}
        <div 
          className="fixed inset-0 bg-black/50 backdrop-blur-sm"
          onClick={onClose}
        />
        
        {/* Modal */}
        <div className={cn(
          "relative w-full rounded-lg border shadow-lg max-h-[90vh] overflow-hidden",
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
              onClick={onClose}
              className="text-muted-foreground hover:text-foreground"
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
                  {Math.round(((currentStepIndex + 1) / steps.length) * 100)}%
                </span>
              </div>
              <Progress 
                value={((currentStepIndex + 1) / steps.length) * 100} 
                className="h-2"
              />
            </div>
          )}

          {/* Step Navigation */}
          {showStepNumbers && (
            <div className="px-6 py-4 border-b border-border">
              <div className="flex items-center space-x-2">
                {steps.map((step, index) => (
                  <div
                    key={step.id}
                    className={cn(
                      "flex items-center space-x-2 px-3 py-2 rounded-md text-sm font-medium transition-colors",
                      index === currentStepIndex
                        ? "bg-primary text-primary-foreground"
                        : index < currentStepIndex
                        ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
                        : "bg-muted text-muted-foreground"
                    )}
                  >
                    <div className={cn(
                      "w-6 h-6 rounded-full flex items-center justify-center text-xs",
                      index === currentStepIndex
                        ? "bg-primary-foreground text-primary"
                        : index < currentStepIndex
                        ? "bg-green-600 text-white"
                        : "bg-muted-foreground text-muted"
                    )}>
                      {index < currentStepIndex ? (
                        <CheckCircle className="h-3 w-3" />
                      ) : (
                        index + 1
                      )}
                    </div>
                    <span>{step.title}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Content */}
          <div className="p-6 overflow-y-auto max-h-[60vh]">
            {currentStep && (
              <currentStep.component
                data={data}
                setData={setData}
                onNext={nextStep}
                onPrevious={previousStep}
                onComplete={completeWizard}
                onSkip={skipStep}
                isFirstStep={isFirstStep}
                isLastStep={isLastStep}
                currentStep={currentStepIndex}
                totalSteps={steps.length}
                isLoading={isLoading}
                errors={errors}
                setErrors={setErrors}
                stepData={stepData[currentStep.id]}
                setStepData={(stepData: any) => setStepData({ ...stepData, [currentStep.id]: stepData })}
              />
            )}

            {/* General Error */}
            {errors.general && (
              <div className="mt-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                <div className="flex items-center">
                  <AlertCircle className="h-4 w-4 text-red-600 mr-2" />
                  <span className="text-sm text-red-600">{errors.general}</span>
                </div>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between p-6 border-t border-border bg-muted/50">
            <div className="flex items-center space-x-2">
              {allowSkip && !isLastStep && (
                <Button variant="outline" onClick={skipStep}>
                  <SkipForward className="h-4 w-4 mr-2" />
                  Skip
                </Button>
              )}
              {autoSave && (
                <div className="flex items-center text-sm text-muted-foreground">
                  <Save className="h-4 w-4 mr-1" />
                  Auto-saved
                </div>
              )}
            </div>
            
            <div className="flex items-center space-x-2">
              <Button variant="outline" onClick={handleCancel}>
                Cancel
              </Button>
              {allowBack && !isFirstStep && (
                <Button variant="outline" onClick={previousStep}>
                  <ChevronLeft className="h-4 w-4 mr-2" />
                  Previous
                </Button>
              )}
              <Button 
                onClick={isLastStep ? completeWizard : nextStep}
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    {isLastStep ? 'Completing...' : 'Loading...'}
                  </>
                ) : (
                  <>
                    {isLastStep ? 'Complete' : 'Next'}
                    {isLastStep ? (
                      <CheckCircle className="h-4 w-4 ml-2" />
                    ) : (
                      <ChevronRight className="h-4 w-4 ml-2" />
                    )}
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </WizardContext.Provider>
  );
}

// ============================================================================
// PRESET TEMPLATES
// ============================================================================

export const PresetWizardTemplates = {
  // User Onboarding
  userOnboarding: {
    id: 'user-onboarding',
    title: 'Welcome to Our Platform',
    description: 'Let\'s get you set up in just a few steps',
    steps: [
      {
        id: 'welcome',
        title: 'Welcome',
        description: 'Welcome to our platform',
        icon: '👋',
        component: ({ onNext }: any) => (
          <GenericWizardSteps.Welcome
            title="Welcome to Our Platform!"
            description="Let's get you set up in just a few steps"
            icon="👋"
            onNext={onNext}
          />
        )
      },
      {
        id: 'personal-info',
        title: 'Personal Information',
        description: 'Tell us about yourself',
        icon: '👤',
        component: ({ data, setData, onNext, onPrevious, isFirstStep, errors, setErrors }: any) => (
          <GenericWizardSteps.Form
            title="Personal Information"
            description="Tell us about yourself"
            fields={[
              { name: 'name', label: 'Full Name', type: 'text', required: true, placeholder: 'Enter your full name' },
              { name: 'email', label: 'Email Address', type: 'email', required: true, placeholder: 'Enter your email' },
              { name: 'phone', label: 'Phone Number', type: 'tel', placeholder: 'Enter your phone number' },
              { name: 'dateOfBirth', label: 'Date of Birth', type: 'date' }
            ]}
            data={data}
            setData={setData}
            onNext={onNext}
            onPrevious={onPrevious}
            isFirstStep={isFirstStep}
            errors={errors}
            setErrors={setErrors}
          />
        )
      },
      {
        id: 'company-info',
        title: 'Company Information',
        description: 'Tell us about your organization',
        icon: '🏢',
        component: ({ data, setData, onNext, onPrevious, errors, setErrors }: any) => (
          <GenericWizardSteps.Form
            title="Company Information"
            description="Tell us about your organization"
            fields={[
              { name: 'companyName', label: 'Company Name', type: 'text', required: true, placeholder: 'Enter company name' },
              { name: 'role', label: 'Your Role', type: 'select', required: true, options: [
                { value: 'ceo', label: 'CEO' },
                { value: 'cto', label: 'CTO' },
                { value: 'developer', label: 'Developer' },
                { value: 'designer', label: 'Designer' },
                { value: 'manager', label: 'Manager' },
                { value: 'other', label: 'Other' }
              ]},
              { name: 'companySize', label: 'Company Size', type: 'select', options: [
                { value: '1-10', label: '1-10 employees' },
                { value: '11-50', label: '11-50 employees' },
                { value: '51-200', label: '51-200 employees' },
                { value: '201-1000', label: '201-1000 employees' },
                { value: '1000+', label: '1000+ employees' }
              ]},
              { name: 'industry', label: 'Industry', type: 'select', options: [
                { value: 'technology', label: 'Technology' },
                { value: 'finance', label: 'Finance' },
                { value: 'healthcare', label: 'Healthcare' },
                { value: 'education', label: 'Education' },
                { value: 'retail', label: 'Retail' },
                { value: 'other', label: 'Other' }
              ]}
            ]}
            data={data}
            setData={setData}
            onNext={onNext}
            onPrevious={onPrevious}
            errors={errors}
            setErrors={setErrors}
          />
        )
      },
      {
        id: 'preferences',
        title: 'Preferences',
        description: 'Customize your experience',
        icon: '⚙️',
        component: ({ data, setData, onNext, onPrevious, errors, setErrors }: any) => (
          <GenericWizardSteps.Form
            title="Preferences"
            description="Customize your experience"
            fields={[
              { name: 'theme', label: 'Theme Preference', type: 'select', options: [
                { value: 'light', label: 'Light' },
                { value: 'dark', label: 'Dark' },
                { value: 'auto', label: 'Auto (System)' }
              ]},
              { name: 'language', label: 'Language', type: 'select', options: [
                { value: 'en', label: 'English' },
                { value: 'es', label: 'Spanish' },
                { value: 'fr', label: 'French' },
                { value: 'de', label: 'German' },
                { value: 'zh', label: 'Chinese' }
              ]},
              { name: 'notifications', label: 'Notification Preferences', type: 'checkbox', options: [
                { value: 'email', label: 'Email notifications' },
                { value: 'push', label: 'Push notifications' },
                { value: 'sms', label: 'SMS notifications' }
              ]}
            ]}
            data={data}
            setData={setData}
            onNext={onNext}
            onPrevious={onPrevious}
            errors={errors}
            setErrors={setErrors}
          />
        )
      },
      {
        id: 'confirmation',
        title: 'Complete',
        description: 'Review and confirm your information',
        icon: '✅',
        component: ({ data, onComplete, onPrevious }: any) => (
          <GenericWizardSteps.Confirmation
            data={data}
            onComplete={onComplete}
            onPrevious={onPrevious}
            summaryFields={[
              { key: 'personal', label: 'Personal Information', fields: ['name', 'email', 'phone', 'dateOfBirth'] },
              { key: 'company', label: 'Company Information', fields: ['companyName', 'role', 'companySize', 'industry'] },
              { key: 'preferences', label: 'Preferences', fields: ['theme', 'language', 'notifications'] }
            ]}
          />
        )
      }
    ]
  },

  // Project Setup
  projectSetup: {
    id: 'project-setup',
    title: 'Create New Project',
    description: 'Set up your project in just a few steps',
    steps: [
      {
        id: 'welcome',
        title: 'Project Setup',
        description: 'Let\'s create your new project',
        icon: '📋',
        component: ({ onNext }: any) => (
          <GenericWizardSteps.Welcome
            title="Create New Project"
            description="Set up your project in just a few steps"
            icon="📋"
            onNext={onNext}
          />
        )
      },
      {
        id: 'project-details',
        title: 'Project Details',
        description: 'Enter basic project information',
        icon: '📝',
        component: ({ data, setData, onNext, onPrevious, isFirstStep, errors, setErrors }: any) => (
          <GenericWizardSteps.Form
            title="Project Details"
            description="Enter basic information about your project"
            fields={[
              { name: 'projectName', label: 'Project Name', type: 'text', required: true, placeholder: 'Enter project name' },
              { name: 'description', label: 'Description', type: 'textarea', required: true, placeholder: 'Describe your project', rows: 4 },
              { name: 'category', label: 'Category', type: 'select', options: [
                { value: 'web-app', label: 'Web Application' },
                { value: 'mobile-app', label: 'Mobile Application' },
                { value: 'api', label: 'API' },
                { value: 'desktop-app', label: 'Desktop Application' },
                { value: 'other', label: 'Other' }
              ]},
              { name: 'repository', label: 'Repository URL', type: 'url', placeholder: 'https://github.com/username/repo' }
            ]}
            data={data}
            setData={setData}
            onNext={onNext}
            onPrevious={onPrevious}
            isFirstStep={isFirstStep}
            errors={errors}
            setErrors={setErrors}
          />
        )
      },
      {
        id: 'team-members',
        title: 'Team Members',
        description: 'Invite team members to collaborate',
        icon: '👥',
        component: ({ data, setData, onNext, onPrevious, errors, setErrors }: any) => (
          <GenericWizardSteps.Form
            title="Team Members"
            description="Invite team members to collaborate on this project"
            fields={[
              { name: 'members', label: 'Team Members', type: 'text', placeholder: 'Enter email addresses separated by commas' },
              { name: 'defaultRole', label: 'Default Role', type: 'select', options: [
                { value: 'viewer', label: 'Viewer' },
                { value: 'editor', label: 'Editor' },
                { value: 'admin', label: 'Admin' }
              ]}
            ]}
            data={data}
            setData={setData}
            onNext={onNext}
            onPrevious={onPrevious}
            errors={errors}
            setErrors={setErrors}
          />
        )
      },
      {
        id: 'confirmation',
        title: 'Review & Create',
        description: 'Review your project settings',
        icon: '✅',
        component: ({ data, onComplete, onPrevious }: any) => (
          <GenericWizardSteps.Confirmation
            data={data}
            onComplete={onComplete}
            onPrevious={onPrevious}
            title="Review & Create Project"
            description="Review your project settings and create the project"
            summaryFields={[
              { key: 'project', label: 'Project Information', fields: ['projectName', 'description', 'category', 'repository'] },
              { key: 'team', label: 'Team Settings', fields: ['members', 'defaultRole'] }
            ]}
            confirmText="Create Project"
          />
        )
      }
    ]
  }
};

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

export const createWizardStep = (
  id: string,
  title: string,
  component: React.ComponentType<WizardStepProps>,
  options: Partial<WizardStep> = {}
): WizardStep => ({
  id,
  title,
  component,
  ...options
});

export const createFormStep = (
  id: string,
  title: string,
  fields: any[],
  options: Partial<WizardStep> = {}
): WizardStep => ({
  id,
  title,
  component: ({ data, setData, onNext, onPrevious, isFirstStep, errors, setErrors }: any) => (
    <GenericWizardSteps.Form
      fields={fields}
      data={data}
      setData={setData}
      onNext={onNext}
      onPrevious={onPrevious}
      isFirstStep={isFirstStep}
      errors={errors}
      setErrors={setErrors}
    />
  ),
  ...options
});

export const createWelcomeStep = (
  id: string,
  title: string,
  description?: string,
  icon?: string | React.ComponentType<{ className?: string }>,
  options: Partial<WizardStep> = {}
): WizardStep => ({
  id,
  title,
  component: ({ onNext }: any) => (
    <GenericWizardSteps.Welcome
      title={title}
      description={description}
      icon={icon}
      onNext={onNext}
    />
  ),
  ...options
});

export const createConfirmationStep = (
  id: string,
  title: string,
  description?: string,
  summaryFields?: any[],
  options: Partial<WizardStep> = {}
): WizardStep => ({
  id,
  title,
  component: ({ data, onComplete, onPrevious }: any) => (
    <GenericWizardSteps.Confirmation
      data={data}
      onComplete={onComplete}
      onPrevious={onPrevious}
      title={title}
      description={description}
      summaryFields={summaryFields}
    />
  ),
  ...options
});

// ============================================================================
// EXPORTS
// ============================================================================

export default GenericModalWizard;
