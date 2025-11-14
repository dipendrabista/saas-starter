/**
 * Generic Date Picker Component
 * 
 * A flexible date picker component with customizable styling
 */

import React, { forwardRef, useState } from 'react';
import { Calendar, ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface GenericDatePickerProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size' | 'onChange'> {
  label?: string;
  error?: string;
  helperText?: string;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'outline' | 'filled';
  placeholder?: string;
  required?: boolean;
  className?: string;
  onChange?: (date: Date | null) => void;
  onValueChange?: (date: Date | null) => void;
  minDate?: Date;
  maxDate?: Date;
  showCalendar?: boolean;
  format?: 'MM/DD/YYYY' | 'DD/MM/YYYY' | 'YYYY-MM-DD';
}

export const GenericDatePicker = forwardRef<HTMLInputElement, GenericDatePickerProps>(
  ({
    label,
    error,
    helperText,
    size = 'md',
    variant = 'default',
    placeholder = 'Select date',
    required = false,
    className,
    onChange,
    onValueChange,
    minDate,
    maxDate,
    showCalendar = true,
    format = 'MM/DD/YYYY',
    ...props
  }, ref) => {
    const [isOpen, setIsOpen] = useState(false);
    const [selectedDate, setSelectedDate] = useState<Date | null>(null);
    const [currentMonth, setCurrentMonth] = useState(new Date());

    const sizeClasses = {
      sm: {
        input: 'h-8 px-3 text-sm',
        label: 'text-sm',
        helper: 'text-xs',
        calendar: 'text-sm',
      },
      md: {
        input: 'h-10 px-3 text-base',
        label: 'text-sm',
        helper: 'text-sm',
        calendar: 'text-base',
      },
      lg: {
        input: 'h-12 px-4 text-lg',
        label: 'text-base',
        helper: 'text-base',
        calendar: 'text-lg',
      },
    };

    const variantClasses = {
      default: 'border border-gray-300 bg-white focus:border-blue-500 focus:ring-blue-500',
      outline: 'border-2 border-gray-300 bg-transparent focus:border-blue-500 focus:ring-blue-500',
      filled: 'border-0 bg-gray-100 focus:bg-white focus:ring-2 focus:ring-blue-500',
    };

    const formatDate = (date: Date) => {
      const day = date.getDate().toString().padStart(2, '0');
      const month = (date.getMonth() + 1).toString().padStart(2, '0');
      const year = date.getFullYear();

      switch (format) {
        case 'DD/MM/YYYY':
          return `${day}/${month}/${year}`;
        case 'YYYY-MM-DD':
          return `${year}-${month}-${day}`;
        default:
          return `${month}/${day}/${year}`;
      }
    };

    const handleDateSelect = (date: Date) => {
      setSelectedDate(date);
      onChange?.(date);
      onValueChange?.(date);
      setIsOpen(false);
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = e.target.value;
      if (value) {
        const date = new Date(value);
        if (!isNaN(date.getTime())) {
          setSelectedDate(date);
          onChange?.(date);
          onValueChange?.(date);
        }
      } else {
        setSelectedDate(null);
        onChange?.(null);
        onValueChange?.(null);
      }
    };

    const renderCalendar = () => {
      if (!showCalendar || !isOpen) return null;

      const today = new Date();
      const firstDay = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1);
      const lastDay = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 0);
      const startDate = new Date(firstDay);
      startDate.setDate(startDate.getDate() - firstDay.getDay());

      const days = [];
      for (let i = 0; i < 42; i++) {
        const date = new Date(startDate);
        date.setDate(startDate.getDate() + i);
        days.push(date);
      }

      const isDateDisabled = (date: Date) => {
        if (minDate && date < minDate) return true;
        if (maxDate && date > maxDate) return true;
        return false;
      };

      const isDateSelected = (date: Date) => {
        return selectedDate && 
          date.getDate() === selectedDate.getDate() &&
          date.getMonth() === selectedDate.getMonth() &&
          date.getFullYear() === selectedDate.getFullYear();
      };

      const isToday = (date: Date) => {
        return date.getDate() === today.getDate() &&
          date.getMonth() === today.getMonth() &&
          date.getFullYear() === today.getFullYear();
      };

      return (
        <div className="absolute top-full left-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg z-50 p-4">
          <div className="flex items-center justify-between mb-4">
            <button
              onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1))}
              className="p-1 hover:bg-gray-100 rounded"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <h3 className="font-medium">
              {currentMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
            </h3>
            <button
              onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1))}
              className="p-1 hover:bg-gray-100 rounded"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
          
          <div className="grid grid-cols-7 gap-1 mb-2">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
              <div key={day} className="text-center text-sm font-medium text-gray-500 py-2">
                {day}
              </div>
            ))}
          </div>
          
          <div className="grid grid-cols-7 gap-1">
            {days.map((date, index) => (
              <button
                key={index}
                onClick={() => !isDateDisabled(date) && handleDateSelect(date)}
                disabled={isDateDisabled(date)}
                className={cn(
                  'w-8 h-8 text-sm rounded hover:bg-gray-100 transition-colors',
                  isDateSelected(date) && 'bg-blue-600 text-white hover:bg-blue-700',
                  isToday(date) && !isDateSelected(date) && 'bg-blue-100 text-blue-600',
                  isDateDisabled(date) && 'opacity-50 cursor-not-allowed',
                  date.getMonth() !== currentMonth.getMonth() && 'text-gray-400'
                )}
              >
                {date.getDate()}
              </button>
            ))}
          </div>
        </div>
      );
    };

    return (
      <div className="w-full relative">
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
          <input
            ref={ref}
            type="text"
            value={selectedDate ? formatDate(selectedDate) : ''}
            onChange={handleInputChange}
            onFocus={() => setIsOpen(true)}
            placeholder={placeholder}
            className={cn(
              'w-full rounded-md transition-colors duration-200',
              'focus:outline-none focus:ring-2 focus:ring-offset-0',
              'disabled:opacity-50 disabled:cursor-not-allowed',
              'placeholder:text-gray-400',
              sizeClasses[size].input,
              variantClasses[variant],
              error && 'border-red-500 focus:border-red-500 focus:ring-red-500',
              className
            )}
            {...props}
          />
          
          {showCalendar && (
            <button
              type="button"
              onClick={() => setIsOpen(!isOpen)}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              <Calendar className="h-4 w-4" />
            </button>
          )}
          
          {renderCalendar()}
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
  }
);

GenericDatePicker.displayName = 'GenericDatePicker';

export default GenericDatePicker;