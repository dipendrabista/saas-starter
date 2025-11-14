/**
 * Calendar & Scheduling Components
 * 
 * Reusable, extensible calendar and scheduling system
 */

// Core Calendar Components
export { default as GenericCalendarView } from './GenericCalendarView';
export { default as GenericEventScheduler } from './GenericEventScheduler';
export { default as GenericAvailabilityManager } from './GenericAvailabilityManager';
export { default as GenericBookingSystem } from './GenericBookingSystem';
export { default as GenericRecurringEvents } from './GenericRecurringEvents';

// Advanced Calendar Features
export { default as GenericAdvancedCalendar } from './GenericAdvancedCalendar';
export { default as GenericResourceManagement } from './GenericResourceManagement';
export { default as GenericAIScheduling } from './GenericAIScheduling';

// Event Management Features
export { default as GenericEventChecklists } from './GenericEventChecklists';

// Communication Features
export { default as GenericAdvancedNotifications } from './GenericAdvancedNotifications';

// Meeting & Collaboration Features
export { default as GenericMeetingCollaboration } from './GenericMeetingCollaboration';

// Mobile & Offline Features
export { default as GenericMobileOffline } from './GenericMobileOffline';

// Types
export type { default as CalendarEvent } from './GenericCalendarView';
export type { default as Booking } from './GenericBookingSystem';
export type { default as RecurringPattern } from './GenericRecurringEvents';
export type { default as AvailabilityRule } from './GenericAvailabilityManager';
export type { default as Service } from './GenericBookingSystem';
export type { default as TimeSlot } from './GenericAvailabilityManager';
