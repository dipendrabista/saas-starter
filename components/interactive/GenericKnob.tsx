/**
 * Generic Knob Component
 * 
 * Advanced knob control with validation and theme support
 */

'use client';

import React, { useState, useRef, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { AlertCircle } from 'lucide-react';

export interface GenericKnobProps {
  value?: number;
  defaultValue?: number;
  min?: number;
  max?: number;
  step?: number;
  disabled?: boolean;
  showValue?: boolean;
  showTicks?: boolean;
  showLabels?: boolean;
  formatValue?: (value: number) => string;
  size?: number;
  validation?: {
    isValid: boolean;
    message?: string;
  };
  variant?: 'default' | 'primary' | 'success' | 'warning' | 'error';
  theme?: 'default' | 'primary' | 'success' | 'warning' | 'error';
  className?: string;
  onChange?: (value: number) => void;
}

export default function GenericKnob({
  value,
  defaultValue = 0,
  min = 0,
  max = 100,
  step = 1,
  disabled = false,
  showValue = true,
  showTicks = true,
  showLabels = false,
  formatValue,
  size = 120,
  validation,
  variant = 'default',
  theme = 'default',
  className,
  onChange
}: GenericKnobProps) {
  const [internalValue, setInternalValue] = useState(value !== undefined ? value : defaultValue);
  const [isDragging, setIsDragging] = useState(false);
  const [startAngle, setStartAngle] = useState(0);
  const [startValue, setStartValue] = useState(0);
  const knobRef = useRef<HTMLDivElement>(null);

  const currentValue = value !== undefined ? value : internalValue;
  const isValid = validation ? validation.isValid : true;
  const hasError = validation && !validation.isValid;

  const angleRange = 270; // 270 degrees for the knob
  const startAngleOffset = 135; // Start from bottom-left
  const valueToAngle = (val: number) => 
    ((val - min) / (max - min)) * angleRange - startAngleOffset;
  const angleToValue = (angle: number) => {
    const normalizedAngle = (angle + startAngleOffset) / angleRange;
    return min + normalizedAngle * (max - min);
  };

  const currentAngle = valueToAngle(currentValue);

  const variantClasses = {
    default: 'text-gray-600',
    primary: 'text-blue-600',
    success: 'text-green-600',
    warning: 'text-yellow-600',
    error: 'text-red-600'
  };

  const trackClasses = {
    default: 'stroke-gray-200',
    primary: 'stroke-blue-200',
    success: 'stroke-green-200',
    warning: 'stroke-yellow-200',
    error: 'stroke-red-200'
  };

  const progressClasses = {
    default: 'stroke-blue-500',
    primary: 'stroke-blue-600',
    success: 'stroke-green-600',
    warning: 'stroke-yellow-600',
    error: 'stroke-red-600'
  };

  const errorClasses = hasError ? 'stroke-red-500' : '';
  const successClasses = isValid && !hasError ? 'stroke-green-500' : '';

  const handleMouseDown = (e: React.MouseEvent) => {
    if (disabled) return;
    
    e.preventDefault();
    setIsDragging(true);
    setStartAngle(getAngleFromEvent(e));
    setStartValue(currentValue);
  };

  const handleMouseMove = (e: MouseEvent) => {
    if (!isDragging || !knobRef.current) return;
    
    const currentAngle = getAngleFromEvent(e);
    const angleDiff = currentAngle - startAngle;
    const valueDiff = (angleDiff / angleRange) * (max - min);
    const newValue = Math.min(Math.max(startValue + valueDiff, min), max);
    
    const steppedValue = Math.round(newValue / step) * step;
    setInternalValue(steppedValue);
    onChange?.(steppedValue);
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const getAngleFromEvent = (e: MouseEvent | React.MouseEvent) => {
    if (!knobRef.current) return 0;
    
    const rect = knobRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const deltaX = e.clientX - centerX;
    const deltaY = e.clientY - centerY;
    
    return Math.atan2(deltaY, deltaX) * (180 / Math.PI);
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
  }, [isDragging, startAngle, startValue]);

  const renderValue = (val: number) => {
    return formatValue ? formatValue(val) : val.toString();
  };

  const renderTicks = () => {
    if (!showTicks) return null;
    
    const tickCount = 8;
    const ticks = [];
    const radius = (size - 20) / 2;
    
    for (let i = 0; i <= tickCount; i++) {
      const angle = (i / tickCount) * angleRange - startAngleOffset;
      const x1 = Math.cos(angle * Math.PI / 180) * (radius - 10) + size / 2;
      const y1 = Math.sin(angle * Math.PI / 180) * (radius - 10) + size / 2;
      const x2 = Math.cos(angle * Math.PI / 180) * (radius - 5) + size / 2;
      const y2 = Math.sin(angle * Math.PI / 180) * (radius - 5) + size / 2;
      
      ticks.push(
        <line
          key={i}
          x1={x1}
          y1={y1}
          x2={x2}
          y2={y2}
          stroke="currentColor"
          strokeWidth="2"
          className="text-gray-400"
        />
      );
    }
    
    return ticks;
  };

  const renderLabels = () => {
    if (!showLabels) return null;
    
    const labels = [];
    const radius = (size - 20) / 2;
    
    for (let i = 0; i <= 4; i++) {
      const value = min + (i / 4) * (max - min);
      const angle = (i / 4) * angleRange - startAngleOffset;
      const x = Math.cos(angle * Math.PI / 180) * (radius - 20) + size / 2;
      const y = Math.sin(angle * Math.PI / 180) * (radius - 20) + size / 2;
      
      labels.push(
        <text
          key={i}
          x={x}
          y={y}
          textAnchor="middle"
          dominantBaseline="middle"
          className="text-xs fill-gray-500"
        >
          {renderValue(value)}
        </text>
      );
    }
    
    return labels;
  };

  return (
    <div className={cn('flex flex-col items-center', className)}>
      {/* Knob */}
      <div
        ref={knobRef}
        className={cn(
          'relative cursor-pointer select-none',
          disabled && 'opacity-50 cursor-not-allowed'
        )}
        style={{ width: size, height: size }}
        onMouseDown={handleMouseDown}
      >
        <svg
          width={size}
          height={size}
          className="transform -rotate-90"
        >
          {/* Track */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={(size - 20) / 2}
            fill="none"
            strokeWidth="8"
            className={cn(
              trackClasses[theme],
              errorClasses,
              successClasses
            )}
          />
          
          {/* Progress */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={(size - 20) / 2}
            fill="none"
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={`${(currentAngle + startAngleOffset) * Math.PI * (size - 20) / 180} ${Math.PI * (size - 20)}`}
            className={cn(
              progressClasses[theme],
              errorClasses,
              successClasses
            )}
          />
          
          {/* Ticks */}
          {renderTicks()}
          
          {/* Labels */}
          {renderLabels()}
          
          {/* Handle */}
          <circle
            cx={size / 2 + Math.cos((currentAngle + startAngleOffset) * Math.PI / 180) * ((size - 20) / 2)}
            cy={size / 2 + Math.sin((currentAngle + startAngleOffset) * Math.PI / 180) * ((size - 20) / 2)}
            r="8"
            fill="white"
            stroke="currentColor"
            strokeWidth="2"
            className={cn(
              progressClasses[theme],
              errorClasses,
              successClasses
            )}
          />
        </svg>
      </div>

      {/* Value Display */}
      {showValue && (
        <div className={cn(
          'mt-4 text-lg font-semibold',
          variantClasses[theme],
          hasError && 'text-red-600',
          isValid && !hasError && 'text-green-600'
        )}>
          {renderValue(currentValue)}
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
