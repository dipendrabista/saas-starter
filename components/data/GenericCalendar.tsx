'use client';

import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Plus, Calendar as CalendarIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface CalendarEvent {
  id: string;
  title: string;
  start: Date;
  end: Date;
  color?: string;
  description?: string;
  allDay?: boolean;
  data?: any;
}

export interface GenericCalendarProps {
  events?: CalendarEvent[];
  onEventClick?: (event: CalendarEvent) => void;
  onEventAdd?: (date: Date) => void;
  onDateClick?: (date: Date) => void;
  onDateSelect?: (date: Date) => void;
  view?: 'month' | 'week' | 'day';
  showWeekends?: boolean;
  showTime?: boolean;
  showAddButton?: boolean;
  className?: string;
  headerClassName?: string;
  cellClassName?: string;
  eventClassName?: string;
}

export default function GenericCalendar({
  events = [],
  onEventClick,
  onEventAdd,
  onDateClick,
  onDateSelect,
  view = 'month',
  showWeekends = true,
  showTime = true,
  showAddButton = true,
  className,
  headerClassName,
  cellClassName,
  eventClassName
}: GenericCalendarProps) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    const days = [];
    
    // Previous month's trailing days
    const prevMonth = new Date(year, month - 1, 0);
    for (let i = startingDayOfWeek - 1; i >= 0; i--) {
      days.push({
        date: new Date(year, month - 1, prevMonth.getDate() - i),
        isCurrentMonth: false,
        isToday: false
      });
    }

    // Current month's days
    const today = new Date();
    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(year, month, day);
      days.push({
        date,
        isCurrentMonth: true,
        isToday: date.toDateString() === today.toDateString()
      });
    }

    // Next month's leading days
    const remainingDays = 42 - days.length; // 6 weeks * 7 days
    for (let day = 1; day <= remainingDays; day++) {
      days.push({
        date: new Date(year, month + 1, day),
        isCurrentMonth: false,
        isToday: false
      });
    }

    return days;
  };

  const getEventsForDate = (date: Date) => {
    return events.filter(event => {
      const eventDate = new Date(event.start);
      return eventDate.toDateString() === date.toDateString();
    });
  };

  const navigateMonth = (direction: 'prev' | 'next') => {
    setCurrentDate(prev => {
      const newDate = new Date(prev);
      if (direction === 'prev') {
        newDate.setMonth(prev.getMonth() - 1);
      } else {
        newDate.setMonth(prev.getMonth() + 1);
      }
      return newDate;
    });
  };

  const handleDateClick = (date: Date) => {
    setSelectedDate(date);
    onDateClick?.(date);
    onDateSelect?.(date);
  };

  const handleEventClick = (event: CalendarEvent, e: React.MouseEvent) => {
    e.stopPropagation();
    onEventClick?.(event);
  };

  const handleAddEvent = (date: Date, e: React.MouseEvent) => {
    e.stopPropagation();
    onEventAdd?.(date);
  };

  const days = getDaysInMonth(currentDate);

  return (
    <div className={cn('bg-white rounded-lg shadow-sm border', className)}>
      {/* Header */}
      <div className={cn('flex items-center justify-between p-4 border-b', headerClassName)}>
        <div className="flex items-center gap-4">
          <h2 className="text-xl font-semibold text-gray-900">
            {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
          </h2>
          
          <div className="flex items-center gap-2">
            <button
              onClick={() => navigateMonth('prev')}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              onClick={() => setCurrentDate(new Date())}
              className="px-3 py-1 text-sm text-gray-600 hover:text-gray-900 transition-colors"
            >
              Today
            </button>
            <button
              onClick={() => navigateMonth('next')}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-1">
            <button className="px-3 py-1 text-sm bg-white rounded shadow-sm">Month</button>
            <button className="px-3 py-1 text-sm text-gray-600 hover:text-gray-900">Week</button>
            <button className="px-3 py-1 text-sm text-gray-600 hover:text-gray-900">Day</button>
          </div>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="p-4">
        {/* Day Headers */}
        <div className="grid grid-cols-7 gap-1 mb-2">
          {dayNames.map(day => (
            <div key={day} className="p-2 text-center text-sm font-medium text-gray-500">
              {day}
            </div>
          ))}
        </div>

        {/* Calendar Days */}
        <div className="grid grid-cols-7 gap-1">
          {days.map((day, index) => {
            const dayEvents = getEventsForDate(day.date);
            const isSelected = selectedDate?.toDateString() === day.date.toDateString();
            
            return (
              <div
                key={index}
                className={cn(
                  'min-h-24 p-2 border border-gray-100 cursor-pointer transition-colors hover:bg-gray-50',
                  !day.isCurrentMonth && 'bg-gray-50 text-gray-400',
                  day.isToday && 'bg-blue-50 border-blue-200',
                  isSelected && 'bg-primary/10 border-primary',
                  cellClassName
                )}
                onClick={() => handleDateClick(day.date)}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className={cn(
                    'text-sm font-medium',
                    day.isToday && 'text-primary font-bold',
                    !day.isCurrentMonth && 'text-gray-400'
                  )}>
                    {day.date.getDate()}
                  </span>
                  
                  {showAddButton && day.isCurrentMonth && (
                    <button
                      onClick={(e) => handleAddEvent(day.date, e)}
                      className="p-1 hover:bg-gray-200 rounded opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Plus className="h-3 w-3 text-gray-400" />
                    </button>
                  )}
                </div>

                {/* Events */}
                <div className="space-y-1">
                  {dayEvents.slice(0, 3).map(event => (
                    <div
                      key={event.id}
                      onClick={(e) => handleEventClick(event, e)}
                      className={cn(
                        'text-xs p-1 rounded cursor-pointer truncate',
                        'hover:opacity-80 transition-opacity',
                        eventClassName
                      )}
                      style={{
                        backgroundColor: event.color || '#3b82f6',
                        color: 'white'
                      }}
                    >
                      {showTime && !event.allDay && (
                        <span className="font-medium">
                          {event.start.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} 
                        </span>
                      )}
                      <span className="ml-1">{event.title}</span>
                    </div>
                  ))}
                  
                  {dayEvents.length > 3 && (
                    <div className="text-xs text-gray-500">
                      +{dayEvents.length - 3} more
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
