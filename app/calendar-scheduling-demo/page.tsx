/**
 * Calendar & Scheduling Demo Page
 * 
 * Comprehensive demo of all calendar and scheduling components
 */

'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { Badge } from '@/components/common/Badge';
import { cn } from '@/lib/utils';
import { 
  Calendar as CalendarIcon,
  Clock,
  Users,
  Settings,
  Repeat,
  CheckCircle,
  AlertCircle,
  Info,
  CheckSquare,
  Bell,
  Video,
  Smartphone,
  Plus,
  Edit,
  Trash2,
  Download,
  Upload,
  Search,
  Filter,
  BarChart3,
  PieChart,
  TrendingUp,
  Activity,
  Zap,
  Shield,
  Globe,
  Building,
  Brain,
  Cloud,
  Database,
  Lock,
  Mail,
  MessageSquare,
  Phone,
  MapPin,
  FileText,
  Image,
  Link,
  Share2,
  Copy,
  Archive,
  Star,
  Heart,
  ThumbsUp,
  Eye,
  EyeOff,
  Play,
  Pause,
  Square,
  RefreshCw,
  RotateCcw,
  Maximize,
  Minimize,
  Move,
  RotateCw,
  ZoomIn,
  ZoomOut,
  Grid,
  List,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ChevronDown,
  MoreHorizontal,
  MoreVertical,
  X,
  Save,
  Send,
  User,
  UserPlus,
  UserMinus,
  UserCheck,
  UserX,
  Mail as MailIcon,
  Phone as PhoneIcon,
  MapPin as MapPinIcon,
  Clock as ClockIcon,
  Calendar as CalendarIcon2,
  Repeat as RepeatIcon,
  Settings as SettingsIcon,
  Bell as BellIcon,
  Shield as ShieldIcon,
  Zap as ZapIcon,
  Globe as GlobeIcon,
  Smartphone as SmartphoneIcon,
  Cloud as CloudIcon,
  Database as DatabaseIcon,
  Lock as LockIcon,
  FileText as FileTextIcon,
  Image as ImageIcon,
  Link as LinkIcon,
  Share2 as Share2Icon,
  Copy as CopyIcon,
  Archive as ArchiveIcon,
  Star as StarIcon,
  Heart as HeartIcon,
  ThumbsUp as ThumbsUpIcon,
  Eye as EyeIcon,
  EyeOff as EyeOffIcon,
  Play as PlayIcon,
  Pause as PauseIcon,
  Square as SquareIcon,
  RefreshCw as RefreshCwIcon,
  RotateCcw as RotateCcwIcon,
  Maximize as MaximizeIcon,
  Minimize as MinimizeIcon,
  Move as MoveIcon,
  RotateCw as RotateCwIcon,
  ZoomIn as ZoomInIcon,
  ZoomOut as ZoomOutIcon,
  Grid as GridIcon,
  List as ListIcon,
  CalendarDays as CalendarDaysIcon,
  ChevronLeft as ChevronLeftIcon,
  ChevronRight as ChevronRightIcon,
  ChevronUp as ChevronUpIcon,
  ChevronDown as ChevronDownIcon,
  MoreHorizontal as MoreHorizontalIcon,
  MoreVertical as MoreVerticalIcon,
  X as XIcon,
  Save as SaveIcon,
  Send as SendIcon
} from 'lucide-react';

import { 
  GenericCalendarView,
  GenericEventScheduler,
  GenericAvailabilityManager,
  GenericBookingSystem,
  GenericRecurringEvents,
  GenericAdvancedCalendar,
  GenericResourceManagement,
  GenericAIScheduling,
  GenericEventChecklists,
  GenericAdvancedNotifications,
  GenericMeetingCollaboration,
  GenericMobileOffline
} from '@/components/calendar';

