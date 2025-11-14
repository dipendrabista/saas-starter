'use client';

import React, { useState } from 'react';
import { Clock, ChevronUp, ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface GenericTimePickerProps {
  value?: string;
  onChange?: (time: string) => void;
  format?: '12h' | '24h';
  disabled?: boolean;
  label?: string;
  description?: string;
  error?: string;
  required?: boolean;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  showSeconds?: boolean;
  step?: number;
}

export default function GenericTimePicker({
  value = '',
  onChange,
  format = '24h',
  disabled = false,
  label,
  description,
  error,
  required = false,
  className,
  size = 'md',
  showSeconds = false,
  step = 1
}: GenericTimePickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [time, setTime] = useState(() => {
    if (value) {
      const [hours, minutes, seconds] = value.split(':');
      return {
        hours: parseInt(hours) || 0,
        minutes: parseInt(minutes) || 0,
        seconds: parseInt(seconds) || 0,
        period: format === '12h' ? (parseInt(hours) >= 12 ? 'PM' : 'AM') : undefined
      };
    }
    return {
      hours: 0,
      minutes: 0,
      seconds: 0,
      period: format === '12h' ? 'AM' : undefined
    };
  });

  const sizeClasses = {
    sm: 'h-8 px-3 text-sm',
    md: 'h-10 px-4 text-base',
    lg: 'h-12 px-4 text-lg'
  };

  const iconSizes = {
    sm: 'h-4 w-4',
    md: 'h-5 w-5',
    lg: 'h-6 w-6'
  };

  const formatTime = (hours: number, minutes: number, seconds: number, period?: string) => {
    if (format === '12h') {
      const displayHours = hours === 0 ? 12 : hours > 12 ? hours - 12 : hours;
      const timeStr = `${displayHours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
      return showSeconds ? `${timeStr}:${seconds.toString().padStart(2, '0')} ${period}` : `${timeStr} ${period}`;
    } else {
      const timeStr = `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
      return showSeconds ? `${timeStr}:${seconds.toString().padStart(2, '0')}` : timeStr;
    }
  };

  const handleTimeChange = (field: 'hours' | 'minutes' | 'seconds', delta: number) => {
    const newTime = { ...time };
    
    if (field === 'hours') {
      if (format === '12h') {
        newTime.hours = Math.max(1, Math.min(12, newTime.hours + delta));
      } else {
        newTime.hours = Math.max(0, Math.min(23, newTime.hours + delta));
      }
    } else if (field === 'minutes') {
      newTime.minutes = Math.max(0, Math.min(59, newTime.minutes + delta));
    } else if (field === 'seconds') {
      newTime.seconds = Math.max(0, Math.min(59, newTime.seconds + delta));
    }

    setTime(newTime);
    const timeString = format === '12h' 
      ? `${newTime.hours.toString().padStart(2, '0')}:${newTime.minutes.toString().padStart(2, '0')}${showSeconds ? `:${newTime.seconds.toString().padStart(2, '0')}` : ''} ${newTime.period}`
      : `${newTime.hours.toString().padStart(2, '0')}:${newTime.minutes.toString().padStart(2, '0')}${showSeconds ? `:${newTime.seconds.toString().padStart(2, '0')}` : ''}`;
    onChange?.(timeString);
  };

  const handlePeriodToggle = () => {
    const newTime = { ...time };
    newTime.period = newTime.period === 'AM' ? 'PM' : 'AM';
    setTime(newTime);
    const timeString = `${newTime.hours.toString().padStart(2, '0')}:${newTime.minutes.toString().padStart(2, '0')}${showSeconds ? `:${newTime.seconds.toString().padStart(2, '0')}` : ''} ${newTime.period}`;
    onChange?.(timeString);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const inputValue = e.target.value;
    const timeRegex = format === '12h' 
      ? /^(\d{1,2}):(\d{2})(?::(\d{2}))?\s*(AM|PM)$/i
      : /^(\d{1,2}):(\d{2})(?::(\d{2}))?$/;
    
    const match = inputValue.match(timeRegex);
    if (match) {
      const hours = parseInt(match[1]);
      const minutes = parseInt(match[2]);
      const seconds = match[3] ? parseInt(match[3]) : 0;
      const period = format === '12h' ? match[4].toUpperCase() : undefined;
      
      if (format === '12h') {
        const adjustedHours = period === 'PM' && hours !== 12 ? hours + 12 : 
                             period === 'AM' && hours === 12 ? 0 : hours;
        setTime({ hours: adjustedHours, minutes, seconds, period });
      } else {
        setTime({ hours, minutes, seconds, period });
      }
      onChange?.(inputValue);
    }
  };

  return (
    <div className={cn('relative', className)}>
      {label && (
        <label className="block text-sm font-medium text-gray-700 mb-2">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}
      
      {description && (
        <p className="text-sm text-gray-500 mb-2">{description}</p>
      )}

      <div className="relative">
        <input
          type="text"
          value={formatTime(time.hours, time.minutes, time.seconds, time.period)}
          onChange={handleInputChange}
          onFocus={() => setIsOpen(true)}
          onBlur={() => setTimeout(() => setIsOpen(false), 200)}
          placeholder={format === '12h' ? '12:00 AM' : '00:00'}
          disabled={disabled}
          required={required}
          className={cn(
            'w-full pr-10 pl-10 border rounded-lg transition-colors',
            'focus:outline-none focus:ring-2 focus:ring-primary/20',
            'disabled:bg-gray-50 disabled:text-gray-500 disabled:cursor-not-allowed',
            error ? 'border-red-500' : 'border-gray-300 focus:border-primary',
            sizeClasses[size]
          )}
        />
        
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <Clock className={cn('text-gray-400', iconSizes[size])} />
        </div>

        <button
          type="button"
          onClick={() => !disabled && setIsOpen(!isOpen)}
          disabled={disabled}
          className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
        >
          <ChevronDown className={iconSizes[size]} />
        </button>
      </div>

      {isOpen && (
        <div className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg p-4">
          <div className="flex items-center justify-center gap-4">
            {/* Hours */}
            <div className="text-center">
              <button
                onClick={() => handleTimeChange('hours', 1)}
                disabled={disabled}
                className="p-1 hover:bg-gray-100 rounded"
              >
                <ChevronUp className="h-4 w-4" />
              </button>
              <div className="text-2xl font-mono font-bold py-2">
                {format === '12h' ? (time.hours === 0 ? 12 : time.hours > 12 ? time.hours - 12 : time.hours) : time.hours}
              </div>
              <button
                onClick={() => handleTimeChange('hours', -1)}
                disabled={disabled}
                className="p-1 hover:bg-gray-100 rounded"
              >
                <ChevronDown className="h-4 w-4" />
              </button>
            </div>

            <div className="text-2xl font-bold text-gray-400">:</div>

            {/* Minutes */}
            <div className="text-center">
              <button
                onClick={() => handleTimeChange('minutes', 1)}
                disabled={disabled}
                className="p-1 hover:bg-gray-100 rounded"
              >
                <ChevronUp className="h-4 w-4" />
              </button>
              <div className="text-2xl font-mono font-bold py-2">
                {time.minutes.toString().padStart(2, '0')}
              </div>
              <button
                onClick={() => handleTimeChange('minutes', -1)}
                disabled={disabled}
                className="p-1 hover:bg-gray-100 rounded"
              >
                <ChevronDown className="h-4 w-4" />
              </button>
            </div>

            {/* Seconds */}
            {showSeconds && (
              <>
                <div className="text-2xl font-bold text-gray-400">:</div>
                <div className="text-center">
                  <button
                    onClick={() => handleTimeChange('seconds', 1)}
                    disabled={disabled}
                    className="p-1 hover:bg-gray-100 rounded"
                  >
                    <ChevronUp className="h-4 w-4" />
                  </button>
                  <div className="text-2xl font-mono font-bold py-2">
                    {time.seconds.toString().padStart(2, '0')}
                  </div>
                  <button
                    onClick={() => handleTimeChange('seconds', -1)}
                    disabled={disabled}
                    className="p-1 hover:bg-gray-100 rounded"
                  >
                    <ChevronDown className="h-4 w-4" />
                  </button>
                </div>
              </>
            )}

            {/* AM/PM Toggle */}
            {format === '12h' && (
              <div className="text-center">
                <button
                  onClick={handlePeriodToggle}
                  disabled={disabled}
                  className="p-2 hover:bg-gray-100 rounded text-lg font-bold"
                >
                  {time.period}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {error && (
        <p className="mt-1 text-sm text-red-600">{error}</p>
      )}
    </div>
  );
}
