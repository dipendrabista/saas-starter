/**
 * Generic Switch Group Component
 * 
 * A group of switches with flexible layout
 */

import React from 'react';
import { Check, X } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface SwitchOption {
  value: string;
  label: string;
  description?: string;
  icon?: React.ReactNode;
  disabled?: boolean;
}

export interface GenericSwitchGroupProps {
  options: SwitchOption[];
  value?: string[];
  defaultValue?: string[];
  onChange?: (values: string[]) => void;
  direction?: 'horizontal' | 'vertical';
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'card' | 'compact';
  multiple?: boolean;
  className?: string;
}

export const GenericSwitchGroup: React.FC<GenericSwitchGroupProps> = ({
  options,
  value,
  defaultValue = [],
  onChange,
  direction = 'vertical',
  size = 'md',
  variant = 'default',
  multiple = true,
  className,
}) => {
  const [internalValue, setInternalValue] = React.useState<string[]>(defaultValue);

  const currentValue = value !== undefined ? value : internalValue;

  const sizeClasses = {
    sm: 'h-4 w-7 text-xs',
    md: 'h-5 w-9 text-sm',
    lg: 'h-6 w-11 text-base',
  };

  const handleToggle = (optionValue: string) => {
    let newValue: string[];
    
    if (multiple) {
      if (currentValue.includes(optionValue)) {
        newValue = currentValue.filter(v => v !== optionValue);
      } else {
        newValue = [...currentValue, optionValue];
      }
    } else {
      newValue = currentValue.includes(optionValue) ? [] : [optionValue];
    }

    if (value === undefined) {
      setInternalValue(newValue);
    }
    onChange?.(newValue);
  };

  return (
    <div
      className={cn(
        'flex',
        direction === 'horizontal' ? 'flex-row flex-wrap gap-4' : 'flex-col space-y-3',
        className
      )}
    >
      {options.map((option) => {
        const isSelected = currentValue.includes(option.value);
        const isDisabled = option.disabled;

        if (variant === 'card') {
          return (
            <label
              key={option.value}
              className={cn(
                'relative flex items-start p-4 border rounded-lg cursor-pointer transition-all',
                isSelected
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50',
                isDisabled && 'opacity-50 cursor-not-allowed'
              )}
            >
              <div className="flex items-start space-x-3 flex-1">
                <div className="relative flex-shrink-0">
                  <input
                    type="checkbox"
                    checked={isSelected}
                    disabled={isDisabled}
                    onChange={() => handleToggle(option.value)}
                    className="sr-only"
                  />
                  <div
                    className={cn(
                      'relative inline-flex rounded-full transition-colors cursor-pointer',
                      isSelected ? 'bg-blue-500' : 'bg-gray-200',
                      sizeClasses[size],
                      isDisabled && 'cursor-not-allowed'
                    )}
                  >
                    <span
                      className={cn(
                        'inline-block rounded-full bg-white transform transition-transform',
                        isSelected ? 'translate-x-full' : 'translate-x-0',
                        size === 'sm' ? 'h-3 w-3 m-0.5' : size === 'lg' ? 'h-5 w-5 m-0.5' : 'h-4 w-4 m-0.5'
                      )}
                    />
                  </div>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center space-x-2">
                    {option.icon && <span>{option.icon}</span>}
                    <span
                      className={cn(
                        'font-medium',
                        isSelected ? 'text-blue-900' : 'text-gray-900',
                        sizeClasses[size]
                      )}
                    >
                      {option.label}
                    </span>
                  </div>
                  {option.description && (
                    <p
                      className={cn(
                        'mt-1',
                        isSelected ? 'text-blue-700' : 'text-gray-500',
                        size === 'sm' ? 'text-xs' : size === 'lg' ? 'text-base' : 'text-sm'
                      )}
                    >
                      {option.description}
                    </p>
                  )}
                </div>
              </div>
            </label>
          );
        }

        if (variant === 'compact') {
          return (
            <label
              key={option.value}
              className={cn(
                'relative flex items-center space-x-2 cursor-pointer',
                isDisabled && 'opacity-50 cursor-not-allowed'
              )}
            >
              <div className="relative flex-shrink-0">
                <input
                  type="checkbox"
                  checked={isSelected}
                  disabled={isDisabled}
                  onChange={() => handleToggle(option.value)}
                  className="sr-only"
                />
                <div
                  className={cn(
                    'relative inline-flex rounded-full transition-colors',
                    isSelected ? 'bg-blue-500' : 'bg-gray-200',
                    sizeClasses[size]
                  )}
                >
                  <span
                    className={cn(
                      'inline-block rounded-full bg-white transform transition-transform',
                      isSelected ? 'translate-x-full' : 'translate-x-0',
                      size === 'sm' ? 'h-3 w-3 m-0.5' : size === 'lg' ? 'h-5 w-5 m-0.5' : 'h-4 w-4 m-0.5'
                    )}
                  />
                </div>
              </div>
              <span className={cn('font-medium', sizeClasses[size])}>
                {option.label}
              </span>
            </label>
          );
        }

        // Default variant
        return (
          <label
            key={option.value}
            className={cn(
              'relative flex items-center justify-between p-3 border rounded-lg cursor-pointer transition-all',
              isSelected
                ? 'border-blue-500 bg-blue-50'
                : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50',
              isDisabled && 'opacity-50 cursor-not-allowed'
            )}
          >
            <div className="flex items-center space-x-3 flex-1">
              {option.icon && <span>{option.icon}</span>}
              <div>
                <span
                  className={cn(
                    'font-medium',
                    isSelected ? 'text-blue-900' : 'text-gray-900',
                    sizeClasses[size]
                  )}
                >
                  {option.label}
                </span>
                {option.description && (
                  <p
                    className={cn(
                      'mt-0.5',
                      isSelected ? 'text-blue-700' : 'text-gray-500',
                      size === 'sm' ? 'text-xs' : size === 'lg' ? 'text-base' : 'text-sm'
                    )}
                  >
                    {option.description}
                  </p>
                )}
              </div>
            </div>
            <div className="relative flex-shrink-0 ml-4">
              <input
                type="checkbox"
                checked={isSelected}
                disabled={isDisabled}
                onChange={() => handleToggle(option.value)}
                className="sr-only"
              />
              <div
                className={cn(
                  'relative inline-flex rounded-full transition-colors',
                  isSelected ? 'bg-blue-500' : 'bg-gray-200',
                  sizeClasses[size]
                )}
              >
                <span
                  className={cn(
                    'inline-block rounded-full bg-white transform transition-transform',
                    isSelected ? 'translate-x-full' : 'translate-x-0',
                    size === 'sm' ? 'h-3 w-3 m-0.5' : size === 'lg' ? 'h-5 w-5 m-0.5' : 'h-4 w-4 m-0.5'
                  )}
                />
              </div>
            </div>
          </label>
        );
      })}
    </div>
  );
};

export default GenericSwitchGroup;
