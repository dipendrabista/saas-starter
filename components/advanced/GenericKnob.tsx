/**
 * Generic Knob Component
 * 
 * A circular knob control for precise value selection
 */

import React, { useState, useCallback, useRef, useEffect } from 'react';
import { cn } from '@/lib/utils';

export interface GenericKnobProps {
  value?: number;
  defaultValue?: number;
  min?: number;
  max?: number;
  step?: number;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'minimal' | 'thick';
  disabled?: boolean;
  className?: string;
  onChange?: (value: number) => void;
  onValueChange?: (value: number) => void;
  showValue?: boolean;
  showTicks?: boolean;
  tickCount?: number;
  label?: string;
  unit?: string;
}

export const GenericKnob: React.FC<GenericKnobProps> = ({
  value,
  defaultValue = 0,
  min = 0,
  max = 100,
  step = 1,
  size = 'md',
  variant = 'default',
  disabled = false,
  className,
  onChange,
  onValueChange,
  showValue = true,
  showTicks = true,
  tickCount = 8,
  label,
  unit = '',
}) => {
  const [internalValue, setInternalValue] = useState(
    value !== undefined ? value : defaultValue
  );
  const [isDragging, setIsDragging] = useState(false);
  const [startAngle, setStartAngle] = useState(0);
  const [startValue, setStartValue] = useState(0);
  const knobRef = useRef<HTMLDivElement>(null);

  const currentValue = value !== undefined ? value : internalValue;

  const sizeClasses = {
    sm: {
      container: 'w-16 h-16',
      knob: 'w-14 h-14',
      tick: 'w-0.5 h-2',
      value: 'text-xs',
      label: 'text-xs',
    },
    md: {
      container: 'w-20 h-20',
      knob: 'w-18 h-18',
      tick: 'w-0.5 h-3',
      value: 'text-sm',
      label: 'text-sm',
    },
    lg: {
      container: 'w-24 h-24',
      knob: 'w-22 h-22',
      tick: 'w-1 h-4',
      value: 'text-base',
      label: 'text-base',
    },
  };

  const variantClasses = {
    default: 'bg-gray-100 border-2 border-gray-300',
    minimal: 'bg-transparent border border-gray-200',
    thick: 'bg-gray-200 border-4 border-gray-400',
  };

  const getAngle = (val: number) => {
    const range = max - min;
    const normalizedValue = (val - min) / range;
    return (normalizedValue * 270) - 135; // -135 to 135 degrees
  };

  const getValueFromAngle = (angle: number) => {
    const normalizedAngle = (angle + 135) / 270;
    const rawValue = min + normalizedAngle * (max - min);
    const steppedValue = Math.round(rawValue / step) * step;
    return Math.min(Math.max(steppedValue, min), max);
  };

  const getAngleFromEvent = (e: MouseEvent | React.MouseEvent) => {
    if (!knobRef.current) return 0;
    
    const rect = knobRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    
    const deltaX = e.clientX - centerX;
    const deltaY = centerY - e.clientY; // Inverted Y axis
    
    return Math.atan2(deltaY, deltaX) * (180 / Math.PI);
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (disabled) return;
    
    setIsDragging(true);
    const angle = getAngleFromEvent(e);
    setStartAngle(angle);
    setStartValue(currentValue);
  };

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!isDragging || disabled) return;
    
    const currentAngle = getAngleFromEvent(e);
    const deltaAngle = currentAngle - startAngle;
    const newValue = getValueFromAngle(getAngle(startValue) + deltaAngle);
    
    setInternalValue(newValue);
    onChange?.(newValue);
    onValueChange?.(newValue);
  }, [isDragging, disabled, startAngle, startValue, min, max, step, onChange, onValueChange]);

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
          const angle = (i / (tickCount - 1)) * 270 - 135;
          const isActive = i <= Math.round(((currentValue - min) / (max - min)) * (tickCount - 1));
          
          return (
            <div
              key={i}
              className={cn(
                'absolute origin-bottom transition-colors duration-200',
                sizeClasses[size].tick,
                isActive ? 'bg-blue-600' : 'bg-gray-300'
              )}
              style={{
                left: '50%',
                bottom: '50%',
                transform: `translateX(-50%) rotate(${angle}deg) translateY(100%)`,
              }}
            />
          );
        })}
      </div>
    );
  };

  const renderValue = () => {
    if (!showValue) return null;

    return (
      <div className={cn(
        'absolute inset-0 flex items-center justify-center font-mono font-medium text-gray-700',
        sizeClasses[size].value
      )}>
        {Math.round(currentValue)}{unit}
      </div>
    );
  };

  return (
    <div className={cn('flex flex-col items-center space-y-2', className)}>
      {label && (
        <div className={cn(
          'text-gray-600 font-medium',
          sizeClasses[size].label
        )}>
          {label}
        </div>
      )}
      
      <div className={cn(
        'relative flex items-center justify-center',
        sizeClasses[size].container
      )}>
        <div
          ref={knobRef}
          className={cn(
            'relative rounded-full cursor-pointer transition-all duration-200',
            'hover:scale-105 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2',
            'active:scale-95',
            sizeClasses[size].knob,
            variantClasses[variant],
            disabled && 'cursor-not-allowed opacity-50'
          )}
          onMouseDown={handleMouseDown}
        >
          {/* Ticks */}
          {renderTicks()}
          
          {/* Value display */}
          {renderValue()}
          
          {/* Indicator line */}
          <div
            className="absolute w-0.5 bg-blue-600 origin-bottom transition-transform duration-200"
            style={{
              left: '50%',
              bottom: '50%',
              height: '40%',
              transform: `translateX(-50%) rotate(${getAngle(currentValue)}deg)`,
            }}
          />
          
          {/* Center dot */}
          <div className="absolute top-1/2 left-1/2 w-2 h-2 bg-blue-600 rounded-full transform -translate-x-1/2 -translate-y-1/2" />
        </div>
      </div>
    </div>
  );
};

export default GenericKnob;
