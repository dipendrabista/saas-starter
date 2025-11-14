/**
 * Generic Radio Group Component
 * 
 * A group of radio buttons with flexible layout
 */

import React from 'react';
import { Radio } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface RadioOption {
  value: string;
  label: string;
  description?: string;
  icon?: React.ReactNode;
  disabled?: boolean;
}

export interface GenericRadioGroupProps {
  options: RadioOption[];
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  name?: string;
  direction?: 'horizontal' | 'vertical';
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'card' | 'button';
  className?: string;
}

export const GenericRadioGroup: React.FC<GenericRadioGroupProps> = ({
  options,
  value,
  defaultValue,
  onChange,
  name = 'radio-group',
  direction = 'vertical',
  size = 'md',
  variant = 'default',
  className,
}) => {
  const [internalValue, setInternalValue] = React.useState(defaultValue || '');

  const currentValue = value !== undefined ? value : internalValue;

  const sizeClasses = {
    sm: 'h-4 w-4 text-sm',
    md: 'h-5 w-5 text-base',
    lg: 'h-6 w-6 text-lg',
  };

  const handleChange = (optionValue: string) => {
    if (value === undefined) {
      setInternalValue(optionValue);
    }
    onChange?.(optionValue);
  };

  return (
    <div
      className={cn(
        'flex',
        direction === 'horizontal' ? 'flex-row space-x-4' : 'flex-col space-y-3',
        className
      )}
      role="radiogroup"
    >
      {options.map((option) => {
        const isSelected = currentValue === option.value;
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
              <input
                type="radio"
                name={name}
                value={option.value}
                checked={isSelected}
                disabled={isDisabled}
                onChange={() => handleChange(option.value)}
                className="sr-only"
              />
              <div className="flex items-start space-x-3 flex-1">
                <div
                  className={cn(
                    'mt-0.5 flex-shrink-0 border-2 rounded-full flex items-center justify-center',
                    isSelected
                      ? 'border-blue-500 bg-blue-500'
                      : 'border-gray-300',
                    sizeClasses[size]
                  )}
                >
                  {isSelected && (
                    <div className="h-2 w-2 bg-white rounded-full" />
                  )}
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

        if (variant === 'button') {
          return (
            <label
              key={option.value}
              className={cn(
                'relative inline-flex items-center justify-center px-4 py-2 border rounded-md cursor-pointer transition-all',
                isSelected
                  ? 'border-blue-500 bg-blue-500 text-white'
                  : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50',
                isDisabled && 'opacity-50 cursor-not-allowed',
                sizeClasses[size]
              )}
            >
              <input
                type="radio"
                name={name}
                value={option.value}
                checked={isSelected}
                disabled={isDisabled}
                onChange={() => handleChange(option.value)}
                className="sr-only"
              />
              <div className="flex items-center space-x-2">
                {option.icon && <span>{option.icon}</span>}
                <span>{option.label}</span>
              </div>
            </label>
          );
        }

        // Default variant
        return (
          <label
            key={option.value}
            className={cn(
              'relative flex items-center space-x-3 cursor-pointer',
              isDisabled && 'opacity-50 cursor-not-allowed'
            )}
          >
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={isSelected}
              disabled={isDisabled}
              onChange={() => handleChange(option.value)}
              className="sr-only"
            />
            <div
              className={cn(
                'flex-shrink-0 border-2 rounded-full flex items-center justify-center transition-colors',
                isSelected
                  ? 'border-blue-500 bg-blue-500'
                  : 'border-gray-300',
                sizeClasses[size]
              )}
            >
              {isSelected && <div className="h-2 w-2 bg-white rounded-full" />}
            </div>
            <div className="flex items-center space-x-2 flex-1">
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
          </label>
        );
      })}
    </div>
  );
};

export default GenericRadioGroup;
