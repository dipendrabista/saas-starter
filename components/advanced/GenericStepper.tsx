/**
 * Generic Stepper Component
 * 
 * A multi-step form/process stepper component
 */

import React from 'react';
import { Check, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface StepperStep {
  id: string;
  title: string;
  description?: string;
  completed?: boolean;
  disabled?: boolean;
  optional?: boolean;
}

export interface GenericStepperProps {
  steps: StepperStep[];
  currentStep: number;
  orientation?: 'horizontal' | 'vertical';
  variant?: 'default' | 'minimal' | 'dots';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  onStepClick?: (stepIndex: number) => void;
  showConnector?: boolean;
}

export const GenericStepper: React.FC<GenericStepperProps> = ({
  steps,
  currentStep,
  orientation = 'horizontal',
  variant = 'default',
  size = 'md',
  className,
  onStepClick,
  showConnector = true,
}) => {
  const sizeClasses = {
    sm: {
      step: 'h-8 w-8 text-xs',
      title: 'text-sm',
      description: 'text-xs',
      connector: 'h-px',
    },
    md: {
      step: 'h-10 w-10 text-sm',
      title: 'text-base',
      description: 'text-sm',
      connector: 'h-0.5',
    },
    lg: {
      step: 'h-12 w-12 text-base',
      title: 'text-lg',
      description: 'text-base',
      connector: 'h-1',
    },
  };

  const variantClasses = {
    default: 'bg-white border-2',
    minimal: 'bg-transparent border-0',
    dots: 'bg-gray-300 border-0',
  };

  const getStepStatus = (index: number) => {
    if (index < currentStep) return 'completed';
    if (index === currentStep) return 'current';
    return 'upcoming';
  };

  const getStepClasses = (index: number) => {
    const status = getStepStatus(index);
    const step = steps[index];
    
    return cn(
      'flex items-center justify-center rounded-full font-medium transition-all duration-200',
      sizeClasses[size].step,
      variantClasses[variant],
      {
        'border-blue-600 bg-blue-600 text-white': status === 'completed',
        'border-blue-600 bg-white text-blue-600': status === 'current',
        'border-gray-300 bg-white text-gray-400': status === 'upcoming',
        'opacity-50 cursor-not-allowed': step.disabled,
        'cursor-pointer hover:border-blue-400': !step.disabled && onStepClick,
      }
    );
  };

  const renderStepContent = (index: number) => {
    const status = getStepStatus(index);
    
    if (variant === 'dots') {
      return null;
    }
    
    if (status === 'completed') {
      return <Check className="h-4 w-4" />;
    }
    
    return <span>{index + 1}</span>;
  };

  const renderConnector = (index: number) => {
    if (!showConnector || index === steps.length - 1) return null;
    
    const nextStep = steps[index + 1];
    const isCompleted = index < currentStep;
    
    return (
      <div
        className={cn(
          'flex-1 transition-colors duration-200',
          sizeClasses[size].connector,
          orientation === 'horizontal' ? 'mx-2' : 'my-2',
          isCompleted ? 'bg-blue-600' : 'bg-gray-300'
        )}
      />
    );
  };

  if (orientation === 'vertical') {
    return (
      <div className={cn('space-y-4', className)}>
        {steps.map((step, index) => (
          <div key={step.id} className="flex items-start">
            <div className="flex flex-col items-center">
              <button
                onClick={() => !step.disabled && onStepClick?.(index)}
                className={getStepClasses(index)}
                disabled={step.disabled}
              >
                {renderStepContent(index)}
              </button>
              {renderConnector(index)}
            </div>
            <div className="ml-4 flex-1 min-w-0">
              <div className={cn(
                'font-medium text-gray-900',
                sizeClasses[size].title,
                step.disabled && 'text-gray-400'
              )}>
                {step.title}
                {step.optional && (
                  <span className="ml-2 text-sm text-gray-500">(Optional)</span>
                )}
              </div>
              {step.description && (
                <div className={cn(
                  'text-gray-500 mt-1',
                  sizeClasses[size].description
                )}>
                  {step.description}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className={cn('w-full', className)}>
      <div className="flex items-center">
        {steps.map((step, index) => (
          <React.Fragment key={step.id}>
            <div className="flex flex-col items-center">
              <button
                onClick={() => !step.disabled && onStepClick?.(index)}
                className={getStepClasses(index)}
                disabled={step.disabled}
              >
                {renderStepContent(index)}
              </button>
              <div className="mt-2 text-center">
                <div className={cn(
                  'font-medium text-gray-900',
                  sizeClasses[size].title,
                  step.disabled && 'text-gray-400'
                )}>
                  {step.title}
                </div>
                {step.description && (
                  <div className={cn(
                    'text-gray-500 mt-1',
                    sizeClasses[size].description
                  )}>
                    {step.description}
                  </div>
                )}
                {step.optional && (
                  <div className="text-xs text-gray-500 mt-1">(Optional)</div>
                )}
              </div>
            </div>
            {renderConnector(index)}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
};

export default GenericStepper;
