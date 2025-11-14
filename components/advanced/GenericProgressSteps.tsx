/**
 * Generic Progress Steps Component
 * 
 * A progress indicator with multiple steps
 */

import React from 'react';
import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface ProgressStep {
  id: string;
  label: string;
  description?: string;
  completed?: boolean;
  active?: boolean;
  disabled?: boolean;
}

export interface GenericProgressStepsProps {
  steps: ProgressStep[];
  currentStep?: number;
  orientation?: 'horizontal' | 'vertical';
  variant?: 'default' | 'minimal' | 'dots';
  size?: 'sm' | 'md' | 'lg';
  showConnector?: boolean;
  className?: string;
  onStepClick?: (stepIndex: number) => void;
}

export const GenericProgressSteps: React.FC<GenericProgressStepsProps> = ({
  steps,
  currentStep,
  orientation = 'horizontal',
  variant = 'default',
  size = 'md',
  showConnector = true,
  className,
  onStepClick,
}) => {
  const sizeClasses = {
    sm: {
      step: 'h-6 w-6 text-xs',
      label: 'text-xs',
      description: 'text-xs',
    },
    md: {
      step: 'h-8 w-8 text-sm',
      label: 'text-sm',
      description: 'text-xs',
    },
    lg: {
      step: 'h-10 w-10 text-base',
      label: 'text-base',
      description: 'text-sm',
    },
  };

  const getStepStatus = (index: number) => {
    if (steps[index].completed) return 'completed';
    if (steps[index].active || (currentStep !== undefined && index === currentStep)) return 'active';
    return 'pending';
  };

  const renderStep = (step: ProgressStep, index: number) => {
    const status = getStepStatus(index);
    
    return (
      <div
        key={step.id}
        className={cn(
          'flex items-center',
          orientation === 'vertical' && 'flex-col items-start',
          step.disabled && 'opacity-50 cursor-not-allowed'
        )}
      >
        <div className="flex items-center">
          <button
            onClick={() => !step.disabled && onStepClick?.(index)}
            disabled={step.disabled}
            className={cn(
              'flex items-center justify-center rounded-full font-medium transition-all duration-200',
              sizeClasses[size].step,
              {
                'bg-green-600 text-white border-2 border-green-600': status === 'completed',
                'bg-blue-600 text-white border-2 border-blue-600 ring-4 ring-blue-200': status === 'active',
                'bg-gray-200 text-gray-400 border-2 border-gray-300': status === 'pending',
                'cursor-pointer hover:border-blue-400': !step.disabled && onStepClick,
                'cursor-not-allowed': step.disabled,
              }
            )}
          >
            {status === 'completed' ? (
              <Check className="h-4 w-4" />
            ) : (
              <span>{index + 1}</span>
            )}
          </button>
          
          {orientation === 'horizontal' && (
            <div className="ml-3">
              <div className={cn('font-medium text-gray-900', sizeClasses[size].label)}>
                {step.label}
              </div>
              {step.description && (
                <div className={cn('text-gray-500 mt-1', sizeClasses[size].description)}>
                  {step.description}
                </div>
              )}
            </div>
          )}
        </div>

        {orientation === 'vertical' && (
          <div className="mt-2">
            <div className={cn('font-medium text-gray-900', sizeClasses[size].label)}>
              {step.label}
            </div>
            {step.description && (
              <div className={cn('text-gray-500 mt-1', sizeClasses[size].description)}>
                {step.description}
              </div>
            )}
          </div>
        )}

        {showConnector && index < steps.length - 1 && (
          <div
            className={cn(
              'transition-colors duration-200',
              orientation === 'horizontal' ? 'mx-4 h-0.5 w-12' : 'my-4 h-12 w-0.5',
              status === 'completed' || getStepStatus(index + 1) === 'completed'
                ? 'bg-green-600'
                : 'bg-gray-300'
            )}
          />
        )}
      </div>
    );
  };

  return (
    <div
      className={cn(
        'w-full',
        orientation === 'horizontal' ? 'flex items-center' : 'flex flex-col',
        className
      )}
    >
      {steps.map((step, index) => renderStep(step, index))}
    </div>
  );
};

export default GenericProgressSteps;
