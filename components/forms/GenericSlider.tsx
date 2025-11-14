/**
 * Generic Slider Component
 * 
 * A flexible slider component with customizable styling
 */

import React, { forwardRef, useState, useCallback, useRef, useEffect } from 'react';
import { cn } from '@/lib/utils';

export interface GenericSliderProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size' | 'onChange'> {
  label?: string;
  error?: string;
  helperText?: string;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'minimal' | 'thick';
  color?: 'blue' | 'green' | 'red' | 'purple' | 'orange';
  disabled?: boolean;
  required?: boolean;
  className?: string;
  onChange?: (value: number) => void;
  onValueChange?: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  showValue?: boolean;
  showTicks?: boolean;
  tickCount?: number;
  marks?: Array<{ value: number; label: string }>;
  orientation?: 'horizontal' | 'vertical';
  range?: boolean;
  value?: number | [number, number];
  defaultValue?: number | [number, number];
}

export const GenericSlider = forwardRef<HTMLInputElement, GenericSliderProps>(
  ({
    label,
    error,
    helperText,
    size = 'md',
    variant = 'default',
    color = 'blue',
    disabled = false,
    required = false,
    className,
    onChange,
    onValueChange,
    min = 0,
    max = 100,
    step = 1,
    showValue = true,
    showTicks = false,
    tickCount = 5,
    marks = [],
    orientation = 'horizontal',
    range = false,
    value,
    defaultValue = min,
    ...props
  }, ref) => {
    const [internalValue, setInternalValue] = useState<number | [number, number]>(
      value !== undefined ? value : defaultValue
    );
    const [isDragging, setIsDragging] = useState(false);
    const sliderRef = useRef<HTMLDivElement>(null);

    const currentValue = value !== undefined ? value : internalValue;
    const isRange = range || Array.isArray(currentValue);
    const currentMin = isRange ? (currentValue as [number, number])[0] : min;
    const currentMax = isRange ? (currentValue as [number, number])[1] : currentValue as number;

    const sizeClasses = {
      sm: {
        track: 'h-1',
        thumb: 'h-4 w-4',
        label: 'text-sm',
        helper: 'text-xs',
        value: 'text-xs',
      },
      md: {
        track: 'h-2',
        thumb: 'h-5 w-5',
        label: 'text-sm',
        helper: 'text-sm',
        value: 'text-sm',
      },
      lg: {
        track: 'h-3',
        thumb: 'h-6 w-6',
        label: 'text-base',
        helper: 'text-base',
        value: 'text-base',
      },
    };

    const colorClasses = {
      blue: 'bg-blue-600',
      green: 'bg-green-600',
      red: 'bg-red-600',
      purple: 'bg-purple-600',
      orange: 'bg-orange-600',
    };

    const variantClasses = {
      default: 'bg-gray-200',
      minimal: 'bg-gray-100',
      thick: 'bg-gray-300',
    };

    const getPercentage = (val: number) => {
      return ((val - min) / (max - min)) * 100;
    };

    const getValueFromPosition = (clientX: number) => {
      if (!sliderRef.current) return min;
      
      const rect = sliderRef.current.getBoundingClientRect();
      const percentage = orientation === 'horizontal' 
        ? (clientX - rect.left) / rect.width
        : (rect.bottom - clientX) / rect.height;
      
      const rawValue = min + percentage * (max - min);
      const steppedValue = Math.round(rawValue / step) * step;
      return Math.min(Math.max(steppedValue, min), max);
    };

    const handleMouseDown = (e: React.MouseEvent) => {
      if (disabled) return;
      
      setIsDragging(true);
      const newValue = getValueFromPosition(e.clientX);
      
      if (isRange) {
        const newRange = [...currentValue] as [number, number];
        const distToMin = Math.abs(newValue - currentMin);
        const distToMax = Math.abs(newValue - currentMax);
        
        if (distToMin < distToMax) {
          newRange[0] = newValue;
        } else {
          newRange[1] = newValue;
        }
        
        setInternalValue(newRange);
        onChange?.(newRange as any);
        onValueChange?.(newRange as any);
      } else {
        setInternalValue(newValue);
        onChange?.(newValue);
        onValueChange?.(newValue);
      }
    };

    const handleMouseMove = useCallback((e: MouseEvent) => {
      if (!isDragging || disabled) return;
      
      const newValue = getValueFromPosition(e.clientX);
      
      if (isRange) {
        const newRange = [...currentValue] as [number, number];
        const distToMin = Math.abs(newValue - currentMin);
        const distToMax = Math.abs(newValue - currentMax);
        
        if (distToMin < distToMax) {
          newRange[0] = newValue;
        } else {
          newRange[1] = newValue;
        }
        
        setInternalValue(newRange);
        onChange?.(newRange as any);
        onValueChange?.(newRange as any);
      } else {
        setInternalValue(newValue);
        onChange?.(newValue);
        onValueChange?.(newValue);
      }
    }, [isDragging, disabled, currentValue, currentMin, currentMax, min, max, step, onChange, onValueChange]);

    const handleMouseUp = useCallback(() => {
      setIsDragging(false);
    }, []);

    useEffect(() => {
      if (isDragging) {
        document.addEventListener('mousemove', handleMouseMove);
        document.addEventListener('mouseup', handleMouseUp);
        
        return () => {
          document.removeEventListener('mousemove', handleMouseMove);
          document.removeEventListener('mouseup', handleMouseUp);
        };
      }
    }, [isDragging, handleMouseMove, handleMouseUp]);

    const renderTicks = () => {
      if (!showTicks) return null;

      return (
        <div className="absolute inset-0">
          {Array.from({ length: tickCount }, (_, i) => {
            const tickValue = min + (i / (tickCount - 1)) * (max - min);
            const isActive = tickValue <= currentMax;
            
            return (
              <div
                key={i}
                className={cn(
                  'absolute w-1 h-1 bg-gray-400 rounded-full transition-colors duration-200',
                  isActive && colorClasses[color]
                )}
                style={{
                  left: `${getPercentage(tickValue)}%`,
                  top: '50%',
                  transform: 'translate(-50%, -50%)',
                }}
              />
            );
          })}
        </div>
      );
    };

    const renderMarks = () => {
      if (marks.length === 0) return null;

      return (
        <div className="absolute inset-0">
          {marks.map((mark) => (
            <div
              key={mark.value}
              className="absolute flex flex-col items-center"
              style={{
                left: `${getPercentage(mark.value)}%`,
                top: '100%',
                transform: 'translateX(-50%)',
              }}
            >
              <div className="w-1 h-1 bg-gray-400 rounded-full mb-1" />
              <span className={cn('text-gray-500 whitespace-nowrap', sizeClasses[size].value)}>
                {mark.label}
              </span>
            </div>
          ))}
        </div>
      );
    };

    return (
      <div className={cn('w-full', className)}>
        {label && (
          <label className={cn(
            'block font-medium text-gray-700 mb-2',
            sizeClasses[size].label,
            error && 'text-red-600'
          )}>
            {label}
            {required && <span className="text-red-500 ml-1">*</span>}
          </label>
        )}
        
        <div className="relative">
          <div
            ref={sliderRef}
            className={cn(
              'relative rounded-full cursor-pointer transition-all duration-200',
              sizeClasses[size].track,
              variantClasses[variant],
              orientation === 'vertical' && 'w-full h-full',
              disabled && 'cursor-not-allowed opacity-50'
            )}
            onMouseDown={handleMouseDown}
          >
            {/* Track fill */}
            <div
              className={cn(
                'absolute rounded-full transition-all duration-200',
                colorClasses[color],
                orientation === 'horizontal' ? 'h-full' : 'w-full'
              )}
              style={{
                [orientation === 'horizontal' ? 'width' : 'height']: isRange
                  ? `${getPercentage(currentMax) - getPercentage(currentMin)}%`
                  : `${getPercentage(currentMax)}%`,
                [orientation === 'horizontal' ? 'left' : 'bottom']: isRange
                  ? `${getPercentage(currentMin)}%`
                  : '0%',
              }}
            />

            {/* Ticks */}
            {renderTicks()}

            {/* Marks */}
            {renderMarks()}

            {/* Thumb */}
            <div
              className={cn(
                'absolute bg-white border-2 border-current rounded-full cursor-pointer transition-all duration-200',
                'hover:scale-110 focus:outline-none focus:ring-2 focus:ring-current focus:ring-offset-2',
                'active:scale-105',
                sizeClasses[size].thumb,
                colorClasses[color],
                disabled && 'cursor-not-allowed opacity-50'
              )}
              style={{
                [orientation === 'horizontal' ? 'left' : 'bottom']: `${getPercentage(currentMax)}%`,
                [orientation === 'horizontal' ? 'top' : 'left']: '50%',
                transform: orientation === 'horizontal' 
                  ? 'translate(-50%, -50%)' 
                  : 'translate(-50%, 50%)',
              }}
            />
          </div>
        </div>

        {/* Value display */}
        {showValue && (
          <div className={cn(
            'mt-2 text-center',
            sizeClasses[size].value,
            'text-gray-600'
          )}>
            {isRange ? `${currentMin} - ${currentMax}` : currentMax}
          </div>
        )}
        
        {(error || helperText) && (
          <div className="mt-2">
            {error && (
              <p className={cn('text-red-600', sizeClasses[size].helper)}>
                {error}
              </p>
            )}
            {helperText && !error && (
              <p className={cn('text-gray-500', sizeClasses[size].helper)}>
                {helperText}
              </p>
            )}
          </div>
        )}
      </div>
    );
  }
);

GenericSlider.displayName = 'GenericSlider';

export default GenericSlider;