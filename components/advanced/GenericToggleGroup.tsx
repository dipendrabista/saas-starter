/**
 * Generic Toggle Group Component
 * 
 * A group of toggle buttons for multiple selection
 */

import React from 'react';
import { cn } from '@/lib/utils';

export interface ToggleOption {
  value: string;
  label: string;
  disabled?: boolean;
  icon?: React.ReactNode;
}

export interface GenericToggleGroupProps {
  options: ToggleOption[];
  value?: string[];
  defaultValue?: string[];
  type?: 'single' | 'multiple';
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'outline' | 'pills';
  disabled?: boolean;
  className?: string;
  onChange?: (value: string[]) => void;
  onValueChange?: (value: string[]) => void;
  orientation?: 'horizontal' | 'vertical';
  fullWidth?: boolean;
}

export const GenericToggleGroup: React.FC<GenericToggleGroupProps> = ({
  options,
  value,
  defaultValue = [],
  type = 'multiple',
  size = 'md',
  variant = 'default',
  disabled = false,
  className,
  onChange,
  onValueChange,
  orientation = 'horizontal',
  fullWidth = false,
}) => {
  const [internalValue, setInternalValue] = React.useState<string[]>(
    value !== undefined ? value : defaultValue
  );

  const currentValue = value !== undefined ? value : internalValue;

  const sizeClasses = {
    sm: {
      button: 'h-8 px-3 text-xs',
      icon: 'h-3 w-3',
    },
    md: {
      button: 'h-10 px-4 text-sm',
      icon: 'h-4 w-4',
    },
    lg: {
      button: 'h-12 px-6 text-base',
      icon: 'h-5 w-5',
    },
  };

  const variantClasses = {
    default: {
      base: 'bg-gray-100 border border-gray-200',
      selected: 'bg-blue-600 text-white border-blue-600',
      unselected: 'text-gray-600 hover:bg-gray-200',
    },
    outline: {
      base: 'bg-transparent border border-gray-300',
      selected: 'bg-blue-600 text-white border-blue-600',
      unselected: 'text-gray-600 hover:bg-gray-50',
    },
    pills: {
      base: 'bg-transparent border-0',
      selected: 'bg-blue-600 text-white',
      unselected: 'text-gray-600 hover:bg-gray-200',
    },
  };

  const handleToggle = (optionValue: string) => {
    if (disabled) return;
    
    let newValue: string[];
    
    if (type === 'single') {
      newValue = currentValue.includes(optionValue) ? [] : [optionValue];
    } else {
      if (currentValue.includes(optionValue)) {
        newValue = currentValue.filter(v => v !== optionValue);
      } else {
        newValue = [...currentValue, optionValue];
      }
    }
    
    setInternalValue(newValue);
    onChange?.(newValue);
    onValueChange?.(newValue);
  };

  return (
    <div
      className={cn(
        'inline-flex rounded-lg overflow-hidden',
        orientation === 'vertical' && 'flex-col',
        fullWidth && 'w-full',
        disabled && 'opacity-50 cursor-not-allowed',
        className
      )}
    >
      {options.map((option, index) => {
        const isSelected = currentValue.includes(option.value);
        const isFirst = index === 0;
        const isLast = index === options.length - 1;
        
        return (
          <button
            key={option.value}
            onClick={() => handleToggle(option.value)}
            disabled={option.disabled || disabled}
            className={cn(
              'relative flex items-center justify-center font-medium transition-all duration-200',
              'hover:bg-white/50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-inset',
              'disabled:opacity-50 disabled:cursor-not-allowed',
              sizeClasses[size].button,
              variantClasses[variant].base,
              isSelected && variantClasses[variant].selected,
              !isSelected && variantClasses[variant].unselected,
              orientation === 'horizontal' && !isLast && 'border-r border-gray-200',
              orientation === 'vertical' && !isLast && 'border-b border-gray-200',
              variant === 'pills' && 'rounded-full mx-1 my-1',
              variant === 'pills' && isFirst && 'ml-0',
              variant === 'pills' && isLast && 'mr-0'
            )}
          >
            {option.icon && (
              <span className={cn(
                'mr-2',
                sizeClasses[size].icon
              )}>
                {option.icon}
              </span>
            )}
            {option.label}
          </button>
        );
      })}
    </div>
  );
};

export default GenericToggleGroup;
