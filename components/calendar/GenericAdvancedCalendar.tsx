/**
 * Advanced Calendar Features Component
 * 
 * Time zones, multi-calendar sync, and advanced calendar management
 */

'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { Badge } from '@/components/common/Badge';
import { Input } from '@/components/common/Input';
import { 
  Globe,
  Clock,
  RefreshCw as Sync,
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
  Calendar as CalendarIcon,
  Users,
  Shield,
  Zap,
  RefreshCw,
  Wifi,
  WifiOff,
  Smartphone,
  Monitor,
  Tablet,
  Cloud,
  Database,
  Lock,
  Unlock,
  Eye,
  EyeOff,
  Bell,
  Mail,
  MessageSquare,
  Video,
  Phone,
  MapPin,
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
  Square as Stop,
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
  BarChart3
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface TimeZone {
  id: string;
  name: string;
  offset: string;
  abbreviation: string;
  isActive: boolean;
}

interface CalendarSync {
  id: string;
  name: string;
  type: 'google' | 'outlook' | 'apple' | 'exchange' | 'caldav' | 'webcal';
  url?: string;
  credentials?: {
    clientId?: string;
    clientSecret?: string;
    accessToken?: string;
    refreshToken?: string;
  };
  isActive: boolean;
  lastSync?: Date;
  syncStatus: 'synced' | 'syncing' | 'error' | 'disabled';
  syncFrequency: 'realtime' | '5min' | '15min' | '1hour' | 'daily';
  conflictResolution: 'manual' | 'server_wins' | 'client_wins' | 'newest_wins';
}

interface CalendarSettings {
  id: string;
  name: string;
  color: string;
  isVisible: boolean;
  isDefault: boolean;
  permissions: {
    canView: string[];
    canEdit: string[];
    canDelete: string[];
  };
  notifications: {
    email: boolean;
    push: boolean;
    sms: boolean;
  };
  workingHours: {
    start: string;
    end: string;
    days: number[];
  };
  timezone: string;
  dateFormat: 'MM/DD/YYYY' | 'DD/MM/YYYY' | 'YYYY-MM-DD';
  timeFormat: '12h' | '24h';
  weekStart: 'sunday' | 'monday';
  showWeekends: boolean;
  showHolidays: boolean;
}

interface GenericAdvancedCalendarProps {
  timeZones: TimeZone[];
  calendarSyncs: CalendarSync[];
  calendarSettings: CalendarSettings[];
  onUpdateTimeZones: (timeZones: TimeZone[]) => void;
  onUpdateSyncs: (syncs: CalendarSync[]) => void;
  onUpdateSettings: (settings: CalendarSettings[]) => void;
  onSyncCalendar?: (syncId: string) => Promise<void>;
  onTestConnection?: (syncId: string) => Promise<boolean>;
  onImportCalendar?: (file: File) => Promise<void>;
  onExportCalendar?: (format: 'ics' | 'csv' | 'json') => Promise<void>;
  className?: string;
  theme?: 'default' | 'minimal' | 'modern' | 'dark';
  size?: 'sm' | 'md' | 'lg';
  enableMultiCalendar?: boolean;
  enableTimeZoneSupport?: boolean;
  enableSyncManagement?: boolean;
  enableAdvancedSettings?: boolean;
  enableAnalytics?: boolean;
  enableMobileSupport?: boolean;
}

export default function GenericAdvancedCalendar({
  timeZones = [],
  calendarSyncs = [],
  calendarSettings = [],
  onUpdateTimeZones,
  onUpdateSyncs,
  onUpdateSettings,
  onSyncCalendar,
  onTestConnection,
  onImportCalendar,
  onExportCalendar,
  className = '',
  theme = 'default',
  size = 'md',
  enableMultiCalendar = true,
  enableTimeZoneSupport = true,
  enableSyncManagement = true,
  enableAdvancedSettings = true,
  enableAnalytics = true,
  enableMobileSupport = true
}: GenericAdvancedCalendarProps) {
  const [activeTab, setActiveTab] = useState<'timezones' | 'sync' | 'settings' | 'analytics' | 'mobile'>('timezones');
  const [selectedSync, setSelectedSync] = useState<CalendarSync | null>(null);
  const [showSyncForm, setShowSyncForm] = useState(false);
  const [showSettingsForm, setShowSettingsForm] = useState(false);
  const [isEditingSync, setIsEditingSync] = useState(false);
  const [isEditingSettings, setIsEditingSettings] = useState(false);
  const [selectedSettings, setSelectedSettings] = useState<CalendarSettings | null>(null);
  const [syncForm, setSyncForm] = useState<Partial<CalendarSync>>({
    name: '',
    type: 'google',
    isActive: true,
    syncFrequency: '15min',
    conflictResolution: 'newest_wins'
  });
  const [settingsForm, setSettingsForm] = useState<Partial<CalendarSettings>>({
    name: '',
    color: '#3B82F6',
    isVisible: true,
    isDefault: false,
    timezone: 'UTC',
    dateFormat: 'MM/DD/YYYY',
    timeFormat: '12h',
    weekStart: 'sunday',
    showWeekends: true,
    showHolidays: true
  });

  // Initialize default time zones if empty
  useEffect(() => {
    if (timeZones.length === 0) {
      const defaultTimeZones: TimeZone[] = [
        { id: 'utc', name: 'UTC', offset: '+00:00', abbreviation: 'UTC', isActive: true },
        { id: 'est', name: 'Eastern Time', offset: '-05:00', abbreviation: 'EST', isActive: false },
        { id: 'pst', name: 'Pacific Time', offset: '-08:00', abbreviation: 'PST', isActive: false },
        { id: 'cet', name: 'Central European Time', offset: '+01:00', abbreviation: 'CET', isActive: false },
        { id: 'jst', name: 'Japan Standard Time', offset: '+09:00', abbreviation: 'JST', isActive: false }
      ];
      onUpdateTimeZones(defaultTimeZones);
    }
  }, [timeZones.length, onUpdateTimeZones]);

  // Initialize default calendar settings if empty
  useEffect(() => {
    if (calendarSettings.length === 0) {
      const defaultSettings: CalendarSettings[] = [
        {
          id: 'default',
          name: 'Personal Calendar',
          color: '#3B82F6',
          isVisible: true,
          isDefault: true,
          permissions: {
            canView: ['owner'],
            canEdit: ['owner'],
            canDelete: ['owner']
          },
          notifications: {
            email: true,
            push: true,
            sms: false
          },
          workingHours: {
            start: '09:00',
            end: '17:00',
            days: [1, 2, 3, 4, 5] // Monday to Friday
          },
          timezone: 'UTC',
          dateFormat: 'MM/DD/YYYY',
          timeFormat: '12h',
          weekStart: 'sunday',
          showWeekends: true,
          showHolidays: true
        }
      ];
      onUpdateSettings(defaultSettings);
    }
  }, [calendarSettings.length, onUpdateSettings]);

  // Sync management functions
  const createSync = () => {
    if (syncForm.name && syncForm.type) {
      const sync: CalendarSync = {
        id: `sync_${Date.now()}`,
        name: syncForm.name,
        type: syncForm.type,
        url: syncForm.url,
        credentials: syncForm.credentials,
        isActive: syncForm.isActive || true,
        syncStatus: 'disabled',
        syncFrequency: syncForm.syncFrequency || '15min',
        conflictResolution: syncForm.conflictResolution || 'newest_wins'
      };
      
      onUpdateSyncs([...calendarSyncs, sync]);
      setShowSyncForm(false);
      resetSyncForm();
    }
  };

  const updateSync = () => {
    if (selectedSync && syncForm.name) {
      onUpdateSyncs(calendarSyncs.map(s => 
        s.id === selectedSync.id ? { ...s, ...syncForm } : s
      ));
      setShowSyncForm(false);
      setIsEditingSync(false);
      setSelectedSync(null);
      resetSyncForm();
    }
  };

  const deleteSync = (syncId: string) => {
    onUpdateSyncs(calendarSyncs.filter(s => s.id !== syncId));
  };

  const testConnection = async (syncId: string) => {
    if (onTestConnection) {
      const isConnected = await onTestConnection(syncId);
      if (isConnected) {
        // Update sync status
        onUpdateSyncs(calendarSyncs.map(s => 
          s.id === syncId ? { ...s, syncStatus: 'synced' } : s
        ));
      }
    }
  };

  const syncCalendar = async (syncId: string) => {
    if (onSyncCalendar) {
      onUpdateSyncs(calendarSyncs.map(s => 
        s.id === syncId ? { ...s, syncStatus: 'syncing' } : s
      ));
      
      try {
        await onSyncCalendar(syncId);
        onUpdateSyncs(calendarSyncs.map(s => 
          s.id === syncId ? { ...s, syncStatus: 'synced', lastSync: new Date() } : s
        ));
      } catch (error) {
        onUpdateSyncs(calendarSyncs.map(s => 
          s.id === syncId ? { ...s, syncStatus: 'error' } : s
        ));
      }
    }
  };

  // Settings management functions
  const createSettings = () => {
    if (settingsForm.name) {
      const settings: CalendarSettings = {
        id: `settings_${Date.now()}`,
        name: settingsForm.name,
        color: settingsForm.color || '#3B82F6',
        isVisible: settingsForm.isVisible || true,
        isDefault: settingsForm.isDefault || false,
        permissions: {
          canView: ['owner'],
          canEdit: ['owner'],
          canDelete: ['owner']
        },
        notifications: {
          email: true,
          push: true,
          sms: false
        },
        workingHours: {
          start: '09:00',
          end: '17:00',
          days: [1, 2, 3, 4, 5]
        },
        timezone: settingsForm.timezone || 'UTC',
        dateFormat: settingsForm.dateFormat || 'MM/DD/YYYY',
        timeFormat: settingsForm.timeFormat || '12h',
        weekStart: settingsForm.weekStart || 'sunday',
        showWeekends: settingsForm.showWeekends || true,
        showHolidays: settingsForm.showHolidays || true
      };
      
      onUpdateSettings([...calendarSettings, settings]);
      setShowSettingsForm(false);
      resetSettingsForm();
    }
  };

  const updateSettings = () => {
    if (selectedSettings && settingsForm.name) {
      onUpdateSettings(calendarSettings.map(s => 
        s.id === selectedSettings.id ? { ...s, ...settingsForm } : s
      ));
      setShowSettingsForm(false);
      setIsEditingSettings(false);
      setSelectedSettings(null);
      resetSettingsForm();
    }
  };

  const deleteSettings = (settingsId: string) => {
    onUpdateSettings(calendarSettings.filter(s => s.id !== settingsId));
  };

  // Reset forms
  const resetSyncForm = () => {
    setSyncForm({
      name: '',
      type: 'google',
      isActive: true,
      syncFrequency: '15min',
      conflictResolution: 'newest_wins'
    });
  };

  const resetSettingsForm = () => {
    setSettingsForm({
      name: '',
      color: '#3B82F6',
      isVisible: true,
      isDefault: false,
      timezone: 'UTC',
      dateFormat: 'MM/DD/YYYY',
      timeFormat: '12h',
      weekStart: 'sunday',
      showWeekends: true,
      showHolidays: true
    });
  };

  // Utility functions
  const getSyncStatusColor = (status: string) => {
    switch (status) {
      case 'synced': return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400';
      case 'syncing': return 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400';
      case 'error': return 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400';
      case 'disabled': return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400';
    }
  };

  const getSyncIcon = (type: string) => {
    switch (type) {
      case 'google': return '🔵';
      case 'outlook': return '🟠';
      case 'apple': return '🍎';
      case 'exchange': return '📧';
      case 'caldav': return '📅';
      case 'webcal': return '🌐';
      default: return '📅';
    }
  };

  const getAnalyticsStats = () => {
    const totalSyncs = calendarSyncs.length;
    const activeSyncs = calendarSyncs.filter(s => s.isActive).length;
    const syncedCount = calendarSyncs.filter(s => s.syncStatus === 'synced').length;
    const errorCount = calendarSyncs.filter(s => s.syncStatus === 'error').length;
    const totalCalendars = calendarSettings.length;
    const visibleCalendars = calendarSettings.filter(s => s.isVisible).length;

    return {
      totalSyncs,
      activeSyncs,
      syncedCount,
      errorCount,
      totalCalendars,
      visibleCalendars,
      syncSuccessRate: totalSyncs > 0 ? (syncedCount / totalSyncs) * 100 : 0
    };
  };

  const stats = getAnalyticsStats();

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
            <Globe className="w-6 h-6 text-blue-600" />
            <h2 className="text-xl font-semibold text-gray-900">Advanced Calendar Features</h2>
          </div>
          
          <div className="flex items-center space-x-2">
            {onImportCalendar && (
              <Button size="sm" variant="outline">
                <Upload className="w-4 h-4 mr-2" />
                Import
              </Button>
            )}
            {onExportCalendar && (
              <Button size="sm" variant="outline">
                <Download className="w-4 h-4 mr-2" />
                Export
              </Button>
            )}
            <Button
              size="sm"
              onClick={() => setShowSyncForm(true)}
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Sync
            </Button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">{stats.totalSyncs}</div>
            <div className="text-sm text-gray-500">Total Syncs</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">{stats.activeSyncs}</div>
            <div className="text-sm text-gray-500">Active</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">{stats.syncedCount}</div>
            <div className="text-sm text-gray-500">Synced</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-red-600">{stats.errorCount}</div>
            <div className="text-sm text-gray-500">Errors</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-purple-600">{stats.totalCalendars}</div>
            <div className="text-sm text-gray-500">Calendars</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-orange-600">{stats.syncSuccessRate.toFixed(1)}%</div>
            <div className="text-sm text-gray-500">Success Rate</div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <div className="flex space-x-8 px-4">
          {[
            { id: 'timezones', label: 'Time Zones', icon: Clock },
            { id: 'sync', label: 'Calendar Sync', icon: Sync },
            { id: 'settings', label: 'Calendar Settings', icon: Settings },
            { id: 'analytics', label: 'Analytics', icon: BarChart3 },
            { id: 'mobile', label: 'Mobile Support', icon: Smartphone }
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
        {activeTab === 'timezones' && (
          <div className="p-4">
            <div className="space-y-4">
              {timeZones.map(timezone => (
                <Card key={timezone.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className={cn(
                          'w-3 h-3 rounded-full',
                          timezone.isActive ? 'bg-green-500' : 'bg-gray-300'
                        )} />
                        <div>
                          <h3 className="font-medium text-gray-900">{timezone.name}</h3>
                          <p className="text-sm text-gray-500">{timezone.abbreviation} ({timezone.offset})</p>
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        <Badge variant={timezone.isActive ? 'default' : 'secondary'}>
                          {timezone.isActive ? 'Active' : 'Inactive'}
                        </Badge>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            onUpdateTimeZones(timeZones.map(tz => 
                              tz.id === timezone.id ? { ...tz, isActive: !tz.isActive } : tz
                            ));
                          }}
                        >
                          {timezone.isActive ? 'Disable' : 'Enable'}
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'sync' && (
          <div className="p-4">
            <div className="space-y-4">
              {calendarSyncs.map(sync => (
                <Card key={sync.id} className="hover:shadow-md transition-shadow">
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <span className="text-2xl">{getSyncIcon(sync.type)}</span>
                        <div>
                          <CardTitle className="text-lg">{sync.name}</CardTitle>
                          <p className="text-sm text-gray-500 capitalize">{sync.type} Calendar</p>
                        </div>
                        <Badge className={getSyncStatusColor(sync.syncStatus)}>
                          {sync.syncStatus}
                        </Badge>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => testConnection(sync.id)}
                        >
                          <RefreshCw className="w-4 h-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => syncCalendar(sync.id)}
                          disabled={sync.syncStatus === 'syncing'}
                        >
                          <Sync className="w-4 h-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setSelectedSync(sync);
                            setIsEditingSync(true);
                            setSyncForm(sync);
                            setShowSyncForm(true);
                          }}
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => deleteSync(sync.id)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  
                  <CardContent>
                    <div className="space-y-3">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <h4 className="text-sm font-medium text-gray-700 mb-1">Sync Frequency</h4>
                          <p className="text-sm text-gray-500">{sync.syncFrequency}</p>
                        </div>
                        <div>
                          <h4 className="text-sm font-medium text-gray-700 mb-1">Conflict Resolution</h4>
                          <p className="text-sm text-gray-500 capitalize">{sync.conflictResolution.replace('_', ' ')}</p>
                        </div>
                      </div>
                      
                      {sync.lastSync && (
                        <div>
                          <h4 className="text-sm font-medium text-gray-700 mb-1">Last Sync</h4>
                          <p className="text-sm text-gray-500">
                            {sync.lastSync.toLocaleString()}
                          </p>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="p-4">
            <div className="space-y-4">
              {calendarSettings.map(settings => (
                <Card key={settings.id} className="hover:shadow-md transition-shadow">
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div 
                          className="w-4 h-4 rounded-full"
                          style={{ backgroundColor: settings.color }}
                        />
                        <div>
                          <CardTitle className="text-lg">{settings.name}</CardTitle>
                          <p className="text-sm text-gray-500">{settings.timezone}</p>
                        </div>
                        {settings.isDefault && (
                          <Badge variant="default">Default</Badge>
                        )}
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setSelectedSettings(settings);
                            setIsEditingSettings(true);
                            setSettingsForm(settings);
                            setShowSettingsForm(true);
                          }}
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => deleteSettings(settings.id)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  
                  <CardContent>
                    <div className="space-y-3">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <h4 className="text-sm font-medium text-gray-700 mb-1">Date Format</h4>
                          <p className="text-sm text-gray-500">{settings.dateFormat}</p>
                        </div>
                        <div>
                          <h4 className="text-sm font-medium text-gray-700 mb-1">Time Format</h4>
                          <p className="text-sm text-gray-500">{settings.timeFormat}</p>
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <h4 className="text-sm font-medium text-gray-700 mb-1">Week Start</h4>
                          <p className="text-sm text-gray-500 capitalize">{settings.weekStart}</p>
                        </div>
                        <div>
                          <h4 className="text-sm font-medium text-gray-700 mb-1">Working Hours</h4>
                          <p className="text-sm text-gray-500">
                            {settings.workingHours.start} - {settings.workingHours.end}
                          </p>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'analytics' && (
          <div className="p-4">
            <div className="text-center py-8 text-gray-500">
              <BarChart3 className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>Analytics dashboard coming soon</p>
              <p className="text-sm">Track calendar usage and performance metrics</p>
            </div>
          </div>
        )}

        {activeTab === 'mobile' && (
          <div className="p-4">
            <div className="text-center py-8 text-gray-500">
              <Smartphone className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>Mobile features coming soon</p>
              <p className="text-sm">Offline support, push notifications, and mobile optimization</p>
            </div>
          </div>
        )}
      </div>

      {/* Sync Form Modal */}
      {showSyncForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-lg">
            <CardHeader>
              <CardTitle>{isEditingSync ? 'Edit Sync' : 'Add Calendar Sync'}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-700">Sync Name</label>
                <Input
                  value={syncForm.name}
                  onChange={(e) => setSyncForm(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="Enter sync name"
                />
              </div>
              
              <div>
                <label className="text-sm font-medium text-gray-700">Calendar Type</label>
                <select
                  value={syncForm.type}
                  onChange={(e) => setSyncForm(prev => ({ ...prev, type: e.target.value as any }))}
                  className="w-full p-2 border border-gray-200 rounded-md bg-white text-gray-900"
                >
                  <option value="google">Google Calendar</option>
                  <option value="outlook">Outlook Calendar</option>
                  <option value="apple">Apple Calendar</option>
                  <option value="exchange">Exchange Server</option>
                  <option value="caldav">CalDAV</option>
                  <option value="webcal">WebCal</option>
                </select>
              </div>
              
              <div>
                <label className="text-sm font-medium text-gray-700">Sync Frequency</label>
                <select
                  value={syncForm.syncFrequency}
                  onChange={(e) => setSyncForm(prev => ({ ...prev, syncFrequency: e.target.value as any }))}
                  className="w-full p-2 border border-gray-200 rounded-md bg-white text-gray-900"
                >
                  <option value="realtime">Real-time</option>
                  <option value="5min">Every 5 minutes</option>
                  <option value="15min">Every 15 minutes</option>
                  <option value="1hour">Every hour</option>
                  <option value="daily">Daily</option>
                </select>
              </div>
              
              <div>
                <label className="text-sm font-medium text-gray-700">Conflict Resolution</label>
                <select
                  value={syncForm.conflictResolution}
                  onChange={(e) => setSyncForm(prev => ({ ...prev, conflictResolution: e.target.value as any }))}
                  className="w-full p-2 border border-gray-200 rounded-md bg-white text-gray-900"
                >
                  <option value="manual">Manual resolution</option>
                  <option value="server_wins">Server wins</option>
                  <option value="client_wins">Client wins</option>
                  <option value="newest_wins">Newest wins</option>
                </select>
              </div>
              
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={syncForm.isActive}
                  onChange={(e) => setSyncForm(prev => ({ ...prev, isActive: e.target.checked }))}
                  className="rounded border-gray-200"
                />
                <label className="text-sm text-gray-700">Active</label>
              </div>
              
              <div className="flex justify-end space-x-2">
                <Button variant="outline" onClick={() => {
                  setShowSyncForm(false);
                  setIsEditingSync(false);
                  setSelectedSync(null);
                  resetSyncForm();
                }}>
                  Cancel
                </Button>
                <Button onClick={isEditingSync ? updateSync : createSync}>
                  <Save className="w-4 h-4 mr-2" />
                  {isEditingSync ? 'Update Sync' : 'Create Sync'}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Settings Form Modal */}
      {showSettingsForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-lg">
            <CardHeader>
              <CardTitle>{isEditingSettings ? 'Edit Settings' : 'Add Calendar Settings'}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-700">Calendar Name</label>
                <Input
                  value={settingsForm.name}
                  onChange={(e) => setSettingsForm(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="Enter calendar name"
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-700">Date Format</label>
                  <select
                    value={settingsForm.dateFormat}
                    onChange={(e) => setSettingsForm(prev => ({ ...prev, dateFormat: e.target.value as any }))}
                    className="w-full p-2 border border-gray-200 rounded-md bg-white text-gray-900"
                  >
                    <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                    <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                    <option value="YYYY-MM-DD">YYYY-MM-DD</option>
                  </select>
                </div>
                
                <div>
                  <label className="text-sm font-medium text-gray-700">Time Format</label>
                  <select
                    value={settingsForm.timeFormat}
                    onChange={(e) => setSettingsForm(prev => ({ ...prev, timeFormat: e.target.value as any }))}
                    className="w-full p-2 border border-gray-200 rounded-md bg-white text-gray-900"
                  >
                    <option value="12h">12-hour</option>
                    <option value="24h">24-hour</option>
                  </select>
                </div>
              </div>
              
              <div>
                <label className="text-sm font-medium text-gray-700">Timezone</label>
                <select
                  value={settingsForm.timezone}
                  onChange={(e) => setSettingsForm(prev => ({ ...prev, timezone: e.target.value }))}
                  className="w-full p-2 border border-gray-200 rounded-md bg-white text-gray-900"
                >
                  {timeZones.map(tz => (
                    <option key={tz.id} value={tz.name}>{tz.name} ({tz.abbreviation})</option>
                  ))}
                </select>
              </div>
              
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={settingsForm.isVisible}
                  onChange={(e) => setSettingsForm(prev => ({ ...prev, isVisible: e.target.checked }))}
                  className="rounded border-gray-200"
                />
                <label className="text-sm text-gray-700">Visible</label>
              </div>
              
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={settingsForm.isDefault}
                  onChange={(e) => setSettingsForm(prev => ({ ...prev, isDefault: e.target.checked }))}
                  className="rounded border-gray-200"
                />
                <label className="text-sm text-gray-700">Default Calendar</label>
              </div>
              
              <div className="flex justify-end space-x-2">
                <Button variant="outline" onClick={() => {
                  setShowSettingsForm(false);
                  setIsEditingSettings(false);
                  setSelectedSettings(null);
                  resetSettingsForm();
                }}>
                  Cancel
                </Button>
                <Button onClick={isEditingSettings ? updateSettings : createSettings}>
                  <Save className="w-4 h-4 mr-2" />
                  {isEditingSettings ? 'Update Settings' : 'Create Settings'}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
