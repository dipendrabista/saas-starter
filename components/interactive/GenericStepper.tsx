/**
 * Generic Stepper Component
 * 
 * Advanced stepper with validation and theme support
 */

'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import { Check, AlertCircle } from 'lucide-react';

export interface StepperStep {
  id: string;
  title: string;
  description?: string;
  icon?: React.ReactNode;
  disabled?: boolean;
  completed?: boolean;
  error?: boolean;
}

export interface GenericStepperProps {
  steps: StepperStep[];
  currentStep?: number;
  disabled?: boolean;
  orientation?: 'horizontal' | 'vertical';
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'primary' | 'success' | 'warning' | 'error';
  theme?: 'default' | 'primary' | 'success' | 'warning' | 'error';
  className?: string;
  onStepClick?: (step: StepperStep, index: number) => void;
}

export default function GenericStepper({
  steps = [],
  currentStep = 0,
  disabled = false,
  orientation = 'horizontal',
  size = 'md',
  variant = 'default',
  theme = 'default',
  className,
  onStepClick
}: GenericStepperProps) {
  const isValid = currentStep >= 0 && currentStep < steps.length;
  const hasError = steps.some(step => step.error);

  const sizeClasses = {
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-lg'
  };

  const variantClasses = {
    default: 'text-gray-600',
    primary: 'text-blue-600',
    success: 'text-green-600',
    warning: 'text-yellow-600',
    error: 'text-red-600'
  };

  const getStepStatus = (index: number, step: StepperStep) => {
    if (step.error) return 'error';
    if (step.completed) return 'completed';
    if (index === currentStep) return 'current';
    if (index < currentStep) return 'completed';
    return 'pending';
  };

  const getStepClasses = (status: string, step: StepperStep) => {
    const baseClasses = 'flex items-center justify-center rounded-full border-2 transition-all duration-200';
    
    switch (status) {
      case 'completed':
        return cn(
          baseClasses,
          'bg-green-500 border-green-500 text-white',
          size === 'sm' ? 'h-6 w-6' : size === 'lg' ? 'h-10 w-10' : 'h-8 w-8'
        );
      case 'current':
        return cn(
          baseClasses,
          'bg-blue-500 border-blue-500 text-white',
          size === 'sm' ? 'h-6 w-6' : size === 'lg' ? 'h-10 w-10' : 'h-8 w-8'
        );
      case 'error':
        return cn(
          baseClasses,
          'bg-red-500 border-red-500 text-white',
          size === 'sm' ? 'h-6 w-6' : size === 'lg' ? 'h-10 w-10' : 'h-8 w-8'
        );
      default:
        return cn(
          baseClasses,
          'bg-white border-gray-300 text-gray-400',
          size === 'sm' ? 'h-6 w-6' : size === 'lg' ? 'h-10 w-10' : 'h-8 w-8'
        );
    }
  };

  const getConnectorClasses = (status: string) => {
    const baseClasses = 'flex-1 h-0.5 transition-colors duration-200';
    
    switch (status) {
      case 'completed':
        return cn(baseClasses, 'bg-green-500');
      case 'current':
        return cn(baseClasses, 'bg-blue-500');
      case 'error':
        return cn(baseClasses, 'bg-red-500');
      default:
        return cn(baseClasses, 'bg-gray-300');
    }
  };

  const handleStepClick = (step: StepperStep, index: number) => {
    if (disabled || step.disabled || !onStepClick) return;
    onStepClick(step, index);
  };

  if (orientation === 'vertical') {
    return (
      <div className={cn('w-full', className)}>
        <div className="space-y-4">
          {steps.map((step, index) => {
            const status = getStepStatus(index, step);
            const isLast = index === steps.length - 1;

            return (
              <div key={step.id} className="flex">
                {/* Step Circle */}
                <div className="flex flex-col items-center">
                  <button
                    onClick={() => handleStepClick(step, index)}
                    disabled={disabled || step.disabled}
                    className={cn(
                      getStepClasses(status, step),
                      'focus:outline-none focus:ring-2 focus:ring-opacity-20',
                      'disabled:cursor-not-allowed',
                      onStepClick && !step.disabled && 'cursor-pointer hover:scale-105'
                    )}
                  >
                    {status === 'completed' ? (
                      <Check className={cn(
                        size === 'sm' ? 'h-3 w-3' : size === 'lg' ? 'h-5 w-5' : 'h-4 w-4'
                      )} />
                    ) : status === 'error' ? (
                      <AlertCircle className={cn(
                        size === 'sm' ? 'h-3 w-3' : size === 'lg' ? 'h-5 w-5' : 'h-4 w-4'
                      )} />
                    ) : step.icon ? (
                      step.icon
                    ) : (
                      <span className={cn(
                        'font-semibold',
                        size === 'sm' ? 'text-xs' : size === 'lg' ? 'text-lg' : 'text-sm'
                      )}>
                        {index + 1}
                      </span>
                    )}
                  </button>

                  {/* Connector */}
                  {!isLast && (
                    <div className={cn(
                      'w-0.5 mt-2 transition-colors duration-200',
                      status === 'completed' ? 'bg-green-500' : 'bg-gray-300',
                      size === 'sm' ? 'h-8' : size === 'lg' ? 'h-12' : 'h-10'
                    )} />
                  )}
                </div>

                {/* Content */}
                <div className="ml-4 flex-1 pb-4">
                  <div className="flex items-center gap-2">
                    <h3 className={cn(
                      'font-semibold',
                      sizeClasses[size],
                      variantClasses[theme],
                      status === 'completed' && 'text-green-600',
                      status === 'current' && 'text-blue-600',
                      status === 'error' && 'text-red-600',
                      step.disabled && 'text-gray-400'
                    )}>
                      {step.title}
                    </h3>
                    {step.error && (
                      <AlertCircle className="h-4 w-4 text-red-500" />
                    )}
                  </div>
                  {step.description && (
                    <p className={cn(
                      'text-gray-600 mt-1',
                      size === 'sm' ? 'text-xs' : size === 'lg' ? 'text-base' : 'text-sm'
                    )}>
                      {step.description}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className={cn('w-full', className)}>
      <div className="flex items-center">
        {steps.map((step, index) => {
          const status = getStepStatus(index, step);
          const isLast = index === steps.length - 1;

          return (
            <React.Fragment key={step.id}>
              {/* Step */}
              <div className="flex flex-col items-center">
                <button
                  onClick={() => handleStepClick(step, index)}
                  disabled={disabled || step.disabled}
                  className={cn(
                    getStepClasses(status, step),
                    'focus:outline-none focus:ring-2 focus:ring-opacity-20',
                    'disabled:cursor-not-allowed',
                    onStepClick && !step.disabled && 'cursor-pointer hover:scale-105'
                  )}
                >
                  {status === 'completed' ? (
                    <Check className={cn(
                      size === 'sm' ? 'h-3 w-3' : size === 'lg' ? 'h-5 w-5' : 'h-4 w-4'
                    )} />
                  ) : status === 'error' ? (
                    <AlertCircle className={cn(
                      size === 'sm' ? 'h-3 w-3' : size === 'lg' ? 'h-5 w-5' : 'h-4 w-4'
                    )} />
                  ) : step.icon ? (
                    step.icon
                  ) : (
                    <span className={cn(
                      'font-semibold',
                      size === 'sm' ? 'text-xs' : size === 'lg' ? 'text-lg' : 'text-sm'
                    )}>
                      {index + 1}
                    </span>
                  )}
                </button>

                {/* Step Info */}
                <div className="mt-2 text-center">
                  <div className={cn(
                    'font-semibold',
                    sizeClasses[size],
                    variantClasses[theme],
                    status === 'completed' && 'text-green-600',
                    status === 'current' && 'text-blue-600',
                    status === 'error' && 'text-red-600',
                    step.disabled && 'text-gray-400'
                  )}>
                    {step.title}
                  </div>
                  {step.description && (
                    <div className={cn(
                      'text-gray-600 mt-1',
                      size === 'sm' ? 'text-xs' : size === 'lg' ? 'text-sm' : 'text-xs'
                    )}>
                      {step.description}
                    </div>
                  )}
                </div>
              </div>

              {/* Connector */}
              {!isLast && (
                <div className={cn(
                  'flex-1 mx-4 transition-colors duration-200',
                  getConnectorClasses(status)
                )} />
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
}
