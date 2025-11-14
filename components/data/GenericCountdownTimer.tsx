/**
 * Generic Countdown Timer Component
 * 
 * A countdown timer component
 */

import React, { useState, useEffect, useRef } from 'react';
import { Clock, Play, Pause, RotateCcw } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface GenericCountdownTimerProps {
  initialTime?: number; // in seconds
  autoStart?: boolean;
  onComplete?: () => void;
  onTick?: (remaining: number) => void;
  showControls?: boolean;
  format?: 'default' | 'compact' | 'verbose';
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'circular' | 'minimal';
  className?: string;
}

export const GenericCountdownTimer: React.FC<GenericCountdownTimerProps> = ({
  initialTime = 60,
  autoStart = false,
  onComplete,
  onTick,
  showControls = true,
  format = 'default',
  size = 'md',
  variant = 'default',
  className,
}) => {
  const [time, setTime] = useState(initialTime);
  const [isRunning, setIsRunning] = useState(autoStart);
  const [isPaused, setIsPaused] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (isRunning && !isPaused && time > 0) {
      intervalRef.current = setInterval(() => {
        setTime((prev) => {
          const newTime = prev - 1;
          if (newTime <= 0) {
            setIsRunning(false);
            onComplete?.();
            return 0;
          }
          onTick?.(newTime);
          return newTime;
        });
      }, 1000);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isRunning, isPaused, time, onComplete, onTick]);

  const formatTime = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    if (format === 'compact') {
      if (hours > 0) {
        return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
      }
      return `${minutes}:${secs.toString().padStart(2, '0')}`;
    }

    if (format === 'verbose') {
      const parts: string[] = [];
      if (hours > 0) parts.push(`${hours} hour${hours !== 1 ? 's' : ''}`);
      if (minutes > 0) parts.push(`${minutes} minute${minutes !== 1 ? 's' : ''}`);
      if (secs > 0 || parts.length === 0) parts.push(`${secs} second${secs !== 1 ? 's' : ''}`);
      return parts.join(', ');
    }

    // Default format
    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  };

  const handleStart = () => {
    setIsRunning(true);
    setIsPaused(false);
  };

  const handlePause = () => {
    setIsPaused(true);
    setIsRunning(false);
  };

  const handleReset = () => {
    setTime(initialTime);
    setIsRunning(false);
    setIsPaused(false);
  };

  const sizeClasses = {
    sm: 'text-2xl',
    md: 'text-4xl',
    lg: 'text-6xl',
  };

  const percentage = (time / initialTime) * 100;

  if (variant === 'circular') {
    const radius = size === 'sm' ? 40 : size === 'lg' ? 60 : 50;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (percentage / 100) * circumference;

    return (
      <div className={cn('flex flex-col items-center space-y-4', className)}>
        <div className="relative">
          <svg
            className={cn('transform -rotate-90', size === 'sm' ? 'w-24 h-24' : size === 'lg' ? 'w-32 h-32' : 'w-28 h-28')}
          >
            <circle
              cx="50%"
              cy="50%"
              r={radius}
              stroke="currentColor"
              strokeWidth="4"
              fill="none"
              className="text-gray-200"
            />
            <circle
              cx="50%"
              cy="50%"
              r={radius}
              stroke="currentColor"
              strokeWidth="4"
              fill="none"
              strokeDasharray={circumference}
              strokeDashoffset={offset}
              className="text-blue-500 transition-all duration-1000"
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className={cn('font-mono font-bold', sizeClasses[size])}>
              {formatTime(time)}
            </span>
          </div>
        </div>
        {showControls && (
          <div className="flex items-center space-x-2">
            {!isRunning && !isPaused && (
              <button
                onClick={handleStart}
                className="p-2 bg-blue-500 text-white rounded-full hover:bg-blue-600 transition-colors"
              >
                <Play className="h-4 w-4" />
              </button>
            )}
            {isRunning && (
              <button
                onClick={handlePause}
                className="p-2 bg-yellow-500 text-white rounded-full hover:bg-yellow-600 transition-colors"
              >
                <Pause className="h-4 w-4" />
              </button>
            )}
            <button
              onClick={handleReset}
              className="p-2 bg-gray-500 text-white rounded-full hover:bg-gray-600 transition-colors"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    );
  }

  if (variant === 'minimal') {
    return (
      <div className={cn('inline-flex items-center space-x-2', className)}>
        <Clock className="h-4 w-4 text-gray-500" />
        <span className={cn('font-mono font-medium', sizeClasses[size])}>
          {formatTime(time)}
        </span>
      </div>
    );
  }

  return (
    <div className={cn('flex flex-col items-center space-y-4 p-6 border rounded-lg', className)}>
      <div className="flex items-center space-x-2">
        <Clock className="h-5 w-5 text-gray-500" />
        <span className={cn('font-mono font-bold', sizeClasses[size])}>
          {formatTime(time)}
        </span>
      </div>
      {showControls && (
        <div className="flex items-center space-x-2">
          {!isRunning && !isPaused && (
            <button
              onClick={handleStart}
              className="flex items-center space-x-1 px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition-colors"
            >
              <Play className="h-4 w-4" />
              <span>Start</span>
            </button>
          )}
          {isRunning && (
            <button
              onClick={handlePause}
              className="flex items-center space-x-1 px-4 py-2 bg-yellow-500 text-white rounded-md hover:bg-yellow-600 transition-colors"
            >
              <Pause className="h-4 w-4" />
              <span>Pause</span>
            </button>
          )}
          <button
            onClick={handleReset}
            className="flex items-center space-x-1 px-4 py-2 bg-gray-500 text-white rounded-md hover:bg-gray-600 transition-colors"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Reset</span>
          </button>
        </div>
      )}
    </div>
  );
};

export default GenericCountdownTimer;
