/**
 * Generic Counter Component
 * 
 * A numeric counter with increment/decrement controls
 */

import React, { useState, useCallback } from 'react';
import { Minus, Plus } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface GenericCounterProps {
  value: number;
  min?: number;
  max?: number;
  step?: number;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'outline' | 'minimal';
  disabled?: boolean;
  className?: string;
  onChange?: (value: number) => void;
  onIncrement?: (value: number) => void;
  onDecrement?: (value: number) => void;
  formatValue?: (value: number) => string;
}

export const GenericCounter: React.FC<GenericCounterProps> = ({
  value,
  min = 0,
  max = 100,
  step = 1,
  size = 'md',
  variant = 'default',
  disabled = false,
  className,
  onChange,
  onIncrement,
  onDecrement,
  formatValue = (val) => val.toString(),
}) => {
  const [internalValue, setInternalValue] = useState(value);

  const currentValue = value !== undefined ? value : internalValue;

  const sizeClasses = {
    sm: {
      container: 'h-8',
      button: 'h-8 w-8',
      input: 'text-sm px-2',
      icon: 'h-3 w-3',
    },
    md: {
      container: 'h-10',
      button: 'h-10 w-10',
      input: 'text-base px-3',
      icon: 'h-4 w-4',
    },
    lg: {
      container: 'h-12',
      button: 'h-12 w-12',
      input: 'text-lg px-4',
      icon: 'h-5 w-5',
    },
  };

  const variantClasses = {
    default: 'border border-gray-300 bg-white',
    outline: 'border-2 border-gray-300 bg-transparent',
    minimal: 'border-0 bg-gray-100',
  };

  const handleIncrement = useCallback(() => {
    const newValue = Math.min(currentValue + step, max);
    if (newValue !== currentValue) {
      setInternalValue(newValue);
      onChange?.(newValue);
      onIncrement?.(newValue);
    }
  }, [currentValue, step, max, onChange, onIncrement]);

  const handleDecrement = useCallback(() => {
    const newValue = Math.max(currentValue - step, min);
    if (newValue !== currentValue) {
      setInternalValue(newValue);
      onChange?.(newValue);
      onDecrement?.(newValue);
    }
  }, [currentValue, step, min, onChange, onDecrement]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const inputValue = parseInt(e.target.value, 10);
    if (!isNaN(inputValue)) {
      const clampedValue = Math.min(Math.max(inputValue, min), max);
      setInternalValue(clampedValue);
      onChange?.(clampedValue);
    }
  };

  const canIncrement = currentValue < max && !disabled;
  const canDecrement = currentValue > min && !disabled;

  return (
    <div className={cn(
      'flex items-center rounded-md',
      sizeClasses[size].container,
      variantClasses[variant],
      disabled && 'opacity-50 cursor-not-allowed',
      className
    )}>
      <button
        onClick={handleDecrement}
        disabled={!canDecrement}
        className={cn(
          'flex items-center justify-center rounded-l-md transition-colors duration-200',
          'hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-inset',
          'disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-transparent',
          sizeClasses[size].button
        )}
      >
        <Minus className={sizeClasses[size].icon} />
      </button>

      <input
        type="number"
        value={formatValue(currentValue)}
        onChange={handleInputChange}
        disabled={disabled}
        min={min}
        max={max}
        step={step}
        className={cn(
          'flex-1 text-center border-0 bg-transparent focus:outline-none focus:ring-0',
          'disabled:cursor-not-allowed',
          sizeClasses[size].input
        )}
      />

      <button
        onClick={handleIncrement}
        disabled={!canIncrement}
        className={cn(
          'flex items-center justify-center rounded-r-md transition-colors duration-200',
          'hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-inset',
          'disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-transparent',
          sizeClasses[size].button
        )}
      >
        <Plus className={sizeClasses[size].icon} />
      </button>
    </div>
  );
};

export default GenericCounter;