export default function CalendarSchedulingDemo() {
  const [activeComponent, setActiveComponent] = useState<'calendar' | 'scheduler' | 'availability' | 'booking' | 'recurring' | 'advanced' | 'resources' | 'ai' | 'checklists' | 'notifications' | 'meetings' | 'mobile'>('calendar');
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [selectedEvent, setSelectedEvent] = useState<any>(null);
  const [showEventScheduler, setShowEventScheduler] = useState(false);

  // Mock data
  const [events, setEvents] = useState([
    {
      id: '1',
      title: 'Team Meeting',
      description: 'Weekly team sync',
      startTime: new Date(2024, 0, 15, 10, 0),
      endTime: new Date(2024, 0, 15, 11, 0),
      allDay: false,
      location: 'Conference Room A',
      attendees: ['john@example.com', 'jane@example.com'],
      color: '#3B82F6',
      status: 'confirmed' as const,
      type: 'meeting'
    },
    {
      id: '2',
      title: 'Project Deadline',
      description: 'Final project submission',
      startTime: new Date(2024, 0, 20, 17, 0),
      endTime: new Date(2024, 0, 20, 18, 0),
      allDay: false,
      location: 'Office',
      attendees: ['team@example.com'],
      color: '#EF4444',
      status: 'confirmed' as const,
      type: 'deadline'
    },
    {
      id: '3',
      title: 'Client Call',
      description: 'Quarterly review',
      startTime: new Date(2024, 0, 18, 14, 0),
      endTime: new Date(2024, 0, 18, 15, 0),
      allDay: false,
      location: 'Virtual',
      attendees: ['client@example.com'],
      color: '#10B981',
      status: 'confirmed' as const,
      type: 'appointment'
    }
  ]);

  const [bookings, setBookings] = useState([
    {
      id: '1',
      customerName: 'John Doe',
      customerEmail: 'john@example.com',
      customerPhone: '+1-555-0123',
      serviceId: '1',
      serviceName: 'Consultation',
      startTime: new Date(2024, 0, 16, 10, 0),
      endTime: new Date(2024, 0, 16, 11, 0),
      status: 'confirmed' as const,
      notes: 'First time client',
      location: 'Office',
      price: 150,
      paymentStatus: 'paid',
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      id: '2',
      customerName: 'Jane Smith',
      customerEmail: 'jane@example.com',
      customerPhone: '+1-555-0124',
      serviceId: '2',
      serviceName: 'Follow-up',
      startTime: new Date(2024, 0, 17, 14, 0),
      endTime: new Date(2024, 0, 17, 15, 0),
      status: 'pending' as const,
      notes: 'Returning client',
      location: 'Virtual',
      price: 100,
      paymentStatus: 'pending',
      createdAt: new Date(),
      updatedAt: new Date()
    }
  ]);

  const [services] = useState([
    {
      id: '1',
      name: 'Consultation',
      description: 'Initial consultation session',
      duration: 60,
      price: 150,
      isActive: true,
      maxBookings: 5,
      requirements: ['ID', 'Insurance card'],
      location: 'Office'
    },
    {
      id: '2',
      name: 'Follow-up',
      description: 'Follow-up session',
      duration: 30,
      price: 100,
      isActive: true,
      maxBookings: 10,
      requirements: ['Previous records'],
      location: 'Virtual'
    }
  ]);

  const [availableSlots] = useState([
    {
      id: '1',
      startTime: '09:00',
      endTime: '10:00',
      isAvailable: true,
      maxBookings: 1,
      currentBookings: 0
    },
    {
      id: '2',
      startTime: '10:00',
      endTime: '11:00',
      isAvailable: true,
      maxBookings: 1,
      currentBookings: 0
    },
    {
      id: '3',
      startTime: '14:00',
      endTime: '15:00',
      isAvailable: true,
      maxBookings: 1,
      currentBookings: 0
    }
  ]);

  const [availabilityRules, setAvailabilityRules] = useState([
    {
      id: '1',
      name: 'Business Hours',
      days: [1, 2, 3, 4, 5], // Monday to Friday
      timeSlots: [
        {
          id: '1',
          startTime: '09:00',
          endTime: '17:00',
          isAvailable: true,
          maxBookings: 1,
          currentBookings: 0
        }
      ],
      isActive: true,
      priority: 1
    }
  ]);

  const [workingHours, setWorkingHours] = useState([
    { day: 'Monday', startTime: '09:00', endTime: '17:00', isWorking: true },
    { day: 'Tuesday', startTime: '09:00', endTime: '17:00', isWorking: true },
    { day: 'Wednesday', startTime: '09:00', endTime: '17:00', isWorking: true },
    { day: 'Thursday', startTime: '09:00', endTime: '17:00', isWorking: true },
    { day: 'Friday', startTime: '09:00', endTime: '17:00', isWorking: true },
    { day: 'Saturday', startTime: '10:00', endTime: '15:00', isWorking: false },
    { day: 'Sunday', startTime: '10:00', endTime: '15:00', isWorking: false }
  ]);

  const [patterns, setPatterns] = useState([
    {
      id: '1',
      name: 'Weekly Team Meeting',
      description: 'Every Monday at 10 AM',
      pattern: 'weekly' as const,
      interval: 1,
      daysOfWeek: [1], // Monday
      startDate: new Date(),
      isActive: true,
      priority: 1
    },
    {
      id: '2',
      name: 'Monthly Review',
      description: 'First Monday of every month',
      pattern: 'monthly' as const,
      interval: 1,
      dayOfMonth: 1,
      weekOfMonth: 1,
      startDate: new Date(),
      isActive: true,
      priority: 2
    }
  ]);

  const [recurringEvents, setRecurringEvents] = useState([
    {
      id: '1',
      title: 'Weekly Standup',
      description: 'Daily team standup',
      startTime: new Date(2024, 0, 15, 9, 0),
      endTime: new Date(2024, 0, 15, 9, 30),
      location: 'Conference Room',
      attendees: ['team@example.com'],
      color: '#3B82F6',
      recurringPattern: patterns[0],
      generatedEvents: [],
      createdAt: new Date(),
      updatedAt: new Date()
    }
  ]);

  // Event handlers
  const handleEventSave = (event: any) => {
    if (event.id) {
      setEvents(prev => prev.map(e => e.id === event.id ? event : e));
    } else {
      const newEvent = { ...event, id: `event_${Date.now()}` };
      setEvents(prev => [...prev, newEvent]);
    }
    setShowEventScheduler(false);
    setSelectedEvent(null);
  };

  const handleEventDelete = (eventId: string) => {
    setEvents(prev => prev.filter(e => e.id !== eventId));
  };

  const handleBookingCreate = (booking: any) => {
    const newBooking = { ...booking, id: `booking_${Date.now()}`, createdAt: new Date(), updatedAt: new Date() };
    setBookings(prev => [...prev, newBooking]);
  };

  const handleBookingUpdate = (bookingId: string, updates: any) => {
    setBookings(prev => prev.map(b => b.id === bookingId ? { ...b, ...updates, updatedAt: new Date() } : b));
  };

  const handleBookingCancel = (bookingId: string) => {
    setBookings(prev => prev.map(b => b.id === bookingId ? { ...b, status: 'cancelled', updatedAt: new Date() } : b));
  };

  const handleBookingConfirm = (bookingId: string) => {
    setBookings(prev => prev.map(b => b.id === bookingId ? { ...b, status: 'confirmed', updatedAt: new Date() } : b));
  };

  const handleBookingComplete = (bookingId: string) => {
    setBookings(prev => prev.map(b => b.id === bookingId ? { ...b, status: 'completed', updatedAt: new Date() } : b));
  };

  const handlePatternCreate = (pattern: any) => {
    const newPattern = { ...pattern, id: `pattern_${Date.now()}` };
    setPatterns(prev => [...prev, newPattern]);
  };

  const handlePatternUpdate = (patternId: string, updates: any) => {
    setPatterns(prev => prev.map(p => p.id === patternId ? { ...p, ...updates } : p));
  };

  const handlePatternDelete = (patternId: string) => {
    setPatterns(prev => prev.filter(p => p.id !== patternId));
  };

  const handleRecurringEventCreate = (event: any) => {
    const newEvent = { ...event, id: `recurring_${Date.now()}`, createdAt: new Date(), updatedAt: new Date() };
    setRecurringEvents(prev => [...prev, newEvent]);
  };

  const handleRecurringEventUpdate = (eventId: string, updates: any) => {
    setRecurringEvents(prev => prev.map(e => e.id === eventId ? { ...e, ...updates, updatedAt: new Date() } : e));
  };

  const handleRecurringEventDelete = (eventId: string) => {
    setRecurringEvents(prev => prev.filter(e => e.id !== eventId));
  };

  const handleAvailabilityUpdate = (rules: any) => {
    setAvailabilityRules(rules);
  };

  const handleWorkingHoursUpdate = (hours: any) => {
    setWorkingHours(hours);
  };

  const components = [
    {
      id: 'calendar',
      name: 'Calendar View',
      description: 'Multi-view calendar with month, week, and day views',
      icon: CalendarIcon,
      features: [
        'Month, Week, Day views',
        'Event creation and editing',
        'Drag & drop support',
        'Conflict detection',
        'Time zone support',
        'Export/Import functionality',
        'Multi-select events',
        'Custom event colors',
        'Recurring event display',
        'Responsive design'
      ]
    },
    {
      id: 'scheduler',
      name: 'Event Scheduler',
      description: 'Create and edit calendar events with advanced features',
      icon: Settings,
      features: [
        'Rich event creation form',
        'Recurring event patterns',
        'Attendee management',
        'Reminder system',
        'File attachments',
        'Event templates',
        'Conflict detection',
        'Auto-scheduling',
        'Analytics integration',
        'Collaboration features'
      ]
    },
    {
      id: 'availability',
      name: 'Availability Manager',
      description: 'Manage time slots and availability for scheduling',
      icon: Clock,
      features: [
        'Time slot management',
        'Working hours configuration',
        'Break management',
        'Availability rules',
        'Bulk operations',
        'Template system',
        'Conflict detection',
        'Analytics dashboard',
        'Integration APIs',
        'Multi-user support'
      ]
    },
    {
      id: 'booking',
      name: 'Booking System',
      description: 'Handle appointment booking and scheduling',
      icon: Users,
      features: [
        'Customer booking interface',
        'Service management',
        'Payment processing',
        'Reminder notifications',
        'Booking analytics',
        'Bulk operations',
        'Export functionality',
        'Multi-service support',
        'Real-time availability',
        'Customer management'
      ]
    },
    {
      id: 'recurring',
      name: 'Recurring Events',
      description: 'Manage recurring event patterns and schedules',
      icon: Repeat,
      features: [
        'Pattern management',
        'Custom recurrence rules',
        'Exception handling',
        'Event generation',
        'Template system',
        'Bulk operations',
        'Analytics tracking',
        'Export/Import',
        'Modification tracking',
        'Skip occurrence options'
      ]
    },
    {
      id: 'advanced',
      name: 'Advanced Calendar Features',
      description: 'Time zones, sync, and advanced calendar management',
      icon: Globe,
      features: [
        'Multi-timezone support',
        'Calendar synchronization',
        'Import/Export (ICS, CSV, JSON)',
        'Advanced settings',
        'Calendar permissions',
        'Working hours configuration',
        'Holiday management',
        'Sync status monitoring'
      ]
    },
    {
      id: 'resources',
      name: 'Resource Management',
      description: 'Manage rooms, equipment, and people resources',
      icon: Building,
      features: [
        'Resource booking system',
        'Capacity management',
        'Maintenance mode',
        'Approval workflow',
        'Resource scheduling',
        'Conflict resolution',
        'Utilization tracking',
        'Resource analytics'
      ]
    },
    {
      id: 'ai',
      name: 'AI-Powered Scheduling',
      description: 'Smart scheduling suggestions and conflict resolution',
      icon: Brain,
      features: [
        'Smart time suggestions',
        'Conflict resolution',
        'Resource optimization',
        'Attendee preferences',
        'Pattern recognition',
        'Predictive scheduling',
        'Automated rescheduling',
        'Performance analytics'
      ]
    },
    {
      id: 'checklists',
      name: 'Event Checklists & Tasks',
      description: 'Comprehensive task management and checklist system for events',
      icon: CheckSquare,
      features: [
        'Event-specific checklists',
        'Task tracking and progress',
        'Checklist templates',
        'Priority management',
        'Due date tracking',
        'Attachment support',
        'Dependency management',
        'Progress analytics'
      ]
    },
    {
      id: 'notifications',
      name: 'Advanced Notifications',
      description: 'Multi-channel notification system with templates and rules',
      icon: Bell,
      features: [
        'Multi-channel notifications',
        'Notification templates',
        'Automated rules',
        'Escalation management',
        'Delivery tracking',
        'User preferences',
        'Bulk operations',
        'Analytics dashboard'
      ]
    },
    {
      id: 'meetings',
      name: 'Meeting & Collaboration',
      description: 'Video conferencing with advanced collaboration features',
      icon: Video,
      features: [
        'Video conferencing integration',
        'Screen sharing and whiteboard',
        'Meeting recordings and transcripts',
        'Real-time chat during events',
        'Breakout rooms management',
        'Poll and survey system',
        'Participant management',
        'Meeting analytics'
      ]
    },
    {
      id: 'mobile',
      name: 'Mobile & Offline Features',
      description: 'Progressive Web App with offline capabilities and mobile optimization',
      icon: Smartphone,
      features: [
        'Progressive Web App (PWA) support',
        'Offline event creation and editing',
        'Sync when connection restored',
        'Mobile-optimized interfaces',
        'Push notifications for mobile',
        'Background sync capabilities',
        'Device management',
        'Offline analytics'
      ]
    }
  ];

  const currentComponent = components.find(c => c.id === activeComponent);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="border-b border-gray-200 bg-white">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <CalendarIcon className="w-8 h-8 text-blue-600" />
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Calendar & Scheduling System</h1>
                <p className="text-gray-600">Comprehensive scheduling and calendar management solution</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-2">
              <Button variant="outline">
                <Download className="w-4 h-4 mr-2" />
                Export Data
              </Button>
              <Button variant="outline">
                <Upload className="w-4 h-4 mr-2" />
                Import Data
              </Button>
              <Button>
                <Plus className="w-4 h-4 mr-2" />
                Quick Add
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Settings className="w-5 h-5" />
                  <span>Components</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {components.map(component => (
                  <button
                    key={component.id}
                    onClick={() => setActiveComponent(component.id as any)}
                    className={cn(
                      'w-full flex items-center space-x-3 p-3 rounded-lg transition-colors text-left',
                      activeComponent === component.id
                        ? 'bg-blue-600 text-white'
                        : 'hover:bg-gray-100'
                    )}
                  >
                    <component.icon className="w-5 h-5" />
                    <div>
                      <div className="font-medium">{component.name}</div>
                      <div className="text-sm opacity-75">{component.description}</div>
                    </div>
                  </button>
                ))}
              </CardContent>
            </Card>

            {/* Features Overview */}
            <Card className="mt-6">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Zap className="w-5 h-5" />
                  <span>Key Features</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span className="text-sm">Multi-view Calendar</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span className="text-sm">Event Scheduling</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span className="text-sm">Availability Management</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span className="text-sm">Booking System</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span className="text-sm">Recurring Events</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span className="text-sm">Conflict Detection</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span className="text-sm">Payment Processing</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span className="text-sm">Analytics & Reporting</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span className="text-sm">Multi-tenant Support</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span className="text-sm">API Integration</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            {/* Component Header */}
            <Card className="mb-6">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    {currentComponent && <currentComponent.icon className="w-6 h-6 text-primary" />}
                    <div>
                      <CardTitle>{currentComponent?.name}</CardTitle>
                      <p className="text-muted-foreground">{currentComponent?.description}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">Production Ready</Badge>
                    <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">Database Driven</Badge>
                    <Badge variant="outline" className="bg-purple-50 text-purple-700 border-purple-200">Theme Integrated</Badge>
                  </div>
                </div>
              </CardHeader>
            </Card>

            {/* Component Demo */}
            <Card>
              <CardContent className="p-0">
                {activeComponent === 'calendar' && (
                  <GenericCalendarView
                    events={events}
                    currentDate={selectedDate}
                    onDateChange={setSelectedDate}
                    onEventClick={(event) => {
                      setSelectedEvent(event);
                      setShowEventScheduler(true);
                    }}
                    onEventCreate={(date) => {
                      setSelectedEvent({ startTime: date, endTime: new Date(date.getTime() + 60 * 60 * 1000) });
                      setShowEventScheduler(true);
                    }}
                    onEventUpdate={handleEventSave}
                    onEventDelete={handleEventDelete}
                    enableEventCreation={true}
                    enableEventEditing={true}
                    enableEventDeletion={true}
                    enableDragDrop={true}
                    enableRecurringEvents={true}
                    enableTimeZoneSupport={true}
                    enableMultiSelect={true}
                    enableExport={true}
                    enableImport={true}
                  />
                )}

                {activeComponent === 'scheduler' && (
                  <div className="p-6">
                    <div className="text-center py-8">
                      <Settings className="w-12 h-12 mx-auto mb-4 text-muted-foreground opacity-50" />
                      <h3 className="text-lg font-medium text-card-foreground mb-2">Event Scheduler</h3>
                      <p className="text-muted-foreground mb-4">Click "New Event" to open the scheduler</p>
                      <Button onClick={() => setShowEventScheduler(true)}>
                        <Plus className="w-4 h-4 mr-2" />
                        New Event
                      </Button>
                    </div>
                  </div>
                )}

                {activeComponent === 'availability' && (
                  <GenericAvailabilityManager
                    availabilityRules={availabilityRules}
                    workingHours={workingHours}
                    onUpdateRules={handleAvailabilityUpdate}
                    onUpdateWorkingHours={handleWorkingHoursUpdate}
                    enableBulkOperations={true}
                    enableTemplates={true}
                    enableTimeZoneSupport={true}
                    enableConflictDetection={true}
                    enableAnalytics={true}
                    enableIntegration={true}
                  />
                )}

                {activeComponent === 'booking' && (
                  <GenericBookingSystem
                    bookings={bookings}
                    services={services}
                    availableSlots={availableSlots}
                    onCreateBooking={handleBookingCreate}
                    onUpdateBooking={handleBookingUpdate}
                    onCancelBooking={handleBookingCancel}
                    onConfirmBooking={handleBookingConfirm}
                    onCompleteBooking={handleBookingComplete}
                    enablePaymentProcessing={true}
                    enableReminders={true}
                    enableNotifications={true}
                    enableAnalytics={true}
                    enableExport={true}
                    enableBulkOperations={true}
                  />
                )}

                {activeComponent === 'recurring' && (
                  <GenericRecurringEvents
                    recurringEvents={recurringEvents}
                    patterns={patterns}
                    onCreatePattern={handlePatternCreate}
                    onUpdatePattern={handlePatternUpdate}
                    onDeletePattern={handlePatternDelete}
                    onCreateRecurringEvent={handleRecurringEventCreate}
                    onUpdateRecurringEvent={handleRecurringEventUpdate}
                    onDeleteRecurringEvent={handleRecurringEventDelete}
                    enablePatternTemplates={true}
                    enableBulkOperations={true}
                    enableAnalytics={true}
                    enableExport={true}
                    enableImport={true}
                  />
                )}

                {activeComponent === 'advanced' && (
                  <GenericAdvancedCalendar
                    timeZones={[]}
                    calendarSyncs={[]}
                    calendarSettings={[]}
                    onUpdateTimeZones={() => {}}
                    onUpdateSyncs={() => {}}
                    onUpdateSettings={() => {}}
                    onSyncCalendar={async () => {}}
                    onTestConnection={async () => true}
                    onImportCalendar={async () => {}}
                    onExportCalendar={async () => {}}
                    enableMultiCalendar={true}
                    enableTimeZoneSupport={true}
                    enableSyncManagement={true}
                    enableAdvancedSettings={true}
                    enableAnalytics={true}
                    enableMobileSupport={true}
                  />
                )}

                {activeComponent === 'resources' && (
                  <GenericResourceManagement
                    resources={[]}
                    bookings={[]}
                    onCreateResource={() => {}}
                    onUpdateResource={() => {}}
                    onDeleteResource={() => {}}
                    onCreateBooking={() => {}}
                    onUpdateBooking={() => {}}
                    onCancelBooking={() => {}}
                    onApproveBooking={() => {}}
                    onRejectBooking={() => {}}
                    onCheckAvailability={async () => true}
                    onGetResourceSchedule={async () => []}
                    enableBookingManagement={true}
                    enableApprovalWorkflow={true}
                    enableAnalytics={true}
                    enableMaintenanceMode={true}
                    enableCapacityManagement={true}
                  />
                )}

                {activeComponent === 'ai' && (
                  <GenericAIScheduling
                    suggestions={[]}
                    onApplySuggestion={() => {}}
                    onRejectSuggestion={() => {}}
                    onGenerateSuggestions={async () => {}}
                    onOptimizeSchedule={async () => {}}
                    enableConflictResolution={true}
                    enableResourceOptimization={true}
                    enableAttendeePreferences={true}
                    enableSmartSuggestions={true}
                  />
                )}

                {activeComponent === 'checklists' && (
                  <GenericEventChecklists
                    eventChecklists={[]}
                    checklistTemplates={[]}
                    onCreateChecklist={() => {}}
                    onUpdateChecklist={() => {}}
                    onDeleteChecklist={() => {}}
                    onCreateTemplate={() => {}}
                    onUpdateTemplate={() => {}}
                    onDeleteTemplate={() => {}}
                    onToggleItem={() => {}}
                    onUpdateItem={() => {}}
                    enableTemplates={true}
                    enableAttachments={true}
                    enableDependencies={true}
                    enableTimeTracking={true}
                    enableProgressTracking={true}
                    enableNotifications={true}
                    enableExport={true}
                    enableImport={true}
                  />
                )}

                {activeComponent === 'notifications' && (
                  <GenericAdvancedNotifications
                    notifications={[]}
                    templates={[]}
                    channels={[]}
                    rules={[]}
                    settings={[]}
                    onCreateNotification={() => {}}
                    onUpdateNotification={() => {}}
                    onDeleteNotification={() => {}}
                    onCreateTemplate={() => {}}
                    onUpdateTemplate={() => {}}
                    onDeleteTemplate={() => {}}
                    onCreateRule={() => {}}
                    onUpdateRule={() => {}}
                    onDeleteRule={() => {}}
                    onUpdateChannelSettings={() => {}}
                    onTestChannel={async () => {}}
                    enableTemplates={true}
                    enableRules={true}
                    enableChannels={true}
                    enableBulkOperations={true}
                    enableScheduling={true}
                    enableEscalation={true}
                    enableAnalytics={true}
                    enableUserSettings={true}
                  />
                )}

                {activeComponent === 'meetings' && (
                  <GenericMeetingCollaboration
                    meetings={[]}
                    onCreateMeeting={() => {}}
                    onUpdateMeeting={() => {}}
                    onDeleteMeeting={() => {}}
                    onJoinMeeting={async () => {}}
                    onLeaveMeeting={async () => {}}
                    onStartRecording={async () => {}}
                    onStopRecording={async () => {}}
                    onSendChatMessage={async () => {}}
                    onCreatePoll={async () => {}}
                    onVotePoll={async () => {}}
                    onCreateBreakoutRoom={async () => {}}
                    onJoinBreakoutRoom={async () => {}}
                    onLeaveBreakoutRoom={async () => {}}
                    onEndBreakoutRoom={async () => {}}
                    onCreateWhiteboard={async () => {}}
                    onUpdateWhiteboard={async () => {}}
                    onShareScreen={async () => {}}
                    onStopScreenShare={async () => {}}
                    onMuteParticipant={async () => {}}
                    onUnmuteParticipant={async () => {}}
                    onEnableVideo={async () => {}}
                    onDisableVideo={async () => {}}
                    onRemoveParticipant={async () => {}}
                    onPromoteToCoHost={async () => {}}
                    onDemoteFromCoHost={async () => {}}
                    enableRecording={true}
                    enableChat={true}
                    enableWhiteboard={true}
                    enablePolls={true}
                    enableBreakoutRooms={true}
                    enableScreenSharing={true}
                    enableParticipantManagement={true}
                    enableTranscription={true}
                    enableAnalytics={true}
                  />
                )}

                {activeComponent === 'mobile' && (
                  <GenericMobileOffline
                    offlineEvents={[]}
                    syncQueue={[]}
                    devices={[]}
                    settings={{
                      enableOfflineMode: true,
                      enablePushNotifications: true,
                      enableBackgroundSync: true,
                      enableInstallPrompt: true,
                      cacheStrategy: 'cache_first',
                      maxCacheSize: 100,
                      syncInterval: 5,
                      offlineDataRetention: 30,
                      enableAutoSync: true,
                      enableManualSync: true,
                      enableConflictResolution: true
                    }}
                    onCreateOfflineEvent={() => {}}
                    onUpdateOfflineEvent={() => {}}
                    onDeleteOfflineEvent={() => {}}
                    onSyncEvent={async () => {}}
                    onSyncAll={async () => {}}
                    onRetrySync={async () => {}}
                    onClearSyncQueue={() => {}}
                    onUpdateSettings={() => {}}
                    onInstallPWA={async () => {}}
                    onUninstallPWA={async () => {}}
                    onRequestNotificationPermission={async () => true}
                    onClearCache={async () => {}}
                    onExportOfflineData={async () => {}}
                    onImportOfflineData={async () => {}}
                    enableOfflineMode={true}
                    enablePushNotifications={true}
                    enableBackgroundSync={true}
                    enableInstallPrompt={true}
                    enableConflictResolution={true}
                    enableDeviceManagement={true}
                    enableAnalytics={true}
                  />
                )}
              </CardContent>
            </Card>

            {/* Features List */}
            {currentComponent && (
              <Card className="mt-6">
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Zap className="w-5 h-5" />
                    <span>{currentComponent.name} Features</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {currentComponent.features.map((feature, index) => (
                      <div key={index} className="flex items-center space-x-2">
                        <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
                        <span className="text-sm">{feature}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>

      {/* Event Scheduler Modal */}
      {showEventScheduler && (
        <GenericEventScheduler
          event={selectedEvent}
          isOpen={showEventScheduler}
          onClose={() => {
            setShowEventScheduler(false);
            setSelectedEvent(null);
          }}
          onSave={handleEventSave}
          onDelete={handleEventDelete}
          enableRecurring={true}
          enableAttachments={true}
          enableReminders={true}
          enableCollaboration={true}
          enableTemplates={true}
          enableTimeZoneSupport={true}
          enableConflictDetection={true}
          enableAutoScheduling={true}
          enableAnalytics={true}
        />
      )}
    </div>
  );
}
