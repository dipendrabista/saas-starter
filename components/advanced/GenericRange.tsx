/**
 * Generic Range Component
 * 
 * A range slider component for selecting values within a range
 */

import React, { useState, useCallback, useRef, useEffect } from 'react';
import { cn } from '@/lib/utils';

export interface GenericRangeProps {
  min?: number;
  max?: number;
  step?: number;
  value?: number | [number, number];
  defaultValue?: number | [number, number];
  disabled?: boolean;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'minimal' | 'thick';
  className?: string;
  onChange?: (value: number | [number, number]) => void;
  onValueChange?: (value: number | [number, number]) => void;
  marks?: Array<{ value: number; label: string }>;
  showLabels?: boolean;
  showValue?: boolean;
  orientation?: 'horizontal' | 'vertical';
}

export const GenericRange: React.FC<GenericRangeProps> = ({
  min = 0,
  max = 100,
  step = 1,
  value,
  defaultValue = min,
  disabled = false,
  size = 'md',
  variant = 'default',
  className,
  onChange,
  onValueChange,
  marks = [],
  showLabels = true,
  showValue = true,
  orientation = 'horizontal',
}) => {
  const [internalValue, setInternalValue] = useState<number | [number, number]>(
    value !== undefined ? value : defaultValue
  );
  const [isDragging, setIsDragging] = useState(false);
  const sliderRef = useRef<HTMLDivElement>(null);

  const currentValue = value !== undefined ? value : internalValue;
  const isRange = Array.isArray(currentValue);
  const currentMin = isRange ? currentValue[0] : min;
  const currentMax = isRange ? currentValue[1] : currentValue;

  const sizeClasses = {
    sm: {
      track: 'h-1',
      thumb: 'h-4 w-4',
      label: 'text-xs',
      value: 'text-xs',
    },
    md: {
      track: 'h-2',
      thumb: 'h-5 w-5',
      label: 'text-sm',
      value: 'text-sm',
    },
    lg: {
      track: 'h-3',
      thumb: 'h-6 w-6',
      label: 'text-base',
      value: 'text-base',
    },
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

  const handleMouseDown = (e: React.MouseEvent, thumbIndex?: number) => {
    if (disabled) return;
    
    setIsDragging(true);
    const newValue = getValueFromPosition(e.clientX);
    
    if (isRange && thumbIndex !== undefined) {
      const newRange = [...currentValue] as [number, number];
      newRange[thumbIndex] = newValue;
      setInternalValue(newRange);
      onChange?.(newRange);
      onValueChange?.(newRange);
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
      // Determine which thumb is closer to the new position
      const distToMin = Math.abs(newValue - currentMin);
      const distToMax = Math.abs(newValue - currentMax);
      
      if (distToMin < distToMax) {
        newRange[0] = newValue;
      } else {
        newRange[1] = newValue;
      }
      
      setInternalValue(newRange);
      onChange?.(newRange);
      onValueChange?.(newRange);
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

  const renderThumb = (thumbValue: number, index?: number) => (
    <div
      key={index}
      className={cn(
        'absolute bg-white border-2 border-blue-600 rounded-full cursor-pointer transition-all duration-200',
        'hover:scale-110 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2',
        'active:scale-105',
        sizeClasses[size].thumb,
        disabled && 'cursor-not-allowed opacity-50'
      )}
      style={{
        [orientation === 'horizontal' ? 'left' : 'bottom']: `${getPercentage(thumbValue)}%`,
        [orientation === 'horizontal' ? 'top' : 'left']: '50%',
        transform: orientation === 'horizontal' 
          ? 'translate(-50%, -50%)' 
          : 'translate(-50%, 50%)',
      }}
      onMouseDown={(e) => handleMouseDown(e, index)}
    />
  );

  const renderMarks = () => {
    if (marks.length === 0) return null;

    return (
      <div className={cn(
        'absolute inset-0',
        orientation === 'vertical' && 'flex flex-col justify-between'
      )}>
        {marks.map((mark) => (
          <div
            key={mark.value}
            className={cn(
              'absolute flex flex-col items-center',
              orientation === 'horizontal' 
                ? 'top-full mt-2' 
                : 'left-full ml-2'
            )}
            style={{
              [orientation === 'horizontal' ? 'left' : 'bottom']: `${getPercentage(mark.value)}%`,
              [orientation === 'horizontal' ? 'transform' : 'transform']: orientation === 'horizontal' 
                ? 'translateX(-50%)' 
                : 'translateY(50%)',
            }}
          >
            <div className={cn(
              'w-1 h-1 bg-gray-400 rounded-full',
              orientation === 'vertical' && 'w-1 h-1'
            )} />
            {showLabels && (
              <span className={cn(
                'text-gray-500 mt-1 whitespace-nowrap',
                sizeClasses[size].label
              )}>
                {mark.label}
              </span>
            )}
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className={cn(
      'relative',
      orientation === 'vertical' && 'h-64 w-8',
      className
    )}>
      <div
        ref={sliderRef}
        className={cn(
          'relative rounded-full cursor-pointer',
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
            'absolute bg-blue-600 rounded-full',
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

        {/* Thumbs */}
        {isRange ? (
          <>
            {renderThumb(currentMin, 0)}
            {renderThumb(currentMax, 1)}
          </>
        ) : (
          renderThumb(currentMax)
        )}

        {/* Marks */}
        {renderMarks()}
      </div>

      {/* Value display */}
      {showValue && (
        <div className={cn(
          'mt-2 text-center',
          sizeClasses[size].value,
          orientation === 'vertical' && 'absolute left-full ml-4 top-1/2 transform -translate-y-1/2'
        )}>
          {isRange ? `${currentMin} - ${currentMax}` : currentMax}
        </div>
      )}
    </div>
  );
};

export default GenericRange;
