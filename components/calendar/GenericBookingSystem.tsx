/**
 * Booking System Component
 * 
 * Handle appointment booking and scheduling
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
  User,
  Mail,
  Phone,
  MapPin,
  CreditCard,
  CheckCircle,
  AlertCircle,
  Info,
  Plus,
  Edit,
  Trash2,
  Download,
  Upload,
  Search,
  Filter,
  SortAsc,
  SortDesc
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface Booking {
  id: string;
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  serviceId: string;
  serviceName: string;
  startTime: Date;
  endTime: Date;
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed' | 'no-show';
  notes?: string;
  location?: string;
  price?: number;
  paymentStatus: 'pending' | 'paid' | 'refunded' | 'failed';
  createdAt: Date;
  updatedAt: Date;
  reminders?: Array<{
    id: string;
    type: 'email' | 'sms' | 'call';
    sentAt: Date;
    status: 'sent' | 'delivered' | 'failed';
  }>;
  attachments?: Array<{
    id: string;
    name: string;
    url: string;
    type: string;
  }>;
}

interface Service {
  id: string;
  name: string;
  description?: string;
  duration: number; // minutes
  price: number;
  isActive: boolean;
  maxBookings?: number;
  requirements?: string[];
  location?: string;
}

interface TimeSlot {
  id: string;
  startTime: string;
  endTime: string;
  isAvailable: boolean;
  maxBookings: number;
  currentBookings: number;
}

interface GenericBookingSystemProps {
  bookings: Booking[];
  services: Service[];
  availableSlots: TimeSlot[];
  onCreateBooking: (booking: Omit<Booking, 'id' | 'createdAt' | 'updatedAt'>) => void;
  onUpdateBooking: (bookingId: string, updates: Partial<Booking>) => void;
  onCancelBooking: (bookingId: string) => void;
  onConfirmBooking: (bookingId: string) => void;
  onCompleteBooking: (bookingId: string) => void;
  onGetAvailableSlots?: (date: Date, serviceId: string) => Promise<TimeSlot[]>;
  onSendReminder?: (bookingId: string, type: 'email' | 'sms') => void;
  onProcessPayment?: (bookingId: string) => Promise<boolean>;
  className?: string;
  theme?: 'default' | 'minimal' | 'modern' | 'dark';
  size?: 'sm' | 'md' | 'lg';
  enablePaymentProcessing?: boolean;
  enableReminders?: boolean;
  enableNotifications?: boolean;
  enableAnalytics?: boolean;
  enableExport?: boolean;
  enableBulkOperations?: boolean;
}

export default function GenericBookingSystem({
  bookings = [],
  services = [],
  availableSlots = [],
  onCreateBooking,
  onUpdateBooking,
  onCancelBooking,
  onConfirmBooking,
  onCompleteBooking,
  onGetAvailableSlots,
  onSendReminder,
  onProcessPayment,
  className = '',
  theme = 'default',
  size = 'md',
  enablePaymentProcessing = true,
  enableReminders = true,
  enableNotifications = true,
  enableAnalytics = true,
  enableExport = true,
  enableBulkOperations = true
}: GenericBookingSystemProps) {
  const [activeTab, setActiveTab] = useState<'bookings' | 'calendar' | 'services' | 'analytics'>('bookings');
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [selectedService, setSelectedService] = useState<string>('');
  const [selectedSlot, setSelectedSlot] = useState<TimeSlot | null>(null);
  const [showBookingForm, setShowBookingForm] = useState(false);
  const [showBookingDetails, setShowBookingDetails] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'date' | 'customer' | 'status'>('date');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

  // Booking form state
  const [bookingForm, setBookingForm] = useState({
    customerName: '',
    customerEmail: '',
    customerPhone: '',
    serviceId: '',
    startTime: '',
    endTime: '',
    notes: '',
    location: ''
  });

  // Filter and sort bookings
  const filteredBookings = bookings
    .filter(booking => {
      const matchesSearch = booking.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           booking.customerEmail.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           booking.serviceName.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = statusFilter === 'all' || booking.status === statusFilter;
      return matchesSearch && matchesStatus;
    })
    .sort((a, b) => {
      let comparison = 0;
      switch (sortBy) {
        case 'date':
          comparison = a.startTime.getTime() - b.startTime.getTime();
          break;
        case 'customer':
          comparison = a.customerName.localeCompare(b.customerName);
          break;
        case 'status':
          comparison = a.status.localeCompare(b.status);
          break;
      }
      return sortOrder === 'asc' ? comparison : -comparison;
    });

  // Get bookings for selected date
  const getBookingsForDate = (date: Date): Booking[] => {
    return bookings.filter(booking => 
      booking.startTime.toDateString() === date.toDateString()
    );
  };

  // Get available slots for selected date and service
  const getAvailableSlotsForDate = async (date: Date, serviceId: string) => {
    if (onGetAvailableSlots) {
      return await onGetAvailableSlots(date, serviceId);
    }
    return availableSlots;
  };

  // Handle booking creation
  const handleCreateBooking = async () => {
    if (!selectedSlot || !bookingForm.customerName || !bookingForm.customerEmail) {
      return;
    }

    const newBooking: Omit<Booking, 'id' | 'createdAt' | 'updatedAt'> = {
      customerName: bookingForm.customerName,
      customerEmail: bookingForm.customerEmail,
      customerPhone: bookingForm.customerPhone,
      serviceId: bookingForm.serviceId,
      serviceName: services.find(s => s.id === bookingForm.serviceId)?.name || '',
      startTime: new Date(`${selectedDate.toDateString()} ${selectedSlot.startTime}`),
      endTime: new Date(`${selectedDate.toDateString()} ${selectedSlot.endTime}`),
      status: 'pending',
      notes: bookingForm.notes,
      location: bookingForm.location,
      price: services.find(s => s.id === bookingForm.serviceId)?.price,
      paymentStatus: 'pending'
    };

    await onCreateBooking(newBooking);
    setShowBookingForm(false);
    resetBookingForm();
  };

  // Reset booking form
  const resetBookingForm = () => {
    setBookingForm({
      customerName: '',
      customerEmail: '',
      customerPhone: '',
      serviceId: '',
      startTime: '',
      endTime: '',
      notes: '',
      location: ''
    });
    setSelectedSlot(null);
  };

  // Handle booking actions
  const handleBookingAction = async (bookingId: string, action: string) => {
    switch (action) {
      case 'confirm':
        await onConfirmBooking(bookingId);
        break;
      case 'cancel':
        await onCancelBooking(bookingId);
        break;
      case 'complete':
        await onCompleteBooking(bookingId);
        break;
      case 'payment':
        if (onProcessPayment) {
          await onProcessPayment(bookingId);
        }
        break;
    }
  };

  // Send reminder
  const handleSendReminder = async (bookingId: string, type: 'email' | 'sms') => {
    if (onSendReminder) {
      await onSendReminder(bookingId, type);
    }
  };

  // Get booking stats
  const getBookingStats = () => {
    const total = bookings.length;
    const pending = bookings.filter(b => b.status === 'pending').length;
    const confirmed = bookings.filter(b => b.status === 'confirmed').length;
    const completed = bookings.filter(b => b.status === 'completed').length;
    const cancelled = bookings.filter(b => b.status === 'cancelled').length;
    const revenue = bookings
      .filter(b => b.status === 'completed' && b.price)
      .reduce((sum, b) => sum + (b.price || 0), 0);

    return { total, pending, confirmed, completed, cancelled, revenue };
  };

  const stats = getBookingStats();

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

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400';
      case 'confirmed': return 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400';
      case 'completed': return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400';
      case 'cancelled': return 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400';
      case 'no-show': return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400';
    }
  };

  const getPaymentStatusColor = (status: string) => {
    switch (status) {
      case 'paid': return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400';
      case 'pending': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400';
      case 'failed': return 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400';
      case 'refunded': return 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400';
    }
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
            <CalendarIcon className="w-6 h-6 text-blue-600" />
            <h2 className="text-xl font-semibold text-gray-900">Booking System</h2>
          </div>
          
          <div className="flex items-center space-x-2">
            {enableExport && (
              <Button size="sm" variant="outline">
                <Download className="w-4 h-4 mr-2" />
                Export
              </Button>
            )}
            <Button
              size="sm"
              onClick={() => setShowBookingForm(true)}
            >
              <Plus className="w-4 h-4 mr-2" />
              New Booking
            </Button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-primary">{stats.total}</div>
            <div className="text-sm text-muted-foreground">Total</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-yellow-600">{stats.pending}</div>
            <div className="text-sm text-muted-foreground">Pending</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">{stats.confirmed}</div>
            <div className="text-sm text-muted-foreground">Confirmed</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">{stats.completed}</div>
            <div className="text-sm text-muted-foreground">Completed</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-red-600">{stats.cancelled}</div>
            <div className="text-sm text-muted-foreground">Cancelled</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-purple-600">${stats.revenue.toFixed(2)}</div>
            <div className="text-sm text-muted-foreground">Revenue</div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-border">
        <div className="flex space-x-8 px-4">
          {[
            { id: 'bookings', label: 'Bookings', icon: CalendarIcon },
            { id: 'calendar', label: 'Calendar', icon: Clock },
            { id: 'services', label: 'Services', icon: User },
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
        {activeTab === 'bookings' && (
          <div className="p-4">
            {/* Filters */}
            <div className="flex items-center space-x-4 mb-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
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
                className="p-2 border border-border rounded-md bg-background text-card-foreground"
              >
                <option value="all">All Status</option>
                <option value="pending">Pending</option>
                <option value="confirmed">Confirmed</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
                <option value="no-show">No Show</option>
              </select>
              
              <select
                value={`${sortBy}-${sortOrder}`}
                onChange={(e) => {
                  const [field, order] = e.target.value.split('-');
                  setSortBy(field as any);
                  setSortOrder(order as any);
                }}
                className="p-2 border border-border rounded-md bg-background text-card-foreground"
              >
                <option value="date-asc">Date (Oldest)</option>
                <option value="date-desc">Date (Newest)</option>
                <option value="customer-asc">Customer (A-Z)</option>
                <option value="customer-desc">Customer (Z-A)</option>
                <option value="status-asc">Status (A-Z)</option>
                <option value="status-desc">Status (Z-A)</option>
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
                          <h3 className="font-medium text-card-foreground">{booking.customerName}</h3>
                          <p className="text-sm text-muted-foreground">{booking.customerEmail}</p>
                          <p className="text-sm text-muted-foreground">{booking.serviceName}</p>
                        </div>
                        
                        <div className="flex items-center space-x-2">
                          <Badge className={getStatusColor(booking.status)}>
                            {booking.status}
                          </Badge>
                          <Badge className={getPaymentStatusColor(booking.paymentStatus)}>
                            {booking.paymentStatus}
                          </Badge>
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        <div className="text-right">
                          <p className="text-sm font-medium text-card-foreground">
                            {booking.startTime.toLocaleDateString()}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {booking.startTime.toLocaleTimeString('en-US', {
                              hour: 'numeric',
                              minute: '2-digit'
                            })} - {booking.endTime.toLocaleTimeString('en-US', {
                              hour: 'numeric',
                              minute: '2-digit'
                            })}
                          </p>
                          {booking.price && (
                            <p className="text-sm font-medium text-primary">
                              ${booking.price.toFixed(2)}
                            </p>
                          )}
                        </div>
                        
                        <div className="flex items-center space-x-1">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setSelectedBooking(booking);
                              setShowBookingDetails(true);
                            }}
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                          
                          {booking.status === 'pending' && (
                            <Button
                              size="sm"
                              onClick={() => handleBookingAction(booking.id, 'confirm')}
                            >
                              Confirm
                            </Button>
                          )}
                          
                          {booking.status === 'confirmed' && (
                            <Button
                              size="sm"
                              onClick={() => handleBookingAction(booking.id, 'complete')}
                            >
                              Complete
                            </Button>
                          )}
                          
                          {booking.status !== 'cancelled' && booking.status !== 'completed' && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleBookingAction(booking.id, 'cancel')}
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

        {activeTab === 'calendar' && (
          <div className="p-4">
            <div className="text-center py-8 text-muted-foreground">
              <Clock className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>Calendar view coming soon</p>
              <p className="text-sm">Visual calendar with booking slots</p>
            </div>
          </div>
        )}

        {activeTab === 'services' && (
          <div className="p-4">
            <div className="text-center py-8 text-muted-foreground">
              <User className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>Services management coming soon</p>
              <p className="text-sm">Manage available services and pricing</p>
            </div>
          </div>
        )}

        {activeTab === 'analytics' && (
          <div className="p-4">
            <div className="text-center py-8 text-muted-foreground">
              <Info className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>Analytics dashboard coming soon</p>
              <p className="text-sm">Track booking trends and performance</p>
            </div>
          </div>
        )}
      </div>

      {/* Booking Form Modal */}
      {showBookingForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-lg">
            <CardHeader>
              <CardTitle>Create New Booking</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-card-foreground">Date</label>
                  <Input
                    type="date"
                    value={selectedDate.toISOString().split('T')[0]}
                    onChange={(e) => setSelectedDate(new Date(e.target.value))}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-card-foreground">Service</label>
                  <select
                    value={bookingForm.serviceId}
                    onChange={(e) => setBookingForm(prev => ({ ...prev, serviceId: e.target.value }))}
                    className="w-full p-2 border border-border rounded-md bg-background text-card-foreground"
                  >
                    <option value="">Select Service</option>
                    {services.map(service => (
                      <option key={service.id} value={service.id}>
                        {service.name} - ${service.price}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              
              <div>
                <label className="text-sm font-medium text-card-foreground">Available Slots</label>
                <div className="grid grid-cols-2 gap-2 mt-2">
                  {availableSlots.map(slot => (
                    <button
                      key={slot.id}
                      onClick={() => setSelectedSlot(slot)}
                      className={cn(
                        'p-2 text-sm rounded border transition-colors',
                        selectedSlot?.id === slot.id
                          ? 'bg-primary text-primary-foreground border-primary'
                          : 'bg-background text-card-foreground border-border hover:bg-muted'
                      )}
                    >
                      {slot.startTime} - {slot.endTime}
                    </button>
                  ))}
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-card-foreground">Customer Name *</label>
                  <Input
                    value={bookingForm.customerName}
                    onChange={(e) => setBookingForm(prev => ({ ...prev, customerName: e.target.value }))}
                    placeholder="Enter customer name"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-card-foreground">Email *</label>
                  <Input
                    type="email"
                    value={bookingForm.customerEmail}
                    onChange={(e) => setBookingForm(prev => ({ ...prev, customerEmail: e.target.value }))}
                    placeholder="Enter email"
                  />
                </div>
              </div>
              
              <div>
                <label className="text-sm font-medium text-card-foreground">Phone</label>
                <Input
                  type="tel"
                  value={bookingForm.customerPhone}
                  onChange={(e) => setBookingForm(prev => ({ ...prev, customerPhone: e.target.value }))}
                  placeholder="Enter phone number"
                />
              </div>
              
              <div>
                <label className="text-sm font-medium text-card-foreground">Notes</label>
                <textarea
                  value={bookingForm.notes}
                  onChange={(e) => setBookingForm(prev => ({ ...prev, notes: e.target.value }))}
                  className="w-full p-2 border border-border rounded-md bg-background text-card-foreground resize-none"
                  rows={3}
                />
              </div>
              
              <div className="flex justify-end space-x-2">
                <Button variant="outline" onClick={() => setShowBookingForm(false)}>
                  Cancel
                </Button>
                <Button onClick={handleCreateBooking}>
                  <CheckCircle className="w-4 h-4 mr-2" />
                  Create Booking
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Booking Details Modal */}
      {showBookingDetails && selectedBooking && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-lg">
            <CardHeader>
              <CardTitle>Booking Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <h3 className="font-medium text-card-foreground">{selectedBooking.customerName}</h3>
                <p className="text-sm text-muted-foreground">{selectedBooking.customerEmail}</p>
                <p className="text-sm text-muted-foreground">{selectedBooking.customerPhone}</p>
              </div>
              
              <div className="space-y-2">
                <h4 className="font-medium text-card-foreground">Service</h4>
                <p className="text-sm text-muted-foreground">{selectedBooking.serviceName}</p>
                {selectedBooking.price && (
                  <p className="text-sm font-medium text-primary">${selectedBooking.price.toFixed(2)}</p>
                )}
              </div>
              
              <div className="space-y-2">
                <h4 className="font-medium text-card-foreground">Schedule</h4>
                <p className="text-sm text-muted-foreground">
                  {selectedBooking.startTime.toLocaleDateString()} at {selectedBooking.startTime.toLocaleTimeString()}
                </p>
                <p className="text-sm text-muted-foreground">
                  Duration: {Math.round((selectedBooking.endTime.getTime() - selectedBooking.startTime.getTime()) / (1000 * 60))} minutes
                </p>
              </div>
              
              <div className="flex items-center space-x-2">
                <Badge className={getStatusColor(selectedBooking.status)}>
                  {selectedBooking.status}
                </Badge>
                <Badge className={getPaymentStatusColor(selectedBooking.paymentStatus)}>
                  {selectedBooking.paymentStatus}
                </Badge>
              </div>
              
              {selectedBooking.notes && (
                <div className="space-y-2">
                  <h4 className="font-medium text-card-foreground">Notes</h4>
                  <p className="text-sm text-muted-foreground">{selectedBooking.notes}</p>
                </div>
              )}
              
              <div className="flex justify-end space-x-2">
                <Button variant="outline" onClick={() => setShowBookingDetails(false)}>
                  Close
                </Button>
                {enableReminders && (
                  <Button
                    variant="outline"
                    onClick={() => handleSendReminder(selectedBooking.id, 'email')}
                  >
                    Send Reminder
                  </Button>
                )}
                {enablePaymentProcessing && selectedBooking.paymentStatus === 'pending' && (
                  <Button
                    onClick={() => handleBookingAction(selectedBooking.id, 'payment')}
                  >
                    Process Payment
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
