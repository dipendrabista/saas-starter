/**
 * Generic Joystick Component
 * 
 * A joystick control for directional input
 */

import React, { useState, useCallback, useRef, useEffect } from 'react';
import { cn } from '@/lib/utils';

export interface JoystickPosition {
  x: number; // -1 to 1
  y: number; // -1 to 1
}

export interface GenericJoystickProps {
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'minimal' | 'gaming';
  disabled?: boolean;
  className?: string;
  onChange?: (position: JoystickPosition) => void;
  onValueChange?: (position: JoystickPosition) => void;
  deadzone?: number; // 0 to 1
  returnToCenter?: boolean;
  showAxes?: boolean;
  showPosition?: boolean;
  label?: string;
}

export const GenericJoystick: React.FC<GenericJoystickProps> = ({
  size = 'md',
  variant = 'default',
  disabled = false,
  className,
  onChange,
  onValueChange,
  deadzone = 0.1,
  returnToCenter = true,
  showAxes = true,
  showPosition = false,
  label,
}) => {
  const [position, setPosition] = useState<JoystickPosition>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [startPosition, setStartPosition] = useState<JoystickPosition>({ x: 0, y: 0 });
  const [startMouse, setStartMouse] = useState({ x: 0, y: 0 });
  const joystickRef = useRef<HTMLDivElement>(null);

  const sizeClasses = {
    sm: {
      container: 'w-20 h-20',
      knob: 'w-8 h-8',
      text: 'text-xs',
    },
    md: {
      container: 'w-24 h-24',
      knob: 'w-10 h-10',
      text: 'text-sm',
    },
    lg: {
      container: 'w-32 h-32',
      knob: 'w-12 h-12',
      text: 'text-base',
    },
  };

  const variantClasses = {
    default: 'bg-gray-100 border-2 border-gray-300',
    minimal: 'bg-transparent border border-gray-200',
    gaming: 'bg-gray-900 border-2 border-gray-700',
  };

  const getPositionFromEvent = (e: MouseEvent | React.MouseEvent) => {
    if (!joystickRef.current) return { x: 0, y: 0 };
    
    const rect = joystickRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    
    const deltaX = e.clientX - centerX;
    const deltaY = e.clientY - centerY;
    
    const maxDistance = rect.width / 2 - 20; // Account for knob size
    const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);
    const clampedDistance = Math.min(distance, maxDistance);
    
    const angle = Math.atan2(deltaY, deltaX);
    const x = (clampedDistance / maxDistance) * Math.cos(angle);
    const y = (clampedDistance / maxDistance) * Math.sin(angle);
    
    return { x, y };
  };

  const applyDeadzone = (pos: JoystickPosition) => {
    const magnitude = Math.sqrt(pos.x * pos.x + pos.y * pos.y);
    
    if (magnitude < deadzone) {
      return { x: 0, y: 0 };
    }
    
    const scale = (magnitude - deadzone) / (1 - deadzone);
    return {
      x: (pos.x / magnitude) * scale,
      y: (pos.y / magnitude) * scale,
    };
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (disabled) return;
    
    setIsDragging(true);
    const newPosition = getPositionFromEvent(e);
    setStartPosition(newPosition);
    setStartMouse({ x: e.clientX, y: e.clientY });
    
    const adjustedPosition = applyDeadzone(newPosition);
    setPosition(adjustedPosition);
    onChange?.(adjustedPosition);
    onValueChange?.(adjustedPosition);
  };

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!isDragging || disabled) return;
    
    const newPosition = getPositionFromEvent(e);
    const adjustedPosition = applyDeadzone(newPosition);
    
    setPosition(adjustedPosition);
    onChange?.(adjustedPosition);
    onValueChange?.(adjustedPosition);
  }, [isDragging, disabled, deadzone, onChange, onValueChange]);

  const handleMouseUp = useCallback(() => {
    if (!isDragging) return;
    
    setIsDragging(false);
    
    if (returnToCenter) {
      setPosition({ x: 0, y: 0 });
      onChange?.({ x: 0, y: 0 });
      onValueChange?.({ x: 0, y: 0 });
    }
  }, [isDragging, returnToCenter, onChange, onValueChange]);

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

  const renderAxes = () => {
    if (!showAxes) return null;

    return (
      <>
        {/* Horizontal axis */}
        <div className="absolute top-1/2 left-2 right-2 h-px bg-gray-300" />
        {/* Vertical axis */}
        <div className="absolute left-1/2 top-2 bottom-2 w-px bg-gray-300" />
      </>
    );
  };

  const renderPosition = () => {
    if (!showPosition) return null;

    return (
      <div className={cn(
        'absolute -bottom-6 left-1/2 transform -translate-x-1/2 text-center',
        sizeClasses[size].text,
        'text-gray-600 font-mono'
      )}>
        X: {position.x.toFixed(2)} Y: {position.y.toFixed(2)}
      </div>
    );
  };

  return (
    <div className={cn('flex flex-col items-center space-y-2', className)}>
      {label && (
        <div className={cn(
          'text-gray-600 font-medium',
          sizeClasses[size].text
        )}>
          {label}
        </div>
      )}
      
      <div className="relative">
        <div
          ref={joystickRef}
          className={cn(
            'relative rounded-full cursor-pointer transition-all duration-200',
            'hover:scale-105 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2',
            sizeClasses[size].container,
            variantClasses[variant],
            disabled && 'cursor-not-allowed opacity-50'
          )}
          onMouseDown={handleMouseDown}
        >
          {/* Axes */}
          {renderAxes()}
          
          {/* Knob */}
          <div
            className={cn(
              'absolute bg-white border-2 border-blue-600 rounded-full transition-all duration-200',
              'hover:scale-110 active:scale-95',
              sizeClasses[size].knob
            )}
            style={{
              left: `calc(50% + ${position.x * 40}px)`,
              top: `calc(50% + ${position.y * 40}px)`,
              transform: 'translate(-50%, -50%)',
            }}
          />
        </div>
        
        {/* Position display */}
        {renderPosition()}
      </div>
    </div>
  );
};

export default GenericJoystick;
