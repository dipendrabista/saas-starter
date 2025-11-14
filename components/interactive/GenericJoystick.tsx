/**
 * Generic Joystick Component
 * 
 * Advanced joystick control with validation and theme support
 */

'use client';

import React, { useState, useRef, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { AlertCircle } from 'lucide-react';

export interface GenericJoystickProps {
  value?: { x: number; y: number };
  defaultValue?: { x: number; y: number };
  disabled?: boolean;
  showValue?: boolean;
  showAxes?: boolean;
  deadzone?: number;
  size?: number;
  validation?: {
    isValid: boolean;
    message?: string;
  };
  variant?: 'default' | 'primary' | 'success' | 'warning' | 'error';
  theme?: 'default' | 'primary' | 'success' | 'warning' | 'error';
  className?: string;
  onChange?: (value: { x: number; y: number }) => void;
}

export default function GenericJoystick({
  value,
  defaultValue = { x: 0, y: 0 },
  disabled = false,
  showValue = true,
  showAxes = true,
  deadzone = 0.1,
  size = 120,
  validation,
  variant = 'default',
  theme = 'default',
  className,
  onChange
}: GenericJoystickProps) {
  const [internalValue, setInternalValue] = useState<{ x: number; y: number }>(
    value !== undefined ? value : defaultValue
  );
  const [isDragging, setIsDragging] = useState(false);
  const [startPosition, setStartPosition] = useState({ x: 0, y: 0 });
  const [startValue, setStartValue] = useState({ x: 0, y: 0 });
  const joystickRef = useRef<HTMLDivElement>(null);

  const currentValue = value !== undefined ? value : internalValue;
  const isValid = validation ? validation.isValid : true;
  const hasError = validation && !validation.isValid;

  const variantClasses = {
    default: 'text-gray-600',
    primary: 'text-blue-600',
    success: 'text-green-600',
    warning: 'text-yellow-600',
    error: 'text-red-600'
  };

  const trackClasses = {
    default: 'bg-gray-200',
    primary: 'bg-blue-200',
    success: 'bg-green-200',
    warning: 'bg-yellow-200',
    error: 'bg-red-200'
  };

  const handleClasses = {
    default: 'bg-blue-500',
    primary: 'bg-blue-600',
    success: 'bg-green-600',
    warning: 'bg-yellow-600',
    error: 'bg-red-600'
  };

  const errorClasses = hasError ? 'bg-red-500' : '';
  const successClasses = isValid && !hasError ? 'bg-green-500' : '';

  const getPositionFromEvent = (e: MouseEvent | React.MouseEvent) => {
    if (!joystickRef.current) return { x: 0, y: 0 };
    
    const rect = joystickRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    
    const deltaX = e.clientX - centerX;
    const deltaY = e.clientY - centerY;
    
    const maxDistance = (size - 40) / 2;
    const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);
    
    if (distance > maxDistance) {
      const angle = Math.atan2(deltaY, deltaX);
      return {
        x: Math.cos(angle) * maxDistance,
        y: Math.sin(angle) * maxDistance
      };
    }
    
    return { x: deltaX, y: deltaY };
  };

  const positionToValue = (position: { x: number; y: number }) => {
    const maxDistance = (size - 40) / 2;
    const distance = Math.sqrt(position.x * position.x + position.y * position.y);
    
    if (distance < deadzone * maxDistance) {
      return { x: 0, y: 0 };
    }
    
    return {
      x: position.x / maxDistance,
      y: position.y / maxDistance
    };
  };

  const valueToPosition = (value: { x: number; y: number }) => {
    const maxDistance = (size - 40) / 2;
    return {
      x: value.x * maxDistance,
      y: value.y * maxDistance
    };
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (disabled) return;
    
    e.preventDefault();
    setIsDragging(true);
    const position = getPositionFromEvent(e);
    setStartPosition(position);
    setStartValue(currentValue);
  };

  const handleMouseMove = (e: MouseEvent) => {
    if (!isDragging || !joystickRef.current) return;
    
    const position = getPositionFromEvent(e);
    const newValue = positionToValue(position);
    
    setInternalValue(newValue);
    onChange?.(newValue);
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    if (disabled) return;
    
    e.preventDefault();
    const touch = e.touches[0];
    const mouseEvent = {
      clientX: touch.clientX,
      clientY: touch.clientY
    } as MouseEvent;
    
    setIsDragging(true);
    const position = getPositionFromEvent(mouseEvent);
    setStartPosition(position);
    setStartValue(currentValue);
  };

  const handleTouchMove = (e: TouchEvent) => {
    if (!isDragging || !joystickRef.current) return;
    
    e.preventDefault();
    const touch = e.touches[0];
    const mouseEvent = {
      clientX: touch.clientX,
      clientY: touch.clientY
    } as MouseEvent;
    
    const position = getPositionFromEvent(mouseEvent);
    const newValue = positionToValue(position);
    
    setInternalValue(newValue);
    onChange?.(newValue);
  };

  const handleTouchEnd = () => {
    setIsDragging(false);
  };

  useEffect(() => {
    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      document.addEventListener('touchmove', handleTouchMove);
      document.addEventListener('touchend', handleTouchEnd);
    }

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
      document.removeEventListener('touchmove', handleTouchMove);
      document.removeEventListener('touchend', handleTouchEnd);
    };
  }, [isDragging, startPosition, startValue]);

  const position = valueToPosition(currentValue);
  const distance = Math.sqrt(currentValue.x * currentValue.x + currentValue.y * currentValue.y);

  return (
    <div className={cn('flex flex-col items-center', className)}>
      {/* Joystick */}
      <div
        ref={joystickRef}
        className={cn(
          'relative rounded-full cursor-pointer select-none',
          'focus:outline-none focus:ring-2 focus:ring-opacity-20',
          disabled && 'opacity-50 cursor-not-allowed'
        )}
        style={{ width: size, height: size }}
        onMouseDown={handleMouseDown}
        onTouchStart={handleTouchStart}
      >
        {/* Track */}
        <div
          className={cn(
            'absolute inset-0 rounded-full border-2 border-white shadow-lg',
            trackClasses[theme],
            errorClasses,
            successClasses
          )}
        />

        {/* Axes */}
        {showAxes && (
          <>
            <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-white bg-opacity-30 transform -translate-y-1/2" />
            <div className="absolute left-1/2 top-0 bottom-0 w-0.5 bg-white bg-opacity-30 transform -translate-x-1/2" />
          </>
        )}

        {/* Handle */}
        <div
          className={cn(
            'absolute w-8 h-8 rounded-full border-2 border-white shadow-lg transform -translate-x-1/2 -translate-y-1/2',
            'transition-transform duration-100',
            handleClasses[theme],
            errorClasses,
            successClasses
          )}
          style={{
            left: `calc(50% + ${position.x}px)`,
            top: `calc(50% + ${position.y}px)`
          }}
        />

        {/* Deadzone Indicator */}
        {deadzone > 0 && (
          <div
            className="absolute rounded-full border border-white border-opacity-50 transform -translate-x-1/2 -translate-y-1/2"
            style={{
              left: '50%',
              top: '50%',
              width: `${deadzone * (size - 40)}px`,
              height: `${deadzone * (size - 40)}px`
            }}
          />
        )}
      </div>

      {/* Value Display */}
      {showValue && (
        <div className="mt-4 space-y-1">
          <div className={cn(
            'text-sm font-medium',
            variantClasses[theme],
            hasError && 'text-red-600',
            isValid && !hasError && 'text-green-600'
          )}>
            X: {currentValue.x.toFixed(2)}
          </div>
          <div className={cn(
            'text-sm font-medium',
            variantClasses[theme],
            hasError && 'text-red-600',
            isValid && !hasError && 'text-green-600'
          )}>
            Y: {currentValue.y.toFixed(2)}
          </div>
          <div className={cn(
            'text-xs text-gray-500',
            hasError && 'text-red-500',
            isValid && !hasError && 'text-green-500'
          )}>
            Distance: {distance.toFixed(2)}
          </div>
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
