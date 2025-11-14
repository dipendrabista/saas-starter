/**
 * Recurring Events Component
 * 
 * Manage recurring event patterns and schedules
 */

'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { Input } from '@/components/common/Input';
import { Badge } from '@/components/common/Badge';
import { 
  Repeat,
  Calendar as CalendarIcon,
  Clock,
  Settings,
  Plus,
  Edit,
  Trash2,
  Save,
  X,
  CheckCircle,
  AlertCircle,
  Info,
  Copy,
  Download,
  Upload,
  Play,
  Pause,
  RotateCcw
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface RecurringPattern {
  id: string;
  name: string;
  description?: string;
  pattern: 'daily' | 'weekly' | 'monthly' | 'yearly' | 'custom';
  interval: number; // Every X days/weeks/months/years
  daysOfWeek?: number[]; // 0 = Sunday, 1 = Monday, etc.
  dayOfMonth?: number; // For monthly patterns
  weekOfMonth?: number; // For monthly patterns (1st, 2nd, 3rd, 4th, last)
  customPattern?: string; // For complex patterns
  startDate: Date;
  endDate?: Date;
  endAfterOccurrences?: number;
  isActive: boolean;
  exceptions?: Array<{
    date: string; // YYYY-MM-DD format
    reason: string;
    action: 'skip' | 'reschedule' | 'modify';
  }>;
  modifications?: Array<{
    date: string;
    changes: {
      startTime?: string;
      endTime?: string;
      location?: string;
      notes?: string;
    };
  }>;
}

interface RecurringEvent {
  id: string;
  title: string;
  description?: string;
  startTime: Date;
  endTime: Date;
  location?: string;
  attendees?: string[];
  color?: string;
  recurringPattern: RecurringPattern;
  generatedEvents?: Array<{
    id: string;
    date: Date;
    startTime: Date;
    endTime: Date;
    status: 'scheduled' | 'completed' | 'cancelled' | 'modified';
    modifications?: any;
  }>;
  createdAt: Date;
  updatedAt: Date;
}

interface GenericRecurringEventsProps {
  recurringEvents: RecurringEvent[];
  patterns: RecurringPattern[];
  onCreatePattern: (pattern: Omit<RecurringPattern, 'id'>) => void;
  onUpdatePattern: (patternId: string, updates: Partial<RecurringPattern>) => void;
  onDeletePattern: (patternId: string) => void;
  onCreateRecurringEvent: (event: Omit<RecurringEvent, 'id' | 'createdAt' | 'updatedAt'>) => void;
  onUpdateRecurringEvent: (eventId: string, updates: Partial<RecurringEvent>) => void;
  onDeleteRecurringEvent: (eventId: string) => void;
  onGenerateEvents?: (eventId: string, startDate: Date, endDate: Date) => Promise<void>;
  onModifyOccurrence?: (eventId: string, occurrenceDate: string, changes: any) => void;
  onSkipOccurrence?: (eventId: string, occurrenceDate: string, reason: string) => void;
  className?: string;
  theme?: 'default' | 'minimal' | 'modern' | 'dark';
  size?: 'sm' | 'md' | 'lg';
  enablePatternTemplates?: boolean;
  enableBulkOperations?: boolean;
  enableAnalytics?: boolean;
  enableExport?: boolean;
  enableImport?: boolean;
}

export default function GenericRecurringEvents({
  recurringEvents = [],
  patterns = [],
  onCreatePattern,
  onUpdatePattern,
  onDeletePattern,
  onCreateRecurringEvent,
  onUpdateRecurringEvent,
  onDeleteRecurringEvent,
  onGenerateEvents,
  onModifyOccurrence,
  onSkipOccurrence,
  className = '',
  theme = 'default',
  size = 'md',
  enablePatternTemplates = true,
  enableBulkOperations = true,
  enableAnalytics = true,
  enableExport = true,
  enableImport = true
}: GenericRecurringEventsProps) {
  const [activeTab, setActiveTab] = useState<'events' | 'patterns' | 'templates' | 'analytics'>('events');
  const [selectedPattern, setSelectedPattern] = useState<RecurringPattern | null>(null);
  const [showPatternForm, setShowPatternForm] = useState(false);
  const [showEventForm, setShowEventForm] = useState(false);
  const [isEditingPattern, setIsEditingPattern] = useState(false);
  const [isEditingEvent, setIsEditingEvent] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<RecurringEvent | null>(null);
  const [selectedOccurrence, setSelectedOccurrence] = useState<any>(null);
  const [showOccurrenceModal, setShowOccurrenceModal] = useState(false);

  // Pattern form state
  const [patternForm, setPatternForm] = useState<Partial<RecurringPattern>>({
    name: '',
    description: '',
    pattern: 'weekly',
    interval: 1,
    daysOfWeek: [],
    startDate: new Date(),
    isActive: true
  });

  // Event form state
  const [eventForm, setEventForm] = useState<Partial<RecurringEvent>>({
    title: '',
    description: '',
    startTime: new Date(),
    endTime: new Date(Date.now() + 60 * 60 * 1000),
    location: '',
    attendees: [],
    color: '#3B82F6'
  });

  // Pattern management functions
  const createPattern = () => {
    if (patternForm.name && patternForm.pattern) {
      const pattern: Omit<RecurringPattern, 'id'> = {
        name: patternForm.name,
        description: patternForm.description,
        pattern: patternForm.pattern,
        interval: patternForm.interval || 1,
        daysOfWeek: patternForm.daysOfWeek,
        dayOfMonth: patternForm.dayOfMonth,
        weekOfMonth: patternForm.weekOfMonth,
        customPattern: patternForm.customPattern,
        startDate: patternForm.startDate || new Date(),
        endDate: patternForm.endDate,
        endAfterOccurrences: patternForm.endAfterOccurrences,
        isActive: patternForm.isActive || true,
        exceptions: [],
        modifications: []
      };
      
      onCreatePattern(pattern);
      setShowPatternForm(false);
      resetPatternForm();
    }
  };

  const updatePattern = () => {
    if (selectedPattern && patternForm.name) {
      onUpdatePattern(selectedPattern.id, patternForm);
      setShowPatternForm(false);
      setIsEditingPattern(false);
      setSelectedPattern(null);
      resetPatternForm();
    }
  };

  const deletePattern = (patternId: string) => {
    onDeletePattern(patternId);
  };

  const duplicatePattern = (pattern: RecurringPattern) => {
    const duplicatedPattern: Omit<RecurringPattern, 'id'> = {
      ...pattern,
      name: `${pattern.name} (Copy)`
    };
    onCreatePattern(duplicatedPattern);
  };

  // Event management functions
  const createRecurringEvent = () => {
    if (eventForm.title && selectedPattern) {
      const event: Omit<RecurringEvent, 'id' | 'createdAt' | 'updatedAt'> = {
        title: eventForm.title,
        description: eventForm.description,
        startTime: eventForm.startTime || new Date(),
        endTime: eventForm.endTime || new Date(),
        location: eventForm.location,
        attendees: eventForm.attendees,
        color: eventForm.color,
        recurringPattern: selectedPattern,
        generatedEvents: []
      };
      
      onCreateRecurringEvent(event);
      setShowEventForm(false);
      resetEventForm();
    }
  };

  const updateRecurringEvent = () => {
    if (selectedEvent && eventForm.title) {
      onUpdateRecurringEvent(selectedEvent.id, eventForm);
      setShowEventForm(false);
      setIsEditingEvent(false);
      setSelectedEvent(null);
      resetEventForm();
    }
  };

  const deleteRecurringEvent = (eventId: string) => {
    onDeleteRecurringEvent(eventId);
  };

  // Generate events for a date range
  const generateEvents = async (eventId: string, startDate: Date, endDate: Date) => {
    if (onGenerateEvents) {
      await onGenerateEvents(eventId, startDate, endDate);
    }
  };

  // Modify a specific occurrence
  const modifyOccurrence = (eventId: string, occurrenceDate: string, changes: any) => {
    if (onModifyOccurrence) {
      onModifyOccurrence(eventId, occurrenceDate, changes);
    }
  };

  // Skip a specific occurrence
  const skipOccurrence = (eventId: string, occurrenceDate: string, reason: string) => {
    if (onSkipOccurrence) {
      onSkipOccurrence(eventId, occurrenceDate, reason);
    }
  };

  // Reset forms
  const resetPatternForm = () => {
    setPatternForm({
      name: '',
      description: '',
      pattern: 'weekly',
      interval: 1,
      daysOfWeek: [],
      startDate: new Date(),
      isActive: true
    });
  };

  const resetEventForm = () => {
    setEventForm({
      title: '',
      description: '',
      startTime: new Date(),
      endTime: new Date(Date.now() + 60 * 60 * 1000),
      location: '',
      attendees: [],
      color: '#3B82F6'
    });
  };

  // Utility functions
  const getPatternDescription = (pattern: RecurringPattern): string => {
    switch (pattern.pattern) {
      case 'daily':
        return `Every ${pattern.interval} day${pattern.interval > 1 ? 's' : ''}`;
      case 'weekly':
        const days = pattern.daysOfWeek?.map(d => ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][d]).join(', ') || '';
        return `Every ${pattern.interval} week${pattern.interval > 1 ? 's' : ''} on ${days}`;
      case 'monthly':
        return `Every ${pattern.interval} month${pattern.interval > 1 ? 's' : ''} on day ${pattern.dayOfMonth}`;
      case 'yearly':
        return `Every ${pattern.interval} year${pattern.interval > 1 ? 's' : ''}`;
      case 'custom':
        return pattern.customPattern || 'Custom pattern';
      default:
        return 'Unknown pattern';
    }
  };

  const getEventStats = () => {
    const total = recurringEvents.length;
    const active = recurringEvents.filter(e => e.recurringPattern.isActive).length;
    const inactive = total - active;
    const totalOccurrences = recurringEvents.reduce((sum, e) => 
      sum + (e.generatedEvents?.length || 0), 0
    );

    return { total, active, inactive, totalOccurrences };
  };

  const stats = getEventStats();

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
          <div className="flex items-center space-x-3">
            <Repeat className="w-6 h-6 text-blue-600" />
            <h2 className="text-xl font-semibold text-gray-900">Recurring Events</h2>
          </div>
          
          <div className="flex items-center space-x-2">
            {enableExport && (
              <Button size="sm" variant="outline">
                <Download className="w-4 h-4 mr-2" />
                Export
              </Button>
            )}
            {enableImport && (
              <Button size="sm" variant="outline">
                <Upload className="w-4 h-4 mr-2" />
                Import
              </Button>
            )}
            <Button
              size="sm"
              onClick={() => setShowPatternForm(true)}
            >
              <Plus className="w-4 h-4 mr-2" />
              New Pattern
            </Button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-primary">{stats.total}</div>
            <div className="text-sm text-muted-foreground">Total Events</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">{stats.active}</div>
            <div className="text-sm text-muted-foreground">Active</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-gray-600">{stats.inactive}</div>
            <div className="text-sm text-muted-foreground">Inactive</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">{stats.totalOccurrences}</div>
            <div className="text-sm text-muted-foreground">Occurrences</div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-border">
        <div className="flex space-x-8 px-4">
          {[
            { id: 'events', label: 'Recurring Events', icon: CalendarIcon },
            { id: 'patterns', label: 'Patterns', icon: Repeat },
            { id: 'templates', label: 'Templates', icon: Copy },
            { id: 'analytics', label: 'Analytics', icon: Info }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={cn(
                'flex items-center space-x-2 py-4 border-b-2 transition-colors',
                activeTab === tab.id
                  ? 'border-primary text-primary'
                  : 'border-transparent text-muted-foreground hover:text-card-foreground'
              )}
            >
              <tab.icon className="w-4 h-4" />
              <span className="font-medium">{tab.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto">
        {activeTab === 'events' && (
          <div className="p-4">
            <div className="space-y-4">
              {recurringEvents.map(event => (
                <Card key={event.id} className="hover:shadow-md transition-shadow">
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div 
                          className="w-4 h-4 rounded-full"
                          style={{ backgroundColor: event.color || '#3B82F6' }}
                        />
                        <CardTitle className="text-lg">{event.title}</CardTitle>
                        <Badge variant={event.recurringPattern.isActive ? 'default' : 'secondary'}>
                          {event.recurringPattern.isActive ? 'Active' : 'Inactive'}
                        </Badge>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setSelectedEvent(event);
                            setIsEditingEvent(true);
                            setEventForm(event);
                            setShowEventForm(true);
                          }}
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => deleteRecurringEvent(event.id)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  
                  <CardContent>
                    <div className="space-y-3">
                      <div>
                        <h4 className="text-sm font-medium text-card-foreground mb-2">Pattern</h4>
                        <p className="text-sm text-muted-foreground">
                          {getPatternDescription(event.recurringPattern)}
                        </p>
                      </div>
                      
                      <div>
                        <h4 className="text-sm font-medium text-card-foreground mb-2">Schedule</h4>
                        <p className="text-sm text-muted-foreground">
                          {event.startTime.toLocaleTimeString('en-US', {
                            hour: 'numeric',
                            minute: '2-digit'
                          })} - {event.endTime.toLocaleTimeString('en-US', {
                            hour: 'numeric',
                            minute: '2-digit'
                          })}
                        </p>
                      </div>
                      
                      {event.location && (
                        <div>
                          <h4 className="text-sm font-medium text-card-foreground mb-2">Location</h4>
                          <p className="text-sm text-muted-foreground">{event.location}</p>
                        </div>
                      )}
                      
                      <div>
                        <h4 className="text-sm font-medium text-card-foreground mb-2">Generated Events</h4>
                        <div className="flex items-center space-x-2">
                          <span className="text-sm text-muted-foreground">
                            {event.generatedEvents?.length || 0} occurrences
                          </span>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => generateEvents(event.id, new Date(), new Date(Date.now() + 30 * 24 * 60 * 60 * 1000))}
                          >
                            <Play className="w-4 h-4 mr-2" />
                            Generate Next 30 Days
                          </Button>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'patterns' && (
          <div className="p-4">
            <div className="space-y-4">
              {patterns.map(pattern => (
                <Card key={pattern.id} className="hover:shadow-md transition-shadow">
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <CardTitle className="text-lg">{pattern.name}</CardTitle>
                        <Badge variant={pattern.isActive ? 'default' : 'secondary'}>
                          {pattern.isActive ? 'Active' : 'Inactive'}
                        </Badge>
                        <Badge variant="outline">Priority {pattern.priority || 1}</Badge>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => duplicatePattern(pattern)}
                        >
                          <Copy className="w-4 h-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setSelectedPattern(pattern);
                            setIsEditingPattern(true);
                            setPatternForm(pattern);
                            setShowPatternForm(true);
                          }}
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => deletePattern(pattern.id)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  
                  <CardContent>
                    <div className="space-y-3">
                      <div>
                        <h4 className="text-sm font-medium text-card-foreground mb-2">Pattern</h4>
                        <p className="text-sm text-muted-foreground">
                          {getPatternDescription(pattern)}
                        </p>
                      </div>
                      
                      <div>
                        <h4 className="text-sm font-medium text-card-foreground mb-2">Duration</h4>
                        <p className="text-sm text-muted-foreground">
                          From {pattern.startDate.toLocaleDateString()}
                          {pattern.endDate && ` to ${pattern.endDate.toLocaleDateString()}`}
                          {pattern.endAfterOccurrences && ` (${pattern.endAfterOccurrences} occurrences)`}
                        </p>
                      </div>
                      
                      {pattern.description && (
                        <div>
                          <h4 className="text-sm font-medium text-card-foreground mb-2">Description</h4>
                          <p className="text-sm text-muted-foreground">{pattern.description}</p>
                        </div>
                      )}
                      
                      <div className="flex items-center space-x-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setSelectedPattern(pattern);
                            setShowEventForm(true);
                          }}
                        >
                          <Plus className="w-4 h-4 mr-2" />
                          Create Event
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'templates' && (
          <div className="p-4">
            <div className="text-center py-8 text-muted-foreground">
              <Copy className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>Templates feature coming soon</p>
              <p className="text-sm">Save and reuse recurring patterns</p>
            </div>
          </div>
        )}

        {activeTab === 'analytics' && (
          <div className="p-4">
            <div className="text-center py-8 text-muted-foreground">
              <Info className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>Analytics feature coming soon</p>
              <p className="text-sm">Track recurring event performance</p>
            </div>
          </div>
        )}
      </div>

      {/* Pattern Form Modal */}
      {showPatternForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-lg">
            <CardHeader>
              <CardTitle>{isEditingPattern ? 'Edit Pattern' : 'Create New Pattern'}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium text-card-foreground">Pattern Name</label>
                <Input
                  value={patternForm.name}
                  onChange={(e) => setPatternForm(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="Enter pattern name"
                />
              </div>
              
              <div>
                <label className="text-sm font-medium text-card-foreground">Description</label>
                <textarea
                  value={patternForm.description}
                  onChange={(e) => setPatternForm(prev => ({ ...prev, description: e.target.value }))}
                  className="w-full p-2 border border-border rounded-md bg-background text-card-foreground resize-none"
                  rows={3}
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-card-foreground">Pattern Type</label>
                  <select
                    value={patternForm.pattern}
                    onChange={(e) => setPatternForm(prev => ({ ...prev, pattern: e.target.value as any }))}
                    className="w-full p-2 border border-border rounded-md bg-background text-card-foreground"
                  >
                    <option value="daily">Daily</option>
                    <option value="weekly">Weekly</option>
                    <option value="monthly">Monthly</option>
                    <option value="yearly">Yearly</option>
                    <option value="custom">Custom</option>
                  </select>
                </div>
                
                <div>
                  <label className="text-sm font-medium text-card-foreground">Interval</label>
                  <Input
                    type="number"
                    min="1"
                    value={patternForm.interval}
                    onChange={(e) => setPatternForm(prev => ({ ...prev, interval: parseInt(e.target.value) || 1 }))}
                  />
                </div>
              </div>
              
              {patternForm.pattern === 'weekly' && (
                <div>
                  <label className="text-sm font-medium text-card-foreground">Days of Week</label>
                  <div className="grid grid-cols-7 gap-2 mt-2">
                    {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day, index) => (
                      <button
                        key={day}
                        onClick={() => {
                          const days = patternForm.daysOfWeek || [];
                          const updatedDays = days.includes(index)
                            ? days.filter(d => d !== index)
                            : [...days, index];
                          setPatternForm(prev => ({ ...prev, daysOfWeek: updatedDays }));
                        }}
                        className={cn(
                          'p-2 text-sm rounded border transition-colors',
                          (patternForm.daysOfWeek || []).includes(index)
                            ? 'bg-primary text-primary-foreground border-primary'
                            : 'bg-background text-card-foreground border-border hover:bg-muted'
                        )}
                      >
                        {day}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-card-foreground">Start Date</label>
                  <Input
                    type="date"
                    value={patternForm.startDate?.toISOString().split('T')[0] || ''}
                    onChange={(e) => setPatternForm(prev => ({ ...prev, startDate: new Date(e.target.value) }))}
                  />
                </div>
                
                <div>
                  <label className="text-sm font-medium text-card-foreground">End Date (optional)</label>
                  <Input
                    type="date"
                    value={patternForm.endDate?.toISOString().split('T')[0] || ''}
                    onChange={(e) => setPatternForm(prev => ({ ...prev, endDate: e.target.value ? new Date(e.target.value) : undefined }))}
                  />
                </div>
              </div>
              
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={patternForm.isActive}
                  onChange={(e) => setPatternForm(prev => ({ ...prev, isActive: e.target.checked }))}
                  className="rounded border-border"
                />
                <label className="text-sm text-card-foreground">Active</label>
              </div>
              
              <div className="flex justify-end space-x-2">
                <Button variant="outline" onClick={() => {
                  setShowPatternForm(false);
                  setIsEditingPattern(false);
                  setSelectedPattern(null);
                  resetPatternForm();
                }}>
                  Cancel
                </Button>
                <Button onClick={isEditingPattern ? updatePattern : createPattern}>
                  <Save className="w-4 h-4 mr-2" />
                  {isEditingPattern ? 'Update Pattern' : 'Create Pattern'}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Event Form Modal */}
      {showEventForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-lg">
            <CardHeader>
              <CardTitle>{isEditingEvent ? 'Edit Event' : 'Create Recurring Event'}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium text-card-foreground">Event Title</label>
                <Input
                  value={eventForm.title}
                  onChange={(e) => setEventForm(prev => ({ ...prev, title: e.target.value }))}
                  placeholder="Enter event title"
                />
              </div>
              
              <div>
                <label className="text-sm font-medium text-card-foreground">Description</label>
                <textarea
                  value={eventForm.description}
                  onChange={(e) => setEventForm(prev => ({ ...prev, description: e.target.value }))}
                  className="w-full p-2 border border-border rounded-md bg-background text-card-foreground resize-none"
                  rows={3}
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-card-foreground">Start Time</label>
                  <Input
                    type="time"
                    value={eventForm.startTime?.toTimeString().slice(0, 5) || ''}
                    onChange={(e) => {
                      const [hours, minutes] = e.target.value.split(':');
                      const startTime = new Date(eventForm.startTime || new Date());
                      startTime.setHours(parseInt(hours), parseInt(minutes));
                      setEventForm(prev => ({ ...prev, startTime }));
                    }}
                  />
                </div>
                
                <div>
                  <label className="text-sm font-medium text-card-foreground">End Time</label>
                  <Input
                    type="time"
                    value={eventForm.endTime?.toTimeString().slice(0, 5) || ''}
                    onChange={(e) => {
                      const [hours, minutes] = e.target.value.split(':');
                      const endTime = new Date(eventForm.endTime || new Date());
                      endTime.setHours(parseInt(hours), parseInt(minutes));
                      setEventForm(prev => ({ ...prev, endTime }));
                    }}
                  />
                </div>
              </div>
              
              <div>
                <label className="text-sm font-medium text-card-foreground">Location</label>
                <Input
                  value={eventForm.location}
                  onChange={(e) => setEventForm(prev => ({ ...prev, location: e.target.value }))}
                  placeholder="Enter location"
                />
              </div>
              
              <div>
                <label className="text-sm font-medium text-card-foreground">Recurring Pattern</label>
                <select
                  value={selectedPattern?.id || ''}
                  onChange={(e) => {
                    const pattern = patterns.find(p => p.id === e.target.value);
                    setSelectedPattern(pattern || null);
                  }}
                  className="w-full p-2 border border-border rounded-md bg-background text-card-foreground"
                >
                  <option value="">Select Pattern</option>
                  {patterns.map(pattern => (
                    <option key={pattern.id} value={pattern.id}>
                      {pattern.name} - {getPatternDescription(pattern)}
                    </option>
                  ))}
                </select>
              </div>
              
              <div>
                <label className="text-sm font-medium text-card-foreground">Color</label>
                <div className="flex items-center space-x-2">
                  <input
                    type="color"
                    value={eventForm.color || '#3B82F6'}
                    onChange={(e) => setEventForm(prev => ({ ...prev, color: e.target.value }))}
                    className="w-8 h-8 rounded border border-border"
                  />
                  <span className="text-sm text-muted-foreground">Event color</span>
                </div>
              </div>
              
              <div className="flex justify-end space-x-2">
                <Button variant="outline" onClick={() => {
                  setShowEventForm(false);
                  setIsEditingEvent(false);
                  setSelectedEvent(null);
                  resetEventForm();
                }}>
                  Cancel
                </Button>
                <Button onClick={isEditingEvent ? updateRecurringEvent : createRecurringEvent}>
                  <Save className="w-4 h-4 mr-2" />
                  {isEditingEvent ? 'Update Event' : 'Create Event'}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
