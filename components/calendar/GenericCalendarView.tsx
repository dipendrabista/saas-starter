/**
 * Calendar View Component
 * 
 * Multi-view calendar with month, week, and day views
 */

'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { Badge } from '@/components/common/Badge';
import { 
  ChevronLeft, 
  ChevronRight, 
  Calendar as CalendarIcon,
  Clock,
  Users,
  MapPin,
  Plus,
  MoreHorizontal,
  Grid3X3,
  List,
  CalendarDays
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface CalendarEvent {
  id: string;
  title: string;
  description?: string;
  startTime: Date;
  endTime: Date;
  allDay?: boolean;
  location?: string;
  attendees?: string[];
  color?: string;
  status?: 'confirmed' | 'tentative' | 'cancelled';
  type?: 'meeting' | 'appointment' | 'reminder' | 'deadline' | 'personal';
  recurring?: {
    pattern: 'daily' | 'weekly' | 'monthly' | 'yearly';
    interval: number;
    endDate?: Date;
  };
}

interface GenericCalendarViewProps {
  events: CalendarEvent[];
  currentDate?: Date;
  view?: 'month' | 'week' | 'day';
  onDateChange?: (date: Date) => void;
  onViewChange?: (view: 'month' | 'week' | 'day') => void;
  onEventClick?: (event: CalendarEvent) => void;
  onEventCreate?: (date: Date, time?: string) => void;
  onEventUpdate?: (event: CalendarEvent) => void;
  onEventDelete?: (eventId: string) => void;
  className?: string;
  theme?: 'default' | 'minimal' | 'modern' | 'dark';
  size?: 'sm' | 'md' | 'lg';
  enableEventCreation?: boolean;
  enableEventEditing?: boolean;
  enableEventDeletion?: boolean;
  enableDragDrop?: boolean;
  enableRecurringEvents?: boolean;
  enableTimeZoneSupport?: boolean;
  enableMultiSelect?: boolean;
  enableExport?: boolean;
  enableImport?: boolean;
}

export default function GenericCalendarView({
  events = [],
  currentDate = new Date(),
  view = 'month',
  onDateChange,
  onViewChange,
  onEventClick,
  onEventCreate,
  onEventUpdate,
  onEventDelete,
  className = '',
  theme = 'default',
  size = 'md',
  enableEventCreation = true,
  enableEventEditing = true,
  enableEventDeletion = true,
  enableDragDrop = true,
  enableRecurringEvents = true,
  enableTimeZoneSupport = true,
  enableMultiSelect = true,
  enableExport = true,
  enableImport = true
}: GenericCalendarViewProps) {
  const [selectedDate, setSelectedDate] = useState(currentDate);
  const [currentView, setCurrentView] = useState(view);
  const [selectedEvents, setSelectedEvents] = useState<string[]>([]);
  const [hoveredDate, setHoveredDate] = useState<Date | null>(null);

  // Update selected date when currentDate prop changes
  useEffect(() => {
    setSelectedDate(currentDate);
  }, [currentDate]);

  // Navigation functions
  const navigateDate = (direction: 'prev' | 'next') => {
    const newDate = new Date(selectedDate);
    
    switch (currentView) {
      case 'month':
        newDate.setMonth(newDate.getMonth() + (direction === 'next' ? 1 : -1));
        break;
      case 'week':
        newDate.setDate(newDate.getDate() + (direction === 'next' ? 7 : -7));
        break;
      case 'day':
        newDate.setDate(newDate.getDate() + (direction === 'next' ? 1 : -1));
        break;
    }
    
    setSelectedDate(newDate);
    onDateChange?.(newDate);
  };

  const goToToday = () => {
    const today = new Date();
    setSelectedDate(today);
    onDateChange?.(today);
  };

  const changeView = (newView: 'month' | 'week' | 'day') => {
    setCurrentView(newView);
    onViewChange?.(newView);
  };

  // Get events for a specific date
  const getEventsForDate = (date: Date): CalendarEvent[] => {
    return events.filter(event => {
      const eventDate = new Date(event.startTime);
      return eventDate.toDateString() === date.toDateString();
    });
  };

  // Get events for a date range
  const getEventsForRange = (startDate: Date, endDate: Date): CalendarEvent[] => {
    return events.filter(event => {
      const eventDate = new Date(event.startTime);
      return eventDate >= startDate && eventDate <= endDate;
    });
  };

  // Format date for display
  const formatDate = (date: Date): string => {
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  // Get month view data
  const getMonthViewData = () => {
    const year = selectedDate.getFullYear();
    const month = selectedDate.getMonth();
    
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startDate = new Date(firstDay);
    startDate.setDate(startDate.getDate() - firstDay.getDay());
    
    const days = [];
    const current = new Date(startDate);
    
    for (let i = 0; i < 42; i++) {
      days.push(new Date(current));
      current.setDate(current.getDate() + 1);
    }
    
    return days;
  };

  // Get week view data
  const getWeekViewData = () => {
    const startOfWeek = new Date(selectedDate);
    startOfWeek.setDate(startOfWeek.getDate() - startOfWeek.getDay());
    
    const days = [];
    for (let i = 0; i < 7; i++) {
      const day = new Date(startOfWeek);
      day.setDate(startOfWeek.getDate() + i);
      days.push(day);
    }
    
    return days;
  };

  // Get day view hours
  const getDayViewHours = () => {
    const hours = [];
    for (let i = 0; i < 24; i++) {
      hours.push(i);
    }
    return hours;
  };

  // Event handlers
  const handleEventClick = (event: CalendarEvent) => {
    onEventClick?.(event);
  };

  const handleDateClick = (date: Date) => {
    if (enableEventCreation) {
      onEventCreate?.(date);
    }
  };

  const handleEventSelect = (eventId: string) => {
    if (enableMultiSelect) {
      setSelectedEvents(prev => 
        prev.includes(eventId) 
          ? prev.filter(id => id !== eventId)
          : [...prev, eventId]
      );
    }
  };

  // Theme classes - aligned with SaaS starter app
  const themeClasses = {
    default: 'bg-white border border-gray-200 shadow-sm',
    minimal: 'bg-transparent border-0',
    modern: 'bg-white/95 backdrop-blur-sm border border-gray-200/50 shadow-md',
    dark: 'bg-white border border-gray-200 shadow-sm'
  };

  const sizeClasses = {
    sm: 'h-96',
    md: 'h-[600px]',
    lg: 'h-[800px]'
  };

  return (
    <div className={cn(
      'w-full rounded-lg',
      themeClasses[theme],
      sizeClasses[size],
      className
    )}>
      {/* Header */}
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-4">
            <h2 className="text-xl font-semibold text-gray-900">
              {formatDate(selectedDate)}
            </h2>
            <div className="flex items-center space-x-2">
              <Button
                size="sm"
                variant="outline"
                onClick={() => navigateDate('prev')}
              >
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={goToToday}
              >
                Today
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => navigateDate('next')}
              >
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            {/* View Toggle */}
            <div className="flex items-center bg-muted rounded-lg p-1">
              <Button
                size="sm"
                variant={currentView === 'month' ? 'default' : 'ghost'}
                onClick={() => changeView('month')}
              >
                <Grid3X3 className="w-4 h-4" />
              </Button>
              <Button
                size="sm"
                variant={currentView === 'week' ? 'default' : 'ghost'}
                onClick={() => changeView('week')}
              >
                <List className="w-4 h-4" />
              </Button>
              <Button
                size="sm"
                variant={currentView === 'day' ? 'default' : 'ghost'}
                onClick={() => changeView('day')}
              >
                <CalendarDays className="w-4 h-4" />
              </Button>
            </div>
            
            {enableEventCreation && (
              <Button
                size="sm"
                onClick={() => onEventCreate?.(selectedDate)}
              >
                <Plus className="w-4 h-4 mr-2" />
                New Event
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Calendar Content */}
      <div className="flex-1 overflow-hidden">
        {currentView === 'month' && (
          <div className="h-full p-4">
            {/* Month Header */}
            <div className="grid grid-cols-7 gap-1 mb-2">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                <div key={day} className="p-2 text-center text-sm font-medium text-gray-500">
                  {day}
                </div>
              ))}
            </div>
            
            {/* Month Grid */}
            <div className="grid grid-cols-7 gap-1 flex-1">
              {getMonthViewData().map((date, index) => {
                const isCurrentMonth = date.getMonth() === selectedDate.getMonth();
                const isToday = date.toDateString() === new Date().toDateString();
                const dayEvents = getEventsForDate(date);
                
                return (
                  <div
                    key={index}
                    className={cn(
                      'min-h-[80px] p-1 border border-gray-200 rounded cursor-pointer hover:bg-gray-50',
                      !isCurrentMonth && 'opacity-50',
                      isToday && 'bg-blue-50 border-blue-200'
                    )}
                    onClick={() => handleDateClick(date)}
                    onMouseEnter={() => setHoveredDate(date)}
                    onMouseLeave={() => setHoveredDate(null)}
                  >
                    <div className="text-sm font-medium mb-1">
                      {date.getDate()}
                    </div>
                    
                    <div className="space-y-1">
                      {dayEvents.slice(0, 3).map(event => (
                        <div
                          key={event.id}
                          className={cn(
                            'text-xs p-1 rounded truncate cursor-pointer',
                            event.color || 'bg-blue-500 text-white'
                          )}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleEventClick(event);
                          }}
                        >
                          {event.title}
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
        )}

        {currentView === 'week' && (
          <div className="h-full p-4">
            {/* Week Header */}
            <div className="grid grid-cols-7 gap-1 mb-2">
              {getWeekViewData().map((date, index) => (
                <div key={index} className="text-center">
                  <div className="text-sm font-medium text-muted-foreground">
                    {date.toLocaleDateString('en-US', { weekday: 'short' })}
                  </div>
                  <div className={cn(
                    'text-lg font-semibold p-2 rounded',
                    date.toDateString() === new Date().toDateString() && 'bg-primary text-primary-foreground'
                  )}>
                    {date.getDate()}
                  </div>
                </div>
              ))}
            </div>
            
            {/* Week Grid */}
            <div className="grid grid-cols-7 gap-1 flex-1">
              {getWeekViewData().map((date, index) => {
                const dayEvents = getEventsForDate(date);
                
                return (
                  <div key={index} className="min-h-[400px] border border-border/50 rounded p-2">
                    <div className="space-y-1">
                      {dayEvents.map(event => (
                        <div
                          key={event.id}
                          className={cn(
                            'text-xs p-2 rounded cursor-pointer',
                            event.color || 'bg-blue-500 text-white'
                          )}
                          onClick={() => handleEventClick(event)}
                        >
                          <div className="font-medium">{event.title}</div>
                          {!event.allDay && (
                            <div className="text-xs opacity-75">
                              {new Date(event.startTime).toLocaleTimeString('en-US', {
                                hour: 'numeric',
                                minute: '2-digit'
                              })}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {currentView === 'day' && (
          <div className="h-full p-4">
            {/* Day Header */}
            <div className="text-center mb-4">
              <h3 className="text-lg font-semibold">
                {selectedDate.toLocaleDateString('en-US', {
                  weekday: 'long',
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                })}
              </h3>
            </div>
            
            {/* Day Grid */}
            <div className="grid grid-cols-1 gap-1 flex-1">
              {getDayViewHours().map(hour => {
                const hourEvents = events.filter(event => {
                  const eventHour = new Date(event.startTime).getHours();
                  return eventHour === hour;
                });
                
                return (
                  <div key={hour} className="flex min-h-[60px] border-b border-border/50">
                    <div className="w-16 text-sm text-muted-foreground p-2">
                      {hour === 0 ? '12 AM' : hour < 12 ? `${hour} AM` : hour === 12 ? '12 PM' : `${hour - 12} PM`}
                    </div>
                    <div className="flex-1 p-2">
                      <div className="space-y-1">
                        {hourEvents.map(event => (
                          <div
                            key={event.id}
                            className={cn(
                              'text-sm p-2 rounded cursor-pointer',
                              event.color || 'bg-blue-500 text-white'
                            )}
                            onClick={() => handleEventClick(event)}
                          >
                            <div className="font-medium">{event.title}</div>
                            <div className="text-xs opacity-75">
                              {new Date(event.startTime).toLocaleTimeString('en-US', {
                                hour: 'numeric',
                                minute: '2-digit'
                              })} - {new Date(event.endTime).toLocaleTimeString('en-US', {
                                hour: 'numeric',
                                minute: '2-digit'
                              })}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
