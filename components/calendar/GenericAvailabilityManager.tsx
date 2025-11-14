/**
 * Availability Manager Component
 * 
 * Manage time slots and availability for scheduling
 */

'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { Badge } from '@/components/common/Badge';
import { Input } from '@/components/common/Input';
import { 
  Clock,
  Calendar as CalendarIcon,
  Users,
  Settings,
  Plus,
  Trash2,
  Edit,
  Save,
  X,
  CheckCircle,
  AlertCircle,
  Info,
  Copy,
  Download,
  Upload
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface TimeSlot {
  id: string;
  startTime: string; // HH:MM format
  endTime: string;   // HH:MM format
  isAvailable: boolean;
  maxBookings?: number;
  currentBookings?: number;
  price?: number;
  notes?: string;
}

interface AvailabilityRule {
  id: string;
  name: string;
  days: number[]; // 0 = Sunday, 1 = Monday, etc.
  timeSlots: TimeSlot[];
  isActive: boolean;
  priority: number;
  exceptions?: Array<{
    date: string; // YYYY-MM-DD format
    timeSlots: TimeSlot[];
  }>;
}

interface WorkingHours {
  day: string;
  startTime: string;
  endTime: string;
  isWorking: boolean;
  breaks?: Array<{
    startTime: string;
    endTime: string;
    reason: string;
  }>;
}

interface GenericAvailabilityManagerProps {
  availabilityRules: AvailabilityRule[];
  workingHours: WorkingHours[];
  onUpdateRules: (rules: AvailabilityRule[]) => void;
  onUpdateWorkingHours: (hours: WorkingHours[]) => void;
  onBulkUpdate?: (updates: any) => void;
  onImportAvailability?: (data: any) => void;
  onExportAvailability?: () => void;
  className?: string;
  theme?: 'default' | 'minimal' | 'modern' | 'dark';
  size?: 'sm' | 'md' | 'lg';
  enableBulkOperations?: boolean;
  enableTemplates?: boolean;
  enableTimeZoneSupport?: boolean;
  enableConflictDetection?: boolean;
  enableAnalytics?: boolean;
  enableIntegration?: boolean;
}

export default function GenericAvailabilityManager({
  availabilityRules = [],
  workingHours = [],
  onUpdateRules,
  onUpdateWorkingHours,
  onBulkUpdate,
  onImportAvailability,
  onExportAvailability,
  className = '',
  theme = 'default',
  size = 'md',
  enableBulkOperations = true,
  enableTemplates = true,
  enableTimeZoneSupport = true,
  enableConflictDetection = true,
  enableAnalytics = true,
  enableIntegration = true
}: GenericAvailabilityManagerProps) {
  const [activeTab, setActiveTab] = useState<'rules' | 'hours' | 'templates' | 'analytics'>('rules');
  const [selectedRule, setSelectedRule] = useState<AvailabilityRule | null>(null);
  const [isEditingRule, setIsEditingRule] = useState(false);
  const [newRule, setNewRule] = useState<Partial<AvailabilityRule>>({
    name: '',
    days: [],
    timeSlots: [],
    isActive: true,
    priority: 1
  });
  const [newTimeSlot, setNewTimeSlot] = useState<Partial<TimeSlot>>({
    startTime: '09:00',
    endTime: '10:00',
    isAvailable: true,
    maxBookings: 1
  });
  const [showTimeSlotForm, setShowTimeSlotForm] = useState(false);

  // Initialize working hours if empty
  useEffect(() => {
    if (workingHours.length === 0) {
      const defaultHours: WorkingHours[] = [
        { day: 'Monday', startTime: '09:00', endTime: '17:00', isWorking: true },
        { day: 'Tuesday', startTime: '09:00', endTime: '17:00', isWorking: true },
        { day: 'Wednesday', startTime: '09:00', endTime: '17:00', isWorking: true },
        { day: 'Thursday', startTime: '09:00', endTime: '17:00', isWorking: true },
        { day: 'Friday', startTime: '09:00', endTime: '17:00', isWorking: true },
        { day: 'Saturday', startTime: '10:00', endTime: '15:00', isWorking: false },
        { day: 'Sunday', startTime: '10:00', endTime: '15:00', isWorking: false }
      ];
      onUpdateWorkingHours(defaultHours);
    }
  }, [workingHours.length, onUpdateWorkingHours]);

  // Rule management functions
  const createRule = () => {
    if (newRule.name && newRule.days && newRule.days.length > 0) {
      const rule: AvailabilityRule = {
        id: `rule_${Date.now()}`,
        name: newRule.name,
        days: newRule.days,
        timeSlots: newRule.timeSlots || [],
        isActive: newRule.isActive || true,
        priority: newRule.priority || 1
      };
      
      onUpdateRules([...availabilityRules, rule]);
      setNewRule({
        name: '',
        days: [],
        timeSlots: [],
        isActive: true,
        priority: 1
      });
      setIsEditingRule(false);
    }
  };

  const updateRule = (ruleId: string, updates: Partial<AvailabilityRule>) => {
    const updatedRules = availabilityRules.map(rule =>
      rule.id === ruleId ? { ...rule, ...updates } : rule
    );
    onUpdateRules(updatedRules);
  };

  const deleteRule = (ruleId: string) => {
    onUpdateRules(availabilityRules.filter(rule => rule.id !== ruleId));
  };

  const duplicateRule = (rule: AvailabilityRule) => {
    const duplicatedRule: AvailabilityRule = {
      ...rule,
      id: `rule_${Date.now()}`,
      name: `${rule.name} (Copy)`
    };
    onUpdateRules([...availabilityRules, duplicatedRule]);
  };

  // Time slot management functions
  const addTimeSlot = () => {
    if (newTimeSlot.startTime && newTimeSlot.endTime) {
      const timeSlot: TimeSlot = {
        id: `slot_${Date.now()}`,
        startTime: newTimeSlot.startTime,
        endTime: newTimeSlot.endTime,
        isAvailable: newTimeSlot.isAvailable || true,
        maxBookings: newTimeSlot.maxBookings || 1,
        currentBookings: 0,
        price: newTimeSlot.price,
        notes: newTimeSlot.notes
      };

      if (selectedRule) {
        updateRule(selectedRule.id, {
          timeSlots: [...selectedRule.timeSlots, timeSlot]
        });
      } else {
        setNewRule(prev => ({
          ...prev,
          timeSlots: [...(prev.timeSlots || []), timeSlot]
        }));
      }

      setNewTimeSlot({
        startTime: '09:00',
        endTime: '10:00',
        isAvailable: true,
        maxBookings: 1
      });
      setShowTimeSlotForm(false);
    }
  };

  const removeTimeSlot = (ruleId: string, slotId: string) => {
    const rule = availabilityRules.find(r => r.id === ruleId);
    if (rule) {
      updateRule(ruleId, {
        timeSlots: rule.timeSlots.filter(slot => slot.id !== slotId)
      });
    }
  };

  // Working hours management functions
  const updateWorkingHours = (day: string, updates: Partial<WorkingHours>) => {
    const updatedHours = workingHours.map(hour =>
      hour.day === day ? { ...hour, ...updates } : hour
    );
    onUpdateWorkingHours(updatedHours);
  };

  const addBreak = (day: string) => {
    const updatedHours = workingHours.map(hour => {
      if (hour.day === day) {
        return {
          ...hour,
          breaks: [
            ...(hour.breaks || []),
            {
              startTime: '12:00',
              endTime: '13:00',
              reason: 'Lunch break'
            }
          ]
        };
      }
      return hour;
    });
    onUpdateWorkingHours(updatedHours);
  };

  const removeBreak = (day: string, breakIndex: number) => {
    const updatedHours = workingHours.map(hour => {
      if (hour.day === day) {
        return {
          ...hour,
          breaks: hour.breaks?.filter((_, index) => index !== breakIndex) || []
        };
      }
      return hour;
    });
    onUpdateWorkingHours(updatedHours);
  };

  // Utility functions
  const formatTime = (time: string) => {
    const [hours, minutes] = time.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    return `${displayHour}:${minutes} ${ampm}`;
  };

  const getDayName = (dayNumber: number) => {
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    return days[dayNumber];
  };

  const getAvailabilityStats = () => {
    const totalSlots = availabilityRules.reduce((sum, rule) => sum + rule.timeSlots.length, 0);
    const availableSlots = availabilityRules.reduce((sum, rule) => 
      sum + rule.timeSlots.filter(slot => slot.isAvailable).length, 0
    );
    const bookedSlots = availabilityRules.reduce((sum, rule) => 
      sum + rule.timeSlots.reduce((slotSum, slot) => slotSum + (slot.currentBookings || 0), 0), 0
    );

    return {
      totalSlots,
      availableSlots,
      bookedSlots,
      utilizationRate: totalSlots > 0 ? (bookedSlots / totalSlots) * 100 : 0
    };
  };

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

  const stats = getAvailabilityStats();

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
            <Clock className="w-6 h-6 text-blue-600" />
            <h2 className="text-xl font-semibold text-gray-900">Availability Manager</h2>
          </div>
          
          <div className="flex items-center space-x-2">
            {enableBulkOperations && (
              <Button size="sm" variant="outline">
                <Copy className="w-4 h-4 mr-2" />
                Bulk Update
              </Button>
            )}
            {onImportAvailability && (
              <Button size="sm" variant="outline">
                <Upload className="w-4 h-4 mr-2" />
                Import
              </Button>
            )}
            {onExportAvailability && (
              <Button size="sm" variant="outline">
                <Download className="w-4 h-4 mr-2" />
                Export
              </Button>
            )}
            <Button
              size="sm"
              onClick={() => setIsEditingRule(true)}
            >
              <Plus className="w-4 h-4 mr-2" />
              New Rule
            </Button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-primary">{stats.totalSlots}</div>
            <div className="text-sm text-muted-foreground">Total Slots</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">{stats.availableSlots}</div>
            <div className="text-sm text-muted-foreground">Available</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">{stats.bookedSlots}</div>
            <div className="text-sm text-muted-foreground">Booked</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-orange-600">{stats.utilizationRate.toFixed(1)}%</div>
            <div className="text-sm text-muted-foreground">Utilization</div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-border">
        <div className="flex space-x-8 px-4">
          {[
            { id: 'rules', label: 'Availability Rules', icon: Settings },
            { id: 'hours', label: 'Working Hours', icon: CalendarIcon },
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
        {activeTab === 'rules' && (
          <div className="p-4">
            {/* Rules List */}
            <div className="space-y-4">
              {availabilityRules.map(rule => (
                <Card key={rule.id} className="hover:shadow-md transition-shadow">
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <CardTitle className="text-lg">{rule.name}</CardTitle>
                        <Badge variant={rule.isActive ? 'default' : 'secondary'}>
                          {rule.isActive ? 'Active' : 'Inactive'}
                        </Badge>
                        <Badge variant="outline">Priority {rule.priority}</Badge>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => duplicateRule(rule)}
                        >
                          <Copy className="w-4 h-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setSelectedRule(rule);
                            setIsEditingRule(true);
                          }}
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => deleteRule(rule.id)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  
                  <CardContent>
                    <div className="space-y-3">
                      {/* Days */}
                      <div>
                        <h4 className="text-sm font-medium text-card-foreground mb-2">Days</h4>
                        <div className="flex flex-wrap gap-2">
                          {rule.days.map(day => (
                            <Badge key={day} variant="outline">
                              {getDayName(day)}
                            </Badge>
                          ))}
                        </div>
                      </div>
                      
                      {/* Time Slots */}
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="text-sm font-medium text-card-foreground">Time Slots</h4>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setSelectedRule(rule);
                              setShowTimeSlotForm(true);
                            }}
                          >
                            <Plus className="w-4 h-4 mr-2" />
                            Add Slot
                          </Button>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
                          {rule.timeSlots.map(slot => (
                            <div key={slot.id} className="flex items-center justify-between p-2 border border-border rounded">
                              <div className="flex items-center space-x-2">
                                <div className={cn(
                                  'w-2 h-2 rounded-full',
                                  slot.isAvailable ? 'bg-green-500' : 'bg-red-500'
                                )} />
                                <span className="text-sm">
                                  {formatTime(slot.startTime)} - {formatTime(slot.endTime)}
                                </span>
                              </div>
                              <div className="flex items-center space-x-1">
                                <span className="text-xs text-muted-foreground">
                                  {slot.currentBookings || 0}/{slot.maxBookings || 1}
                                </span>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => removeTimeSlot(rule.id, slot.id)}
                                >
                                  <X className="w-3 h-3" />
                                </Button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'hours' && (
          <div className="p-4">
            <div className="space-y-4">
              {workingHours.map(hour => (
                <Card key={hour.day}>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <h3 className="font-medium text-card-foreground">{hour.day}</h3>
                        <div className="flex items-center space-x-2">
                          <input
                            type="checkbox"
                            checked={hour.isWorking}
                            onChange={(e) => updateWorkingHours(hour.day, { isWorking: e.target.checked })}
                            className="rounded border-border"
                          />
                          <span className="text-sm text-muted-foreground">Working day</span>
                        </div>
                      </div>
                      
                      {hour.isWorking && (
                        <div className="flex items-center space-x-2">
                          <Input
                            type="time"
                            value={hour.startTime}
                            onChange={(e) => updateWorkingHours(hour.day, { startTime: e.target.value })}
                            className="w-32"
                          />
                          <span className="text-muted-foreground">to</span>
                          <Input
                            type="time"
                            value={hour.endTime}
                            onChange={(e) => updateWorkingHours(hour.day, { endTime: e.target.value })}
                            className="w-32"
                          />
                        </div>
                      )}
                    </div>
                    
                    {/* Breaks */}
                    {hour.isWorking && (
                      <div className="mt-4">
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="text-sm font-medium text-card-foreground">Breaks</h4>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => addBreak(hour.day)}
                          >
                            <Plus className="w-4 h-4 mr-2" />
                            Add Break
                          </Button>
                        </div>
                        
                        <div className="space-y-2">
                          {hour.breaks?.map((breakItem, index) => (
                            <div key={index} className="flex items-center space-x-2 p-2 border border-border rounded">
                              <Input
                                type="time"
                                value={breakItem.startTime}
                                onChange={(e) => {
                                  const updatedBreaks = [...(hour.breaks || [])];
                                  updatedBreaks[index].startTime = e.target.value;
                                  updateWorkingHours(hour.day, { breaks: updatedBreaks });
                                }}
                                className="w-24"
                              />
                              <span className="text-muted-foreground">to</span>
                              <Input
                                type="time"
                                value={breakItem.endTime}
                                onChange={(e) => {
                                  const updatedBreaks = [...(hour.breaks || [])];
                                  updatedBreaks[index].endTime = e.target.value;
                                  updateWorkingHours(hour.day, { breaks: updatedBreaks });
                                }}
                                className="w-24"
                              />
                              <Input
                                value={breakItem.reason}
                                onChange={(e) => {
                                  const updatedBreaks = [...(hour.breaks || [])];
                                  updatedBreaks[index].reason = e.target.value;
                                  updateWorkingHours(hour.day, { breaks: updatedBreaks });
                                }}
                                placeholder="Break reason"
                                className="flex-1"
                              />
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => removeBreak(hour.day, index)}
                              >
                                <X className="w-4 h-4" />
                              </Button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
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
              <p className="text-sm">Save and reuse availability patterns</p>
            </div>
          </div>
        )}

        {activeTab === 'analytics' && (
          <div className="p-4">
            <div className="text-center py-8 text-muted-foreground">
              <Info className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>Analytics feature coming soon</p>
              <p className="text-sm">Track availability patterns and utilization</p>
            </div>
          </div>
        )}
      </div>

      {/* Time Slot Form Modal */}
      {showTimeSlotForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-md">
            <CardHeader>
              <CardTitle>Add Time Slot</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-card-foreground">Start Time</label>
                  <Input
                    type="time"
                    value={newTimeSlot.startTime}
                    onChange={(e) => setNewTimeSlot(prev => ({ ...prev, startTime: e.target.value }))}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-card-foreground">End Time</label>
                  <Input
                    type="time"
                    value={newTimeSlot.endTime}
                    onChange={(e) => setNewTimeSlot(prev => ({ ...prev, endTime: e.target.value }))}
                  />
                </div>
              </div>
              
              <div>
                <label className="text-sm font-medium text-card-foreground">Max Bookings</label>
                <Input
                  type="number"
                  min="1"
                  value={newTimeSlot.maxBookings}
                  onChange={(e) => setNewTimeSlot(prev => ({ ...prev, maxBookings: parseInt(e.target.value) || 1 }))}
                />
              </div>
              
              <div>
                <label className="text-sm font-medium text-card-foreground">Price (optional)</label>
                <Input
                  type="number"
                  step="0.01"
                  value={newTimeSlot.price}
                  onChange={(e) => setNewTimeSlot(prev => ({ ...prev, price: parseFloat(e.target.value) || undefined }))}
                />
              </div>
              
              <div>
                <label className="text-sm font-medium text-card-foreground">Notes</label>
                <textarea
                  value={newTimeSlot.notes}
                  onChange={(e) => setNewTimeSlot(prev => ({ ...prev, notes: e.target.value }))}
                  className="w-full p-2 border border-border rounded-md bg-background text-card-foreground resize-none"
                  rows={2}
                />
              </div>
              
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={newTimeSlot.isAvailable}
                  onChange={(e) => setNewTimeSlot(prev => ({ ...prev, isAvailable: e.target.checked }))}
                  className="rounded border-border"
                />
                <label className="text-sm text-card-foreground">Available for booking</label>
              </div>
              
              <div className="flex justify-end space-x-2">
                <Button variant="outline" onClick={() => setShowTimeSlotForm(false)}>
                  Cancel
                </Button>
                <Button onClick={addTimeSlot}>
                  <Save className="w-4 h-4 mr-2" />
                  Add Slot
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* New Rule Form Modal */}
      {isEditingRule && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-lg">
            <CardHeader>
              <CardTitle>{selectedRule ? 'Edit Rule' : 'Create New Rule'}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium text-card-foreground">Rule Name</label>
                <Input
                  value={newRule.name}
                  onChange={(e) => setNewRule(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="Enter rule name"
                />
              </div>
              
              <div>
                <label className="text-sm font-medium text-card-foreground">Days</label>
                <div className="grid grid-cols-7 gap-2 mt-2">
                  {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day, index) => (
                    <button
                      key={day}
                      onClick={() => {
                        const days = newRule.days || [];
                        const updatedDays = days.includes(index)
                          ? days.filter(d => d !== index)
                          : [...days, index];
                        setNewRule(prev => ({ ...prev, days: updatedDays }));
                      }}
                      className={cn(
                        'p-2 text-sm rounded border transition-colors',
                        (newRule.days || []).includes(index)
                          ? 'bg-primary text-primary-foreground border-primary'
                          : 'bg-background text-card-foreground border-border hover:bg-muted'
                      )}
                    >
                      {day}
                    </button>
                  ))}
                </div>
              </div>
              
              <div>
                <label className="text-sm font-medium text-card-foreground">Priority</label>
                <Input
                  type="number"
                  min="1"
                  value={newRule.priority}
                  onChange={(e) => setNewRule(prev => ({ ...prev, priority: parseInt(e.target.value) || 1 }))}
                />
              </div>
              
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={newRule.isActive}
                  onChange={(e) => setNewRule(prev => ({ ...prev, isActive: e.target.checked }))}
                  className="rounded border-border"
                />
                <label className="text-sm text-card-foreground">Active</label>
              </div>
              
              <div className="flex justify-end space-x-2">
                <Button variant="outline" onClick={() => {
                  setIsEditingRule(false);
                  setSelectedRule(null);
                  setNewRule({
                    name: '',
                    days: [],
                    timeSlots: [],
                    isActive: true,
                    priority: 1
                  });
                }}>
                  Cancel
                </Button>
                <Button onClick={createRule}>
                  <Save className="w-4 h-4 mr-2" />
                  {selectedRule ? 'Update Rule' : 'Create Rule'}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
