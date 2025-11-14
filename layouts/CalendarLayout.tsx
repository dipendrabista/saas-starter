/**
 * Calendar Layout
 * 
 * Calendar and scheduling layout
 */

'use client';

import React, { useState } from 'react';
import { useLayout } from '@/context/LayoutProvider';
import { AppHeader, AppFooter, AppSidebar } from '@/components/layout';
import { useColorScheme } from '@/hooks/useColorScheme';
import { cn } from '@/lib/utils';
import { ChevronLeft, ChevronRight, Plus, Calendar as CalendarIcon, Clock, MapPin } from 'lucide-react';

export interface CalendarEvent {
  id: string;
  title: string;
  start: Date;
  end: Date;
  location?: string;
  color?: string;
}

export interface CalendarLayoutProps {
  children?: React.ReactNode;
  events?: CalendarEvent[];
  headerTitle?: string;
  actions?: React.ReactNode;
  sidebarItems?: any[];
}

export const CalendarLayout: React.FC<CalendarLayoutProps> = ({
  children,
  events = [],
  headerTitle,
  actions,
  sidebarItems = [],
}) => {
  const { config } = useLayout();
  const { colors } = useColorScheme();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [viewMode, setViewMode] = useState<'month' | 'week' | 'day'>('month');

  const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const defaultEvents: CalendarEvent[] = [
    {
      id: '1',
      title: 'Team Meeting',
      start: new Date(2024, 0, 15, 10, 0),
      end: new Date(2024, 0, 15, 11, 0),
      location: 'Conference Room A',
      color: 'blue',
    },
    {
      id: '2',
      title: 'Project Review',
      start: new Date(2024, 0, 16, 14, 0),
      end: new Date(2024, 0, 16, 16, 0),
      location: 'Office',
      color: 'green',
    },
    {
      id: '3',
      title: 'Client Call',
      start: new Date(2024, 0, 18, 9, 0),
      end: new Date(2024, 0, 18, 10, 0),
      color: 'purple',
    },
  ];

  const displayEvents = events.length > 0 ? events : defaultEvents;

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();
    
    const days = [];
    // Empty cells for days before the first day of the month
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null);
    }
    // Days of the month
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(new Date(year, month, i));
    }
    return days;
  };

  const getEventsForDate = (date: Date | null) => {
    if (!date) return [];
    return displayEvents.filter(event => {
      const eventDate = event.start;
      return eventDate.getDate() === date.getDate() &&
             eventDate.getMonth() === date.getMonth() &&
             eventDate.getFullYear() === date.getFullYear();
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

  const days = getDaysInMonth(currentDate);

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50 dark:bg-gray-950">
      {/* Main Sidebar */}
      {config.sidebar.enabled && (
        <AppSidebar
          items={sidebarItems}
          brand={{ name: 'Calendar' }}
          variant={config.sidebar.mini ? 'mini' : config.sidebar.collapsed ? 'mini' : 'default'}
        />
      )}
      
      <div className="flex flex-col flex-1 overflow-hidden">
      {config.header.enabled && (
        <div className={cn(
          "bg-white dark:bg-gray-900",
          `border-b ${colors.border} dark:${colors.borderDark}`
        )}>
          <AppHeader 
            title={headerTitle || 'Calendar'} 
            actions={
              <>
                {actions}
                <button className={cn("px-4 py-2 rounded-lg text-white font-medium", colors.bg)}>
                  <Plus className="h-4 w-4 inline mr-2" />
                  New Event
                </button>
              </>
            } 
          />
          
          {/* Calendar Controls */}
          <div className="px-4 py-3 border-t border-gray-200 dark:border-gray-800 flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button onClick={() => navigateMonth('prev')} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800">
                <ChevronLeft className="h-5 w-5 text-gray-600 dark:text-gray-400" />
              </button>
              <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">
                {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
              </h2>
              <button onClick={() => navigateMonth('next')} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800">
                <ChevronRight className="h-5 w-5 text-gray-600 dark:text-gray-400" />
              </button>
              <button
                onClick={() => setCurrentDate(new Date())}
                className="px-3 py-1 text-sm text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded"
              >
                Today
              </button>
            </div>
            <div className="flex items-center space-x-2 border border-gray-300 dark:border-gray-700 rounded-lg overflow-hidden">
              {(['month', 'week', 'day'] as const).map((mode) => (
                <button
                  key={mode}
                  onClick={() => setViewMode(mode)}
                  className={cn(
                    "px-4 py-2 text-sm capitalize",
                    viewMode === mode
                      ? colors.bg + " text-white"
                      : "text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
                  )}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
      
      <main className={cn(
        'flex-1 overflow-hidden bg-white dark:bg-gray-900',
        config.content.padding === 'sm' && 'p-2 sm:p-3',
        config.content.padding === 'md' && 'p-3 sm:p-4 md:p-6',
        config.content.padding === 'lg' && 'p-4 sm:p-6 lg:p-8',
      )}>
        {children || (
          <div className="h-full flex flex-col">
            {/* Calendar Grid */}
            <div className="grid grid-cols-7 border-b border-gray-200 dark:border-gray-800">
              {dayNames.map(day => (
                <div key={day} className="p-3 text-center text-sm font-semibold text-gray-600 dark:text-gray-400 border-r border-gray-200 dark:border-gray-800 last:border-r-0">
                  {day}
                </div>
              ))}
            </div>
            
            <div className="flex-1 grid grid-cols-7 grid-rows-6 border-r border-b border-gray-200 dark:border-gray-800">
              {days.map((date, index) => {
                const dateEvents = getEventsForDate(date);
                const isToday = date && 
                  date.getDate() === new Date().getDate() &&
                  date.getMonth() === new Date().getMonth() &&
                  date.getFullYear() === new Date().getFullYear();
                
                return (
                  <div
                    key={index}
                    className={cn(
                      "min-h-[80px] p-2 border-l border-t border-gray-200 dark:border-gray-800",
                      !date && "bg-gray-50 dark:bg-gray-950",
                      isToday && `${colors.bgLight} dark:${colors.bgDark}`
                    )}
                  >
                    {date && (
                      <>
                        <div className={cn(
                          "text-sm font-medium mb-1",
                          isToday ? "text-white" : "text-gray-900 dark:text-gray-100"
                        )}>
                          {date.getDate()}
                        </div>
                        <div className="space-y-1">
                          {dateEvents.slice(0, 3).map(event => (
                            <div
                              key={event.id}
                              className={cn(
                                "text-xs p-1 rounded truncate",
                                event.color === 'blue' ? "bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300" :
                                event.color === 'green' ? "bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300" :
                                "bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300"
                              )}
                            >
                              {event.title}
                            </div>
                          ))}
                          {dateEvents.length > 3 && (
                            <div className="text-xs text-gray-500 dark:text-gray-400">
                              +{dateEvents.length - 3} more
                            </div>
                          )}
                        </div>
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </main>
      {config.footer.enabled && <AppFooter />}
      </div>
    </div>
  );
};

export default CalendarLayout;

