/**
 * Resource Management Component
 * 
 * Manage rooms, equipment, and people resources for scheduling
 */

'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { Badge } from '@/components/common/Badge';
import { Input } from '@/components/common/Input';
import { 
  Building,
  Users,
  Monitor,
  Phone,
  Video,
  MapPin,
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
  Search,
  Filter,
  SortAsc,
  SortDesc,
  BarChart3,
  PieChart,
  TrendingUp,
  Activity,
  Zap,
  Shield,
  Globe,
  Smartphone,
  Cloud,
  Database,
  Lock,
  Unlock,
  Eye,
  EyeOff,
  Bell,
  Mail,
  MessageSquare,
  FileText,
  Image,
  Link,
  Share2,
  Archive,
  Star,
  Heart,
  ThumbsUp,
  Play,
  Pause,
  Stop,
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
  MoreVertical
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface Resource {
  id: string;
  name: string;
  type: 'room' | 'equipment' | 'person';
  category: string;
  description?: string;
  location?: string;
  capacity?: number;
  features?: string[];
  availability: {
    startTime: string;
    endTime: string;
    days: number[];
    exceptions?: Array<{
      date: string;
      startTime: string;
      endTime: string;
      reason: string;
    }>;
  };
  bookingRules: {
    maxAdvanceBooking: number; // days
    minBookingDuration: number; // minutes
    maxBookingDuration: number; // minutes
    requiresApproval: boolean;
    allowedUsers?: string[];
    restrictedUsers?: string[];
  };
  status: 'available' | 'busy' | 'maintenance' | 'unavailable';
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

interface ResourceBooking {
  id: string;
  resourceId: string;
  resourceName: string;
  userId: string;
  userName: string;
  startTime: Date;
  endTime: Date;
  purpose: string;
  attendees?: string[];
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed';
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

interface GenericResourceManagementProps {
  resources: Resource[];
  bookings: ResourceBooking[];
  onCreateResource: (resource: Omit<Resource, 'id' | 'createdAt' | 'updatedAt'>) => void;
  onUpdateResource: (resourceId: string, updates: Partial<Resource>) => void;
  onDeleteResource: (resourceId: string) => void;
  onCreateBooking: (booking: Omit<ResourceBooking, 'id' | 'createdAt' | 'updatedAt'>) => void;
  onUpdateBooking: (bookingId: string, updates: Partial<ResourceBooking>) => void;
  onCancelBooking: (bookingId: string) => void;
  onApproveBooking?: (bookingId: string) => void;
  onRejectBooking?: (bookingId: string, reason: string) => void;
  onCheckAvailability?: (resourceId: string, startTime: Date, endTime: Date) => Promise<boolean>;
  onGetResourceSchedule?: (resourceId: string, date: Date) => Promise<ResourceBooking[]>;
  className?: string;
  theme?: 'default' | 'minimal' | 'modern' | 'dark';
  size?: 'sm' | 'md' | 'lg';
  enableBookingManagement?: boolean;
  enableApprovalWorkflow?: boolean;
  enableAnalytics?: boolean;
  enableMaintenanceMode?: boolean;
  enableCapacityManagement?: boolean;
}

export default function GenericResourceManagement({
  resources = [],
  bookings = [],
  onCreateResource,
  onUpdateResource,
  onDeleteResource,
  onCreateBooking,
  onUpdateBooking,
  onCancelBooking,
  onApproveBooking,
  onRejectBooking,
  onCheckAvailability,
  onGetResourceSchedule,
  className = '',
  theme = 'default',
  size = 'md',
  enableBookingManagement = true,
  enableApprovalWorkflow = true,
  enableAnalytics = true,
  enableMaintenanceMode = true,
  enableCapacityManagement = true
}: GenericResourceManagementProps) {
  const [activeTab, setActiveTab] = useState<'resources' | 'bookings' | 'schedule' | 'analytics'>('resources');
  const [selectedResource, setSelectedResource] = useState<Resource | null>(null);
  const [showResourceForm, setShowResourceForm] = useState(false);
  const [showBookingForm, setShowBookingForm] = useState(false);
  const [isEditingResource, setIsEditingResource] = useState(false);
  const [isEditingBooking, setIsEditingBooking] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState<ResourceBooking | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedDate, setSelectedDate] = useState(new Date());

  // Resource form state
  const [resourceForm, setResourceForm] = useState<Partial<Resource>>({
    name: '',
    type: 'room',
    category: '',
    description: '',
    location: '',
    capacity: 1,
    features: [],
    availability: {
      startTime: '09:00',
      endTime: '17:00',
      days: [1, 2, 3, 4, 5] // Monday to Friday
    },
    bookingRules: {
      maxAdvanceBooking: 30,
      minBookingDuration: 30,
      maxBookingDuration: 480,
      requiresApproval: false
    },
    status: 'available',
    isActive: true
  });

  // Booking form state
  const [bookingForm, setBookingForm] = useState<Partial<ResourceBooking>>({
    resourceId: '',
    userId: '',
    userName: '',
    startTime: new Date(),
    endTime: new Date(Date.now() + 60 * 60 * 1000),
    purpose: '',
    attendees: [],
    status: 'pending',
    notes: ''
  });

  // Filter resources
  const filteredResources = resources.filter(resource => {
    const matchesSearch = resource.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         resource.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         resource.location?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = typeFilter === 'all' || resource.type === typeFilter;
    const matchesStatus = statusFilter === 'all' || resource.status === statusFilter;
    return matchesSearch && matchesType && matchesStatus;
  });

  // Filter bookings
  const filteredBookings = bookings.filter(booking => {
    const matchesSearch = booking.resourceName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         booking.userName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         booking.purpose.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || booking.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  // Resource management functions
  const createResource = () => {
    if (resourceForm.name && resourceForm.type) {
      const resource: Omit<Resource, 'id' | 'createdAt' | 'updatedAt'> = {
        name: resourceForm.name,
        type: resourceForm.type,
        category: resourceForm.category || '',
        description: resourceForm.description,
        location: resourceForm.location,
        capacity: resourceForm.capacity || 1,
        features: resourceForm.features || [],
        availability: resourceForm.availability || {
          startTime: '09:00',
          endTime: '17:00',
          days: [1, 2, 3, 4, 5]
        },
        bookingRules: resourceForm.bookingRules || {
          maxAdvanceBooking: 30,
          minBookingDuration: 30,
          maxBookingDuration: 480,
          requiresApproval: false
        },
        status: resourceForm.status || 'available',
        isActive: resourceForm.isActive || true
      };
      
      onCreateResource(resource);
      setShowResourceForm(false);
      resetResourceForm();
    }
  };

  const updateResource = () => {
    if (selectedResource && resourceForm.name) {
      onUpdateResource(selectedResource.id, resourceForm);
      setShowResourceForm(false);
      setIsEditingResource(false);
      setSelectedResource(null);
      resetResourceForm();
    }
  };

  const deleteResource = (resourceId: string) => {
    onDeleteResource(resourceId);
  };

  const toggleResourceStatus = (resourceId: string) => {
    const resource = resources.find(r => r.id === resourceId);
    if (resource) {
      const newStatus = resource.status === 'available' ? 'unavailable' : 'available';
      onUpdateResource(resourceId, { status: newStatus });
    }
  };

  // Booking management functions
  const createBooking = () => {
    if (bookingForm.resourceId && bookingForm.userId && bookingForm.startTime && bookingForm.endTime) {
      const booking: Omit<ResourceBooking, 'id' | 'createdAt' | 'updatedAt'> = {
        resourceId: bookingForm.resourceId,
        resourceName: resources.find(r => r.id === bookingForm.resourceId)?.name || '',
        userId: bookingForm.userId,
        userName: bookingForm.userName,
        startTime: bookingForm.startTime,
        endTime: bookingForm.endTime,
        purpose: bookingForm.purpose || '',
        attendees: bookingForm.attendees,
        status: bookingForm.status || 'pending',
        notes: bookingForm.notes
      };
      
      onCreateBooking(booking);
      setShowBookingForm(false);
      resetBookingForm();
    }
  };

  const updateBooking = () => {
    if (selectedBooking && bookingForm.resourceId) {
      onUpdateBooking(selectedBooking.id, bookingForm);
      setShowBookingForm(false);
      setIsEditingBooking(false);
      setSelectedBooking(null);
      resetBookingForm();
    }
  };

  const cancelBooking = (bookingId: string) => {
    onCancelBooking(bookingId);
  };

  const approveBooking = (bookingId: string) => {
    if (onApproveBooking) {
      onApproveBooking(bookingId);
    }
  };

  const rejectBooking = (bookingId: string, reason: string) => {
    if (onRejectBooking) {
      onRejectBooking(bookingId, reason);
    }
  };

  // Reset forms
  const resetResourceForm = () => {
    setResourceForm({
      name: '',
      type: 'room',
      category: '',
      description: '',
      location: '',
      capacity: 1,
      features: [],
      availability: {
        startTime: '09:00',
        endTime: '17:00',
        days: [1, 2, 3, 4, 5]
      },
      bookingRules: {
        maxAdvanceBooking: 30,
        minBookingDuration: 30,
        maxBookingDuration: 480,
        requiresApproval: false
      },
      status: 'available',
      isActive: true
    });
  };

  const resetBookingForm = () => {
    setBookingForm({
      resourceId: '',
      userId: '',
      userName: '',
      startTime: new Date(),
      endTime: new Date(Date.now() + 60 * 60 * 1000),
      purpose: '',
      attendees: [],
      status: 'pending',
      notes: ''
    });
  };

  // Utility functions
  const getResourceIcon = (type: string) => {
    switch (type) {
      case 'room': return Building;
      case 'equipment': return Monitor;
      case 'person': return Users;
      default: return Building;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'available': return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400';
      case 'busy': return 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400';
      case 'maintenance': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400';
      case 'unavailable': return 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400';
    }
  };

  const getBookingStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400';
      case 'confirmed': return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400';
      case 'cancelled': return 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400';
      case 'completed': return 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400';
    }
  };

  const getResourceStats = () => {
    const total = resources.length;
    const available = resources.filter(r => r.status === 'available').length;
    const busy = resources.filter(r => r.status === 'busy').length;
    const maintenance = resources.filter(r => r.status === 'maintenance').length;
    const unavailable = resources.filter(r => r.status === 'unavailable').length;
    const totalBookings = bookings.length;
    const pendingBookings = bookings.filter(b => b.status === 'pending').length;

    return {
      total,
      available,
      busy,
      maintenance,
      unavailable,
      totalBookings,
      pendingBookings,
      utilizationRate: total > 0 ? ((busy / total) * 100) : 0
    };
  };

  const stats = getResourceStats();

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
            <Building className="w-6 h-6 text-blue-600" />
            <h2 className="text-xl font-semibold text-gray-900">Resource Management</h2>
          </div>
          
          <div className="flex items-center space-x-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => setShowResourceForm(true)}
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Resource
            </Button>
            {enableBookingManagement && (
              <Button
                size="sm"
                onClick={() => setShowBookingForm(true)}
              >
                <Plus className="w-4 h-4 mr-2" />
                New Booking
              </Button>
            )}
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">{stats.total}</div>
            <div className="text-sm text-gray-500">Total Resources</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">{stats.available}</div>
            <div className="text-sm text-gray-500">Available</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">{stats.busy}</div>
            <div className="text-sm text-gray-500">Busy</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-yellow-600">{stats.maintenance}</div>
            <div className="text-sm text-gray-500">Maintenance</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-red-600">{stats.unavailable}</div>
            <div className="text-sm text-gray-500">Unavailable</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-purple-600">{stats.utilizationRate.toFixed(1)}%</div>
            <div className="text-sm text-gray-500">Utilization</div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <div className="flex space-x-8 px-4">
          {[
            { id: 'resources', label: 'Resources', icon: Building },
            { id: 'bookings', label: 'Bookings', icon: CalendarDays },
            { id: 'schedule', label: 'Schedule', icon: Clock },
            { id: 'analytics', label: 'Analytics', icon: BarChart3 }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={cn(
                'flex items-center space-x-2 py-4 border-b-2 transition-colors',
                activeTab === tab.id
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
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
        {activeTab === 'resources' && (
          <div className="p-4">
            {/* Filters */}
            <div className="flex items-center space-x-4 mb-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <Input
                    placeholder="Search resources..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="p-2 border border-gray-200 rounded-md bg-white text-gray-900"
              >
                <option value="all">All Types</option>
                <option value="room">Rooms</option>
                <option value="equipment">Equipment</option>
                <option value="person">People</option>
              </select>
              
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="p-2 border border-gray-200 rounded-md bg-white text-gray-900"
              >
                <option value="all">All Status</option>
                <option value="available">Available</option>
                <option value="busy">Busy</option>
                <option value="maintenance">Maintenance</option>
                <option value="unavailable">Unavailable</option>
              </select>
            </div>

            {/* Resources List */}
            <div className="space-y-4">
              {filteredResources.map(resource => {
                const ResourceIcon = getResourceIcon(resource.type);
                return (
                  <Card key={resource.id} className="hover:shadow-md transition-shadow">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4">
                          <ResourceIcon className="w-8 h-8 text-blue-600" />
                          <div>
                            <h3 className="font-medium text-gray-900">{resource.name}</h3>
                            <p className="text-sm text-gray-500 capitalize">{resource.type} • {resource.category}</p>
                            {resource.location && (
                              <p className="text-sm text-gray-500">{resource.location}</p>
                            )}
                            {resource.capacity && resource.capacity > 1 && (
                              <p className="text-sm text-gray-500">Capacity: {resource.capacity}</p>
                            )}
                          </div>
                          
                          <div className="flex items-center space-x-2">
                            <Badge className={getStatusColor(resource.status)}>
                              {resource.status}
                            </Badge>
                            {resource.bookingRules.requiresApproval && (
                              <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-200">
                                Requires Approval
                              </Badge>
                            )}
                          </div>
                        </div>
                        
                        <div className="flex items-center space-x-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => toggleResourceStatus(resource.id)}
                          >
                            {resource.status === 'available' ? 'Disable' : 'Enable'}
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setSelectedResource(resource);
                              setIsEditingResource(true);
                              setResourceForm(resource);
                              setShowResourceForm(true);
                            }}
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => deleteResource(resource.id)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === 'bookings' && (
          <div className="p-4">
            {/* Filters */}
            <div className="flex items-center space-x-4 mb-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <Input
                    placeholder="Search bookings..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="p-2 border border-gray-200 rounded-md bg-white text-gray-900"
              >
                <option value="all">All Status</option>
                <option value="pending">Pending</option>
                <option value="confirmed">Confirmed</option>
                <option value="cancelled">Cancelled</option>
                <option value="completed">Completed</option>
              </select>
            </div>

            {/* Bookings List */}
            <div className="space-y-4">
              {filteredBookings.map(booking => (
                <Card key={booking.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div>
                          <h3 className="font-medium text-gray-900">{booking.resourceName}</h3>
                          <p className="text-sm text-gray-500">{booking.userName}</p>
                          <p className="text-sm text-gray-500">{booking.purpose}</p>
                        </div>
                        
                        <div className="flex items-center space-x-2">
                          <Badge className={getBookingStatusColor(booking.status)}>
                            {booking.status}
                          </Badge>
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        <div className="text-right">
                          <p className="text-sm font-medium text-gray-900">
                            {booking.startTime.toLocaleDateString()}
                          </p>
                          <p className="text-sm text-gray-500">
                            {booking.startTime.toLocaleTimeString('en-US', {
                              hour: 'numeric',
                              minute: '2-digit'
                            })} - {booking.endTime.toLocaleTimeString('en-US', {
                              hour: 'numeric',
                              minute: '2-digit'
                            })}
                          </p>
                        </div>
                        
                        <div className="flex items-center space-x-1">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setSelectedBooking(booking);
                              setIsEditingBooking(true);
                              setBookingForm(booking);
                              setShowBookingForm(true);
                            }}
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                          
                          {booking.status === 'pending' && enableApprovalWorkflow && (
                            <>
                              <Button
                                size="sm"
                                onClick={() => approveBooking(booking.id)}
                              >
                                Approve
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => rejectBooking(booking.id, 'Rejected by admin')}
                              >
                                Reject
                              </Button>
                            </>
                          )}
                          
                          {booking.status !== 'cancelled' && booking.status !== 'completed' && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => cancelBooking(booking.id)}
                            >
                              Cancel
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'schedule' && (
          <div className="p-4">
            <div className="text-center py-8 text-gray-500">
              <Clock className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>Schedule view coming soon</p>
              <p className="text-sm">Visual calendar with resource availability</p>
            </div>
          </div>
        )}

        {activeTab === 'analytics' && (
          <div className="p-4">
            <div className="text-center py-8 text-gray-500">
              <BarChart3 className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>Analytics dashboard coming soon</p>
              <p className="text-sm">Track resource utilization and booking patterns</p>
            </div>
          </div>
        )}
      </div>

      {/* Resource Form Modal */}
      {showResourceForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-2xl">
            <CardHeader>
              <CardTitle>{isEditingResource ? 'Edit Resource' : 'Add New Resource'}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-700">Resource Name</label>
                  <Input
                    value={resourceForm.name}
                    onChange={(e) => setResourceForm(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="Enter resource name"
                  />
                </div>
                
                <div>
                  <label className="text-sm font-medium text-gray-700">Type</label>
                  <select
                    value={resourceForm.type}
                    onChange={(e) => setResourceForm(prev => ({ ...prev, type: e.target.value as any }))}
                    className="w-full p-2 border border-gray-200 rounded-md bg-white text-gray-900"
                  >
                    <option value="room">Room</option>
                    <option value="equipment">Equipment</option>
                    <option value="person">Person</option>
                  </select>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-700">Category</label>
                  <Input
                    value={resourceForm.category}
                    onChange={(e) => setResourceForm(prev => ({ ...prev, category: e.target.value }))}
                    placeholder="Enter category"
                  />
                </div>
                
                <div>
                  <label className="text-sm font-medium text-gray-700">Capacity</label>
                  <Input
                    type="number"
                    min="1"
                    value={resourceForm.capacity}
                    onChange={(e) => setResourceForm(prev => ({ ...prev, capacity: parseInt(e.target.value) || 1 }))}
                  />
                </div>
              </div>
              
              <div>
                <label className="text-sm font-medium text-gray-700">Description</label>
                <textarea
                  value={resourceForm.description}
                  onChange={(e) => setResourceForm(prev => ({ ...prev, description: e.target.value }))}
                  className="w-full p-2 border border-gray-200 rounded-md bg-white text-gray-900 resize-none"
                  rows={3}
                />
              </div>
              
              <div>
                <label className="text-sm font-medium text-gray-700">Location</label>
                <Input
                  value={resourceForm.location}
                  onChange={(e) => setResourceForm(prev => ({ ...prev, location: e.target.value }))}
                  placeholder="Enter location"
                />
              </div>
              
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={resourceForm.isActive}
                  onChange={(e) => setResourceForm(prev => ({ ...prev, isActive: e.target.checked }))}
                  className="rounded border-gray-200"
                />
                <label className="text-sm text-gray-700">Active</label>
              </div>
              
              <div className="flex justify-end space-x-2">
                <Button variant="outline" onClick={() => {
                  setShowResourceForm(false);
                  setIsEditingResource(false);
                  setSelectedResource(null);
                  resetResourceForm();
                }}>
                  Cancel
                </Button>
                <Button onClick={isEditingResource ? updateResource : createResource}>
                  <Save className="w-4 h-4 mr-2" />
                  {isEditingResource ? 'Update Resource' : 'Create Resource'}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Booking Form Modal */}
      {showBookingForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-lg">
            <CardHeader>
              <CardTitle>{isEditingBooking ? 'Edit Booking' : 'New Resource Booking'}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-700">Resource</label>
                <select
                  value={bookingForm.resourceId}
                  onChange={(e) => setBookingForm(prev => ({ ...prev, resourceId: e.target.value }))}
                  className="w-full p-2 border border-gray-200 rounded-md bg-white text-gray-900"
                >
                  <option value="">Select Resource</option>
                  {resources.map(resource => (
                    <option key={resource.id} value={resource.id}>
                      {resource.name} ({resource.type})
                    </option>
                  ))}
                </select>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-700">Start Time</label>
                  <Input
                    type="datetime-local"
                    value={bookingForm.startTime?.toISOString().slice(0, 16) || ''}
                    onChange={(e) => setBookingForm(prev => ({ ...prev, startTime: new Date(e.target.value) }))}
                  />
                </div>
                
                <div>
                  <label className="text-sm font-medium text-gray-700">End Time</label>
                  <Input
                    type="datetime-local"
                    value={bookingForm.endTime?.toISOString().slice(0, 16) || ''}
                    onChange={(e) => setBookingForm(prev => ({ ...prev, endTime: new Date(e.target.value) }))}
                  />
                </div>
              </div>
              
              <div>
                <label className="text-sm font-medium text-gray-700">Purpose</label>
                <Input
                  value={bookingForm.purpose}
                  onChange={(e) => setBookingForm(prev => ({ ...prev, purpose: e.target.value }))}
                  placeholder="Enter booking purpose"
                />
              </div>
              
              <div>
                <label className="text-sm font-medium text-gray-700">Notes</label>
                <textarea
                  value={bookingForm.notes}
                  onChange={(e) => setBookingForm(prev => ({ ...prev, notes: e.target.value }))}
                  className="w-full p-2 border border-gray-200 rounded-md bg-white text-gray-900 resize-none"
                  rows={3}
                />
              </div>
              
              <div className="flex justify-end space-x-2">
                <Button variant="outline" onClick={() => {
                  setShowBookingForm(false);
                  setIsEditingBooking(false);
                  setSelectedBooking(null);
                  resetBookingForm();
                }}>
                  Cancel
                </Button>
                <Button onClick={isEditingBooking ? updateBooking : createBooking}>
                  <Save className="w-4 h-4 mr-2" />
                  {isEditingBooking ? 'Update Booking' : 'Create Booking'}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
