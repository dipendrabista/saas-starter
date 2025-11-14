/**
 * Event Scheduler Component
 * 
 * Create and edit calendar events with advanced features
 */

'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { Input } from '@/components/common/Input';
import { Badge } from '@/components/common/Badge';
import { 
  Calendar as CalendarIcon,
  Clock,
  Users,
  MapPin,
  Bell,
  Repeat,
  Save,
  X,
  Plus,
  Trash2,
  Edit,
  Copy,
  Share2,
  Download,
  Upload,
  Settings,
  AlertCircle,
  CheckCircle,
  Info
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
  reminders?: Array<{
    id: string;
    type: 'email' | 'popup' | 'sms';
    minutes: number;
  }>;
  attachments?: Array<{
    id: string;
    name: string;
    url: string;
    size: number;
  }>;
  tags?: string[];
  priority?: 'low' | 'medium' | 'high';
  visibility?: 'public' | 'private' | 'confidential';
}

interface GenericEventSchedulerProps {
  event?: CalendarEvent;
  isOpen: boolean;
  onClose: () => void;
  onSave: (event: CalendarEvent) => void;
  onDelete?: (eventId: string) => void;
  onDuplicate?: (event: CalendarEvent) => void;
  onShare?: (event: CalendarEvent) => void;
  className?: string;
  theme?: 'default' | 'minimal' | 'modern' | 'dark';
  size?: 'sm' | 'md' | 'lg';
  enableRecurring?: boolean;
  enableAttachments?: boolean;
  enableReminders?: boolean;
  enableCollaboration?: boolean;
  enableTemplates?: boolean;
  enableTimeZoneSupport?: boolean;
  enableConflictDetection?: boolean;
  enableAutoScheduling?: boolean;
  enableAnalytics?: boolean;
}

