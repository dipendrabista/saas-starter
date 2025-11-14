/**
 * Generic Step Indicator Component
 * 
 * A step-by-step progress indicator
 */

import React from 'react';
import { Check, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface Step {
  id: string;
  label: string;
  description?: string;
  status?: 'pending' | 'active' | 'completed' | 'error';
  icon?: React.ReactNode;
}

export interface GenericStepIndicatorProps {
  steps: Step[];
  currentStep?: number;
  direction?: 'horizontal' | 'vertical';
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'compact' | 'detailed';
  showConnector?: boolean;
  onStepClick?: (step: Step, index: number) => void;
  className?: string;
}

export const GenericStepIndicator: React.FC<GenericStepIndicatorProps> = ({
  steps,
  currentStep = 0,
  direction = 'horizontal',
  size = 'md',
  variant = 'default',
  showConnector = true,
  onStepClick,
  className,
}) => {
  const getStepStatus = (index: number): Step['status'] => {
    if (index < currentStep) return 'completed';
    if (index === currentStep) return 'active';
    return 'pending';
  };

  const sizeClasses = {
    sm: {
      step: 'w-6 h-6 text-xs',
      icon: 'h-3 w-3',
      label: 'text-xs',
      description: 'text-xs',
    },
    md: {
      step: 'w-8 h-8 text-sm',
      icon: 'h-4 w-4',
      label: 'text-sm',
      description: 'text-xs',
    },
    lg: {
      step: 'w-10 h-10 text-base',
      icon: 'h-5 w-5',
      label: 'text-base',
      description: 'text-sm',
    },
  };

  const renderStep = (step: Step, index: number) => {
    const status = step.status || getStepStatus(index);
    const sizeConfig = sizeClasses[size];
    const isClickable = onStepClick !== undefined;

    const stepClasses = {
      pending: 'border-gray-300 bg-white text-gray-400',
      active: 'border-blue-500 bg-blue-50 text-blue-600',
      completed: 'border-green-500 bg-green-500 text-white',
      error: 'border-red-500 bg-red-50 text-red-600',
    };

    if (direction === 'vertical') {
      return (
        <React.Fragment key={step.id}>
          <div className="flex items-start space-x-4">
            <div className="flex flex-col items-center">
              <button
                onClick={() => onStepClick?.(step, index)}
                disabled={!isClickable}
                className={cn(
                  'flex items-center justify-center rounded-full border-2 font-medium transition-all',
                  sizeConfig.step,
                  stepClasses[status],
                  isClickable && 'cursor-pointer hover:scale-110',
                  !isClickable && 'cursor-default'
                )}
              >
                {status === 'completed' ? (
                  <Check className={sizeConfig.icon} />
                ) : step.icon ? (
                  step.icon
                ) : (
                  index + 1
                )}
              </button>
              {showConnector && index < steps.length - 1 && (
                <div
                  className={cn(
                    'w-0.5 flex-1 mt-2',
                    status === 'completed' ? 'bg-green-500' : 'bg-gray-300'
                  )}
                />
              )}
            </div>
            <div className="flex-1 pb-6">
              <div
                className={cn(
                  'font-medium',
                  sizeConfig.label,
                  status === 'active' ? 'text-blue-600' : status === 'completed' ? 'text-green-600' : 'text-gray-500'
                )}
              >
                {step.label}
              </div>
              {variant === 'detailed' && step.description && (
                <div className={cn('mt-1 text-gray-500', sizeConfig.description)}>
                  {step.description}
                </div>
              )}
            </div>
          </div>
        </React.Fragment>
      );
    }

    return (
      <React.Fragment key={step.id}>
        <div className="flex flex-col items-center flex-1">
          <button
            onClick={() => onStepClick?.(step, index)}
            disabled={!isClickable}
            className={cn(
              'flex items-center justify-center rounded-full border-2 font-medium transition-all',
              sizeConfig.step,
              stepClasses[status],
              isClickable && 'cursor-pointer hover:scale-110',
              !isClickable && 'cursor-default'
            )}
          >
            {status === 'completed' ? (
              <Check className={sizeConfig.icon} />
            ) : step.icon ? (
              step.icon
            ) : (
              index + 1
            )}
          </button>
          <div
            className={cn(
              'mt-2 text-center font-medium',
              sizeConfig.label,
              status === 'active' ? 'text-blue-600' : status === 'completed' ? 'text-green-600' : 'text-gray-500'
            )}
          >
            {step.label}
          </div>
          {variant === 'detailed' && step.description && (
            <div className={cn('mt-1 text-center text-gray-500', sizeConfig.description)}>
              {step.description}
            </div>
          )}
        </div>
        {showConnector && index < steps.length - 1 && (
          <div className="flex-1 mx-2 mt-4">
            <ChevronRight className={cn(
              'text-gray-300',
              status === 'completed' ? 'text-green-500' : 'text-gray-300'
            )} />
          </div>
        )}
      </React.Fragment>
    );
  };

  return (
    <div
      className={cn(
        'flex',
        direction === 'vertical' ? 'flex-col' : 'flex-row items-start',
        className
      )}
    >
      {steps.map((step, index) => renderStep(step, index))}
    </div>
  );
};

export default GenericStepIndicator;
