/**
 * Generic Date Time Picker Component
 * 
 * A combined date and time picker component
 */

import React, { useState } from 'react';
import { Calendar, Clock } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface GenericDateTimePickerProps {
  value?: Date;
  defaultValue?: Date;
  onChange?: (date: Date | null) => void;
  label?: string;
  error?: string;
  helperText?: string;
  placeholder?: string;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'outline' | 'filled';
  showDate?: boolean;
  showTime?: boolean;
  minDate?: Date;
  maxDate?: Date;
  format?: 'MM/DD/YYYY HH:mm' | 'DD/MM/YYYY HH:mm' | 'YYYY-MM-DD HH:mm';
  className?: string;
}

export const GenericDateTimePicker: React.FC<GenericDateTimePickerProps> = ({
  value,
  defaultValue,
  onChange,
  label,
  error,
  helperText,
  placeholder = 'Select date and time',
  size = 'md',
  variant = 'default',
  showDate = true,
  showTime = true,
  minDate,
  maxDate,
  format = 'MM/DD/YYYY HH:mm',
  className,
}) => {
  const [selectedDate, setSelectedDate] = useState<Date | null>(value || defaultValue || null);
  const [timeValue, setTimeValue] = useState(
    value || defaultValue
      ? `${(value || defaultValue)!.getHours().toString().padStart(2, '0')}:${(value || defaultValue)!.getMinutes().toString().padStart(2, '0')}`
      : ''
  );

  const sizeClasses = {
    sm: {
      input: 'h-8 px-3 text-sm',
      label: 'text-sm',
      helper: 'text-xs',
    },
    md: {
      input: 'h-10 px-3 text-base',
      label: 'text-sm',
      helper: 'text-sm',
    },
    lg: {
      input: 'h-12 px-4 text-lg',
      label: 'text-base',
      helper: 'text-base',
    },
  };

  const variantClasses = {
    default: 'border border-gray-300 bg-white focus:border-blue-500 focus:ring-blue-500',
    outline: 'border-2 border-gray-300 bg-transparent focus:border-blue-500 focus:ring-blue-500',
    filled: 'border-0 bg-gray-100 focus:bg-white focus:ring-2 focus:ring-blue-500',
  };

  const handleDateChange = (date: Date | null) => {
    setSelectedDate(date);
    if (date && timeValue) {
      const [hours, minutes] = timeValue.split(':').map(Number);
      date.setHours(hours || 0, minutes || 0);
      onChange?.(date);
    } else {
      onChange?.(date);
    }
  };

  const handleTimeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newTime = e.target.value;
    setTimeValue(newTime);
    
    if (selectedDate && newTime) {
      const [hours, minutes] = newTime.split(':').map(Number);
      const newDate = new Date(selectedDate);
      newDate.setHours(hours || 0, minutes || 0);
      onChange?.(newDate);
    }
  };

  const formatDateTime = (date: Date | null) => {
    if (!date) return '';
    
    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = date.getFullYear();
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');

    switch (format) {
      case 'DD/MM/YYYY HH:mm':
        return `${day}/${month}/${year} ${hours}:${minutes}`;
      case 'YYYY-MM-DD HH:mm':
        return `${year}-${month}-${day} ${hours}:${minutes}`;
      default:
        return `${month}/${day}/${year} ${hours}:${minutes}`;
    }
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
        </label>
      )}
      
      <div className="flex items-center space-x-2">
        {showDate && (
          <div className="relative flex-1">
            <input
              type="text"
              value={selectedDate ? formatDateTime(selectedDate).split(' ')[0] : ''}
              placeholder={placeholder}
              readOnly
              className={cn(
                'w-full rounded-md transition-colors focus:outline-none focus:ring-2 focus:ring-offset-0',
                sizeClasses[size].input,
                variantClasses[variant],
                error && 'border-red-500 focus:border-red-500 focus:ring-red-500'
              )}
            />
            <Calendar className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
          </div>
        )}

        {showTime && (
          <div className="relative">
            <input
              type="time"
              value={timeValue}
              onChange={handleTimeChange}
              className={cn(
                'rounded-md transition-colors focus:outline-none focus:ring-2 focus:ring-offset-0',
                sizeClasses[size].input,
                variantClasses[variant],
                error && 'border-red-500 focus:border-red-500 focus:ring-red-500'
              )}
            />
            <Clock className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
          </div>
        )}
      </div>
      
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
};

export default GenericDateTimePicker;