export default function GenericEventScheduler({
  event,
  isOpen,
  onClose,
  onSave,
  onDelete,
  onDuplicate,
  onShare,
  className = '',
  theme = 'default',
  size = 'md',
  enableRecurring = true,
  enableAttachments = true,
  enableReminders = true,
  enableCollaboration = true,
  enableTemplates = true,
  enableTimeZoneSupport = true,
  enableConflictDetection = true,
  enableAutoScheduling = true,
  enableAnalytics = true
}: GenericEventSchedulerProps) {
  const [formData, setFormData] = useState<Partial<CalendarEvent>>({
    title: '',
    description: '',
    startTime: new Date(),
    endTime: new Date(Date.now() + 60 * 60 * 1000), // 1 hour later
    allDay: false,
    location: '',
    attendees: [],
    color: '#3B82F6',
    status: 'confirmed',
    type: 'meeting',
    reminders: [],
    attachments: [],
    tags: [],
    priority: 'medium',
    visibility: 'public'
  });

  const [isRecurring, setIsRecurring] = useState(false);
  const [recurringPattern, setRecurringPattern] = useState<'daily' | 'weekly' | 'monthly' | 'yearly'>('weekly');
  const [recurringInterval, setRecurringInterval] = useState(1);
  const [recurringEndDate, setRecurringEndDate] = useState<Date | undefined>();
  const [newAttendee, setNewAttendee] = useState('');
  const [newTag, setNewTag] = useState('');
  const [conflicts, setConflicts] = useState<CalendarEvent[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // Initialize form data when event prop changes
  useEffect(() => {
    if (event) {
      setFormData(event);
      setIsRecurring(!!event.recurring);
      if (event.recurring) {
        setRecurringPattern(event.recurring.pattern);
        setRecurringInterval(event.recurring.interval);
        setRecurringEndDate(event.recurring.endDate);
      }
    } else {
      // Reset form for new event
      setFormData({
        title: '',
        description: '',
        startTime: new Date(),
        endTime: new Date(Date.now() + 60 * 60 * 1000),
        allDay: false,
        location: '',
        attendees: [],
        color: '#3B82F6',
        status: 'confirmed',
        type: 'meeting',
        reminders: [],
        attachments: [],
        tags: [],
        priority: 'medium',
        visibility: 'public'
      });
      setIsRecurring(false);
    }
  }, [event]);

  // Check for conflicts when time changes
  useEffect(() => {
    if (enableConflictDetection && formData.startTime && formData.endTime) {
      // Simulate conflict detection
      const mockConflicts: CalendarEvent[] = [];
      setConflicts(mockConflicts);
    }
  }, [formData.startTime, formData.endTime, enableConflictDetection]);

  // Form handlers
  const handleInputChange = (field: keyof CalendarEvent, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSave = async () => {
    setIsLoading(true);
    
    try {
      const eventData: CalendarEvent = {
        id: event?.id || `event_${Date.now()}`,
        title: formData.title || 'Untitled Event',
        description: formData.description,
        startTime: formData.startTime || new Date(),
        endTime: formData.endTime || new Date(),
        allDay: formData.allDay,
        location: formData.location,
        attendees: formData.attendees || [],
        color: formData.color || '#3B82F6',
        status: formData.status || 'confirmed',
        type: formData.type || 'meeting',
        reminders: formData.reminders || [],
        attachments: formData.attachments || [],
        tags: formData.tags || [],
        priority: formData.priority || 'medium',
        visibility: formData.visibility || 'public',
        recurring: isRecurring ? {
          pattern: recurringPattern,
          interval: recurringInterval,
          endDate: recurringEndDate
        } : undefined
      };
      
      await onSave(eventData);
      onClose();
    } catch (error) {
      console.error('Error saving event:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = () => {
    if (event?.id && onDelete) {
      onDelete(event.id);
      onClose();
    }
  };

  const handleDuplicate = () => {
    if (event && onDuplicate) {
      const duplicatedEvent = {
        ...event,
        id: `event_${Date.now()}`,
        title: `${event.title} (Copy)`,
        startTime: new Date(event.startTime.getTime() + 24 * 60 * 60 * 1000), // Next day
        endTime: new Date(event.endTime.getTime() + 24 * 60 * 60 * 1000)
      };
      onDuplicate(duplicatedEvent);
    }
  };

  const handleShare = () => {
    if (event && onShare) {
      onShare(event);
    }
  };

  const addAttendee = () => {
    if (newAttendee.trim()) {
      setFormData(prev => ({
        ...prev,
        attendees: [...(prev.attendees || []), newAttendee.trim()]
      }));
      setNewAttendee('');
    }
  };

  const removeAttendee = (index: number) => {
    setFormData(prev => ({
      ...prev,
      attendees: prev.attendees?.filter((_, i) => i !== index) || []
    }));
  };

  const addTag = () => {
    if (newTag.trim()) {
      setFormData(prev => ({
        ...prev,
        tags: [...(prev.tags || []), newTag.trim()]
      }));
      setNewTag('');
    }
  };

  const removeTag = (index: number) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags?.filter((_, i) => i !== index) || []
    }));
  };

  const addReminder = () => {
    const newReminder = {
      id: `reminder_${Date.now()}`,
      type: 'popup' as const,
      minutes: 15
    };
    
    setFormData(prev => ({
      ...prev,
      reminders: [...(prev.reminders || []), newReminder]
    }));
  };

  const removeReminder = (index: number) => {
    setFormData(prev => ({
      ...prev,
      reminders: prev.reminders?.filter((_, i) => i !== index) || []
    }));
  };

  if (!isOpen) return null;

  const themeClasses = {
    default: 'bg-white border border-gray-200 shadow-lg',
    minimal: 'bg-transparent border-0',
    modern: 'bg-white/95 backdrop-blur-sm border border-gray-200/50 shadow-lg',
    dark: 'bg-white border border-gray-200 shadow-lg'
  };

  const sizeClasses = {
    sm: 'max-w-md',
    md: 'max-w-2xl',
    lg: 'max-w-4xl'
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className={cn(
        'w-full rounded-lg',
        themeClasses[theme],
        sizeClasses[size],
        className
      )}>
        {/* Header */}
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <CalendarIcon className="w-6 h-6 text-blue-600" />
              <h2 className="text-xl font-semibold text-gray-900">
                {event ? 'Edit Event' : 'Create Event'}
              </h2>
            </div>
            
            <div className="flex items-center space-x-2">
              {event && (
                <>
                  {onDuplicate && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={handleDuplicate}
                    >
                      <Copy className="w-4 h-4" />
                    </Button>
                  )}
                  {onShare && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={handleShare}
                    >
                      <Share2 className="w-4 h-4" />
                    </Button>
                  )}
                  {onDelete && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={handleDelete}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  )}
                </>
              )}
              <Button
                size="sm"
                variant="ghost"
                onClick={onClose}
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 max-h-[80vh] overflow-y-auto">
          <div className="space-y-6">
            {/* Basic Information */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-gray-900">Event Details</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">Title *</label>
                  <Input
                    value={formData.title || ''}
                    onChange={(e) => handleInputChange('title', e.target.value)}
                    placeholder="Event title"
                  />
                </div>
                
                <div className="space-y-2">
                  <label className="text-sm font-medium text-card-foreground">Type</label>
                  <select
                    value={formData.type || 'meeting'}
                    onChange={(e) => handleInputChange('type', e.target.value)}
                    className="w-full p-2 border border-border rounded-md bg-background text-card-foreground"
                  >
                    <option value="meeting">Meeting</option>
                    <option value="appointment">Appointment</option>
                    <option value="reminder">Reminder</option>
                    <option value="deadline">Deadline</option>
                    <option value="personal">Personal</option>
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-card-foreground">Description</label>
                <textarea
                  value={formData.description || ''}
                  onChange={(e) => handleInputChange('description', e.target.value)}
                  placeholder="Event description"
                  rows={3}
                  className="w-full p-2 border border-border rounded-md bg-background text-card-foreground resize-none"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-card-foreground">Location</label>
                <div className="flex items-center space-x-2">
                  <MapPin className="w-4 h-4 text-muted-foreground" />
                  <Input
                    value={formData.location || ''}
                    onChange={(e) => handleInputChange('location', e.target.value)}
                    placeholder="Event location"
                  />
                </div>
              </div>
            </div>

            {/* Date & Time */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-card-foreground">Date & Time</h3>
              
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={formData.allDay || false}
                  onChange={(e) => handleInputChange('allDay', e.target.checked)}
                  className="rounded border-border"
                />
                <label className="text-sm text-card-foreground">All day event</label>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-card-foreground">Start</label>
                  <div className="flex items-center space-x-2">
                    <CalendarIcon className="w-4 h-4 text-muted-foreground" />
                    <Input
                      type={formData.allDay ? 'date' : 'datetime-local'}
                      value={formData.allDay 
                        ? formData.startTime?.toISOString().split('T')[0] || ''
                        : formData.startTime?.toISOString().slice(0, 16) || ''
                      }
                      onChange={(e) => handleInputChange('startTime', new Date(e.target.value))}
                    />
                  </div>
                </div>
                
                <div className="space-y-2">
                  <label className="text-sm font-medium text-card-foreground">End</label>
                  <div className="flex items-center space-x-2">
                    <CalendarIcon className="w-4 h-4 text-muted-foreground" />
                    <Input
                      type={formData.allDay ? 'date' : 'datetime-local'}
                      value={formData.allDay 
                        ? formData.endTime?.toISOString().split('T')[0] || ''
                        : formData.endTime?.toISOString().slice(0, 16) || ''
                      }
                      onChange={(e) => handleInputChange('endTime', new Date(e.target.value))}
                    />
                  </div>
                </div>
              </div>

              {/* Conflict Detection */}
              {enableConflictDetection && conflicts.length > 0 && (
                <div className="p-3 bg-yellow-50 dark:bg-yellow-950/20 border border-yellow-200 dark:border-yellow-800 rounded-md">
                  <div className="flex items-center space-x-2">
                    <AlertCircle className="w-4 h-4 text-yellow-600 dark:text-yellow-400" />
                    <span className="text-sm font-medium text-yellow-800 dark:text-yellow-200">
                      Potential conflicts detected
                    </span>
                  </div>
                  <div className="mt-2 space-y-1">
                    {conflicts.map(conflict => (
                      <div key={conflict.id} className="text-sm text-yellow-700 dark:text-yellow-300">
                        • {conflict.title} at {new Date(conflict.startTime).toLocaleString()}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Attendees */}
            {enableCollaboration && (
              <div className="space-y-4">
                <h3 className="text-lg font-medium text-card-foreground">Attendees</h3>
                
                <div className="flex items-center space-x-2">
                  <Users className="w-4 h-4 text-muted-foreground" />
                  <Input
                    value={newAttendee}
                    onChange={(e) => setNewAttendee(e.target.value)}
                    placeholder="Add attendee email"
                    onKeyPress={(e) => e.key === 'Enter' && addAttendee()}
                  />
                  <Button size="sm" onClick={addAttendee}>
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>
                
                <div className="flex flex-wrap gap-2">
                  {formData.attendees?.map((attendee, index) => (
                    <Badge key={index} variant="secondary" className="flex items-center space-x-1">
                      <span>{attendee}</span>
                      <button
                        onClick={() => removeAttendee(index)}
                        className="ml-1 hover:text-destructive"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {/* Recurring Events */}
            {enableRecurring && (
              <div className="space-y-4">
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={isRecurring}
                    onChange={(e) => setIsRecurring(e.target.checked)}
                    className="rounded border-border"
                  />
                  <label className="text-sm font-medium text-card-foreground">Make this a recurring event</label>
                </div>
                
                {isRecurring && (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-card-foreground">Repeat</label>
                      <select
                        value={recurringPattern}
                        onChange={(e) => setRecurringPattern(e.target.value as any)}
                        className="w-full p-2 border border-border rounded-md bg-background text-card-foreground"
                      >
                        <option value="daily">Daily</option>
                        <option value="weekly">Weekly</option>
                        <option value="monthly">Monthly</option>
                        <option value="yearly">Yearly</option>
                      </select>
                    </div>
                    
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-card-foreground">Every</label>
                      <Input
                        type="number"
                        min="1"
                        value={recurringInterval}
                        onChange={(e) => setRecurringInterval(parseInt(e.target.value) || 1)}
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-card-foreground">End Date</label>
                      <Input
                        type="date"
                        value={recurringEndDate?.toISOString().split('T')[0] || ''}
                        onChange={(e) => setRecurringEndDate(e.target.value ? new Date(e.target.value) : undefined)}
                      />
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Reminders */}
            {enableReminders && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-medium text-card-foreground">Reminders</h3>
                  <Button size="sm" variant="outline" onClick={addReminder}>
                    <Plus className="w-4 h-4 mr-2" />
                    Add Reminder
                  </Button>
                </div>
                
                <div className="space-y-2">
                  {formData.reminders?.map((reminder, index) => (
                    <div key={reminder.id} className="flex items-center space-x-2 p-2 border border-border rounded-md">
                      <Bell className="w-4 h-4 text-muted-foreground" />
                      <select
                        value={reminder.type}
                        onChange={(e) => {
                          const updatedReminders = [...(formData.reminders || [])];
                          updatedReminders[index].type = e.target.value as any;
                          handleInputChange('reminders', updatedReminders);
                        }}
                        className="flex-1 p-1 border border-border rounded bg-background text-card-foreground"
                      >
                        <option value="popup">Popup</option>
                        <option value="email">Email</option>
                        <option value="sms">SMS</option>
                      </select>
                      <Input
                        type="number"
                        min="0"
                        value={reminder.minutes}
                        onChange={(e) => {
                          const updatedReminders = [...(formData.reminders || [])];
                          updatedReminders[index].minutes = parseInt(e.target.value) || 0;
                          handleInputChange('reminders', updatedReminders);
                        }}
                        className="w-20"
                      />
                      <span className="text-sm text-muted-foreground">minutes before</span>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => removeReminder(index)}
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Tags */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-card-foreground">Tags</h3>
              
              <div className="flex items-center space-x-2">
                <Input
                  value={newTag}
                  onChange={(e) => setNewTag(e.target.value)}
                  placeholder="Add tag"
                  onKeyPress={(e) => e.key === 'Enter' && addTag()}
                />
                <Button size="sm" onClick={addTag}>
                  <Plus className="w-4 h-4" />
                </Button>
              </div>
              
              <div className="flex flex-wrap gap-2">
                {formData.tags?.map((tag, index) => (
                  <Badge key={index} variant="outline" className="flex items-center space-x-1">
                    <span>{tag}</span>
                    <button
                      onClick={() => removeTag(index)}
                      className="ml-1 hover:text-destructive"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            </div>

            {/* Additional Settings */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-card-foreground">Settings</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-card-foreground">Color</label>
                  <div className="flex items-center space-x-2">
                    <input
                      type="color"
                      value={formData.color || '#3B82F6'}
                      onChange={(e) => handleInputChange('color', e.target.value)}
                      className="w-8 h-8 rounded border border-border"
                    />
                    <span className="text-sm text-muted-foreground">Event color</span>
                  </div>
                </div>
                
                <div className="space-y-2">
                  <label className="text-sm font-medium text-card-foreground">Priority</label>
                  <select
                    value={formData.priority || 'medium'}
                    onChange={(e) => handleInputChange('priority', e.target.value)}
                    className="w-full p-2 border border-border rounded-md bg-background text-card-foreground"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>
                
                <div className="space-y-2">
                  <label className="text-sm font-medium text-card-foreground">Visibility</label>
                  <select
                    value={formData.visibility || 'public'}
                    onChange={(e) => handleInputChange('visibility', e.target.value)}
                    className="w-full p-2 border border-border rounded-md bg-background text-card-foreground"
                  >
                    <option value="public">Public</option>
                    <option value="private">Private</option>
                    <option value="confidential">Confidential</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-border">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              {enableAnalytics && (
                <Button size="sm" variant="outline">
                  <Settings className="w-4 h-4 mr-2" />
                  Analytics
                </Button>
              )}
            </div>
            
            <div className="flex items-center space-x-2">
              <Button variant="outline" onClick={onClose}>
                Cancel
              </Button>
              <Button onClick={handleSave} disabled={isLoading}>
                <Save className="w-4 h-4 mr-2" />
                {isLoading ? 'Saving...' : 'Save Event'}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
