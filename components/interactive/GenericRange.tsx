/**
 * Generic Range Component
 * 
 * Advanced range slider with validation and theme support
 */

'use client';

import React, { useState, useRef, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { AlertCircle } from 'lucide-react';

export interface GenericRangeProps {
  value?: number | [number, number];
  defaultValue?: number | [number, number];
  min?: number;
  max?: number;
  step?: number;
  disabled?: boolean;
  range?: boolean;
  showValue?: boolean;
  showTicks?: boolean;
  showLabels?: boolean;
  formatValue?: (value: number) => string;
  validation?: {
    isValid: boolean;
    message?: string;
  };
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'primary' | 'success' | 'warning' | 'error';
  theme?: 'default' | 'primary' | 'success' | 'warning' | 'error';
  className?: string;
  onChange?: (value: number | [number, number]) => void;
}

export default function GenericRange({
  value,
  defaultValue = 0,
  min = 0,
  max = 100,
  step = 1,
  disabled = false,
  range = false,
  showValue = true,
  showTicks = false,
  showLabels = false,
  formatValue,
  validation,
  size = 'md',
  variant = 'default',
  theme = 'default',
  className,
  onChange
}: GenericRangeProps) {
  const [internalValue, setInternalValue] = useState<number | [number, number]>(
    value !== undefined ? value : defaultValue
  );
  const [isDragging, setIsDragging] = useState(false);
  const [dragHandle, setDragHandle] = useState<'min' | 'max' | null>(null);
  const sliderRef = useRef<HTMLDivElement>(null);
  const minHandleRef = useRef<HTMLDivElement>(null);
  const maxHandleRef = useRef<HTMLDivElement>(null);

  const currentValue = value !== undefined ? value : internalValue;
  const isValid = validation ? validation.isValid : true;
  const hasError = validation && !validation.isValid;

  const sizeClasses = {
    sm: 'h-2',
    md: 'h-3',
    lg: 'h-4'
  };

  const handleSizeClasses = {
    sm: 'h-4 w-4',
    md: 'h-5 w-5',
    lg: 'h-6 w-6'
  };

  const variantClasses = {
    default: 'bg-gray-200',
    primary: 'bg-blue-200',
    success: 'bg-green-200',
    warning: 'bg-yellow-200',
    error: 'bg-red-200'
  };

  const activeClasses = {
    default: 'bg-blue-500',
    primary: 'bg-blue-600',
    success: 'bg-green-600',
    warning: 'bg-yellow-600',
    error: 'bg-red-600'
  };

  const errorClasses = hasError ? 'bg-red-200' : '';
  const successClasses = isValid && !hasError ? 'bg-green-200' : '';

  const getPercentage = (val: number) => ((val - min) / (max - min)) * 100;

  const getValueFromPosition = (clientX: number) => {
    if (!sliderRef.current) return min;
    
    const rect = sliderRef.current.getBoundingClientRect();
    const percentage = (clientX - rect.left) / rect.width;
    const value = min + percentage * (max - min);
    return Math.round(value / step) * step;
  };

  const clampValue = (val: number) => Math.min(Math.max(val, min), max);

  const handleMouseDown = (e: React.MouseEvent, handle: 'min' | 'max') => {
    if (disabled) return;
    
    e.preventDefault();
    setIsDragging(true);
    setDragHandle(handle);
  };

  const handleMouseMove = (e: MouseEvent) => {
    if (!isDragging || !sliderRef.current) return;
    
    const newValue = clampValue(getValueFromPosition(e.clientX));
    
    if (range) {
      const current = currentValue as [number, number];
      if (dragHandle === 'min') {
        const newRange: [number, number] = [Math.min(newValue, current[1]), current[1]];
        setInternalValue(newRange);
        onChange?.(newRange);
      } else if (dragHandle === 'max') {
        const newRange: [number, number] = [current[0], Math.max(newValue, current[0])];
        setInternalValue(newRange);
        onChange?.(newRange);
      }
    } else {
      setInternalValue(newValue);
      onChange?.(newValue);
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
    setDragHandle(null);
  };

  useEffect(() => {
    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, dragHandle, currentValue]);

  const handleTrackClick = (e: React.MouseEvent) => {
    if (disabled || range) return;
    
    const newValue = clampValue(getValueFromPosition(e.clientX));
    setInternalValue(newValue);
    onChange?.(newValue);
  };

  const renderValue = (val: number) => {
    return formatValue ? formatValue(val) : val.toString();
  };

  const renderTicks = () => {
    if (!showTicks) return null;
    
    const tickCount = 5;
    const ticks = [];
    
    for (let i = 0; i <= tickCount; i++) {
      const tickValue = min + (i / tickCount) * (max - min);
      const percentage = getPercentage(tickValue);
      
      ticks.push(
        <div
          key={i}
          className="absolute w-0.5 h-2 bg-gray-400"
          style={{ left: `${percentage}%`, transform: 'translateX(-50%)' }}
        />
      );
    }
    
    return ticks;
  };

  const renderLabels = () => {
    if (!showLabels) return null;
    
    return (
      <div className="flex justify-between text-xs text-gray-500 mt-2">
        <span>{renderValue(min)}</span>
        <span>{renderValue(max)}</span>
      </div>
    );
  };

  if (range) {
    const [minVal, maxVal] = currentValue as [number, number];
    const minPercentage = getPercentage(minVal);
    const maxPercentage = getPercentage(maxVal);

    return (
      <div className={cn('w-full', className)}>
        {/* Range Slider */}
        <div className="relative">
          {/* Track */}
          <div
            ref={sliderRef}
            className={cn(
              'relative rounded-full cursor-pointer',
              sizeClasses[size],
              variantClasses[theme],
              errorClasses,
              successClasses,
              disabled && 'opacity-50 cursor-not-allowed'
            )}
            onClick={handleTrackClick}
          >
            {/* Active Range */}
            <div
              className={cn(
                'absolute h-full rounded-full',
                activeClasses[theme],
                hasError && 'bg-red-500',
                isValid && !hasError && 'bg-green-500'
              )}
              style={{
                left: `${minPercentage}%`,
                width: `${maxPercentage - minPercentage}%`
              }}
            />

            {/* Ticks */}
            {renderTicks()}

            {/* Min Handle */}
            <div
              ref={minHandleRef}
              className={cn(
                'absolute top-1/2 transform -translate-y-1/2 rounded-full border-2 border-white shadow-md cursor-pointer',
                'focus:outline-none focus:ring-2 focus:ring-opacity-20',
                handleSizeClasses[size],
                activeClasses[theme],
                hasError && 'bg-red-500',
                isValid && !hasError && 'bg-green-500',
                disabled && 'cursor-not-allowed'
              )}
              style={{ left: `${minPercentage}%`, transform: 'translate(-50%, -50%)' }}
              onMouseDown={(e) => handleMouseDown(e, 'min')}
            />

            {/* Max Handle */}
            <div
              ref={maxHandleRef}
              className={cn(
                'absolute top-1/2 transform -translate-y-1/2 rounded-full border-2 border-white shadow-md cursor-pointer',
                'focus:outline-none focus:ring-2 focus:ring-opacity-20',
                handleSizeClasses[size],
                activeClasses[theme],
                hasError && 'bg-red-500',
                isValid && !hasError && 'bg-green-500',
                disabled && 'cursor-not-allowed'
              )}
              style={{ left: `${maxPercentage}%`, transform: 'translate(-50%, -50%)' }}
              onMouseDown={(e) => handleMouseDown(e, 'max')}
            />
          </div>

          {/* Labels */}
          {renderLabels()}
        </div>

        {/* Values */}
        {showValue && (
          <div className="flex justify-between mt-2 text-sm">
            <span className="font-medium">{renderValue(minVal)}</span>
            <span className="font-medium">{renderValue(maxVal)}</span>
          </div>
        )}

        {/* Validation Message */}
        {validation && validation.message && (
          <div className={cn(
            'mt-2 text-sm flex items-center gap-1',
            hasError ? 'text-red-600' : 'text-green-600'
          )}>
            <AlertCircle className="h-4 w-4" />
            {validation.message}
          </div>
        )}
      </div>
    );
  }

  const singleValue = currentValue as number;
  const percentage = getPercentage(singleValue);

  return (
    <div className={cn('w-full', className)}>
      {/* Single Range Slider */}
      <div className="relative">
        {/* Track */}
        <div
          ref={sliderRef}
          className={cn(
            'relative rounded-full cursor-pointer',
            sizeClasses[size],
            variantClasses[theme],
            errorClasses,
            successClasses,
            disabled && 'opacity-50 cursor-not-allowed'
          )}
          onClick={handleTrackClick}
        >
          {/* Active Range */}
          <div
            className={cn(
              'absolute h-full rounded-full',
              activeClasses[theme],
              hasError && 'bg-red-500',
              isValid && !hasError && 'bg-green-500'
            )}
            style={{ width: `${percentage}%` }}
          />

          {/* Ticks */}
          {renderTicks()}

          {/* Handle */}
          <div
            className={cn(
              'absolute top-1/2 transform -translate-y-1/2 rounded-full border-2 border-white shadow-md cursor-pointer',
              'focus:outline-none focus:ring-2 focus:ring-opacity-20',
              handleSizeClasses[size],
              activeClasses[theme],
              hasError && 'bg-red-500',
              isValid && !hasError && 'bg-green-500',
              disabled && 'cursor-not-allowed'
            )}
            style={{ left: `${percentage}%`, transform: 'translate(-50%, -50%)' }}
            onMouseDown={(e) => handleMouseDown(e, 'min')}
          />
        </div>

        {/* Labels */}
        {renderLabels()}
      </div>

      {/* Value */}
      {showValue && (
        <div className="mt-2 text-sm font-medium text-center">
          {renderValue(singleValue)}
        </div>
      )}

      {/* Validation Message */}
      {validation && validation.message && (
        <div className={cn(
          'mt-2 text-sm flex items-center gap-1',
          hasError ? 'text-red-600' : 'text-green-600'
        )}>
          <AlertCircle className="h-4 w-4" />
          {validation.message}
        </div>
      )}
    </div>
  );
}
