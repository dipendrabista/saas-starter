/**
 * Generic Segmented Control Component
 * 
 * A segmented control for selecting between multiple options
 */

import React from 'react';
import { cn } from '@/lib/utils';

export interface SegmentedOption {
  value: string;
  label: string;
  disabled?: boolean;
  icon?: React.ReactNode;
}

export interface GenericSegmentedControlProps {
  options: SegmentedOption[];
  value?: string;
  defaultValue?: string;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'minimal' | 'pills';
  disabled?: boolean;
  className?: string;
  onChange?: (value: string) => void;
  onValueChange?: (value: string) => void;
  fullWidth?: boolean;
  orientation?: 'horizontal' | 'vertical';
}

export const GenericSegmentedControl: React.FC<GenericSegmentedControlProps> = ({
  options,
  value,
  defaultValue,
  size = 'md',
  variant = 'default',
  disabled = false,
  className,
  onChange,
  onValueChange,
  fullWidth = false,
  orientation = 'horizontal',
}) => {
  const [internalValue, setInternalValue] = React.useState(
    value !== undefined ? value : defaultValue || options[0]?.value
  );

  const currentValue = value !== undefined ? value : internalValue;

  const sizeClasses = {
    sm: {
      container: 'h-8',
      option: 'px-2 py-1 text-xs',
      icon: 'h-3 w-3',
    },
    md: {
      container: 'h-10',
      option: 'px-3 py-2 text-sm',
      icon: 'h-4 w-4',
    },
    lg: {
      container: 'h-12',
      option: 'px-4 py-3 text-base',
      icon: 'h-5 w-5',
    },
  };

  const variantClasses = {
    default: 'bg-gray-100 border border-gray-200',
    minimal: 'bg-transparent border border-gray-200',
    pills: 'bg-gray-100 border-0',
  };

  const handleOptionClick = (optionValue: string) => {
    if (disabled) return;
    
    setInternalValue(optionValue);
    onChange?.(optionValue);
    onValueChange?.(optionValue);
  };

  const selectedIndex = options.findIndex(option => option.value === currentValue);

  return (
    <div
      className={cn(
        'inline-flex rounded-lg overflow-hidden',
        sizeClasses[size].container,
        variantClasses[variant],
        fullWidth && 'w-full',
        orientation === 'vertical' && 'flex-col',
        disabled && 'opacity-50 cursor-not-allowed',
        className
      )}
    >
      {options.map((option, index) => {
        const isSelected = option.value === currentValue;
        const isFirst = index === 0;
        const isLast = index === options.length - 1;
        
        return (
          <button
            key={option.value}
            onClick={() => handleOptionClick(option.value)}
            disabled={option.disabled || disabled}
            className={cn(
              'relative flex items-center justify-center font-medium transition-all duration-200',
              'hover:bg-white/50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-inset',
              'disabled:opacity-50 disabled:cursor-not-allowed',
              sizeClasses[size].option,
              isSelected && 'bg-white text-blue-600 shadow-sm',
              !isSelected && 'text-gray-600 hover:text-gray-900',
              orientation === 'horizontal' && !isLast && 'border-r border-gray-200',
              orientation === 'vertical' && !isLast && 'border-b border-gray-200',
              variant === 'pills' && 'rounded-full mx-1 my-1',
              variant === 'pills' && isSelected && 'bg-blue-600 text-white',
              variant === 'pills' && !isSelected && 'hover:bg-gray-200'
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

export default GenericSegmentedControl;
