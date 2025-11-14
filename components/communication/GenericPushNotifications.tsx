/**
 * Push Notifications UI Component
 * 
 * Advanced notification management and settings
 */

'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { Badge } from '@/components/common/Badge';
import { Input } from '@/components/common/Input';
import { Switch } from '@/components/common/Switch';
import { 
  Bell, 
  BellOff, 
  Settings, 
  Volume2, 
  VolumeX, 
  Mail, 
  Smartphone, 
  Clock, 
  Shield, 
  Eye, 
  EyeOff,
  CheckCircle,
  XCircle,
  AlertCircle,
  Info,
  Calendar,
  Filter,
  Search,
  MoreHorizontal,
  Trash2,
  Archive,
  BarChart3,
  Users,
  X,
  Plus,
  Edit,
  Send,
  Calendar as CalendarIcon
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface NotificationItem {
  id: string;
  title: string;
  body: string;
  type: 'chat' | 'mention' | 'invite' | 'system' | 'call' | 'reminder';
  status: 'unread' | 'read' | 'archived';
  timestamp: Date;
  senderId?: string;
  senderName?: string;
  senderAvatar?: string;
  roomId?: string;
  roomName?: string;
  actions?: Array<{ id: string; label: string; action: string }>;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  isActionable: boolean;
}

interface NotificationSettings {
  enableNotifications: boolean;
  enableSound: boolean;
  enableEmail: boolean;
  enablePush: boolean;
  enableDesktop: boolean;
  enableMobile: boolean;
  quietHours: {
    enabled: boolean;
    start: string;
    end: string;
  };
  notificationTypes: {
    chat: boolean;
    mention: boolean;
    invite: boolean;
    system: boolean;
    call: boolean;
    reminder: boolean;
  };
  priorityFilter: 'all' | 'high' | 'medium' | 'low';
}

interface NotificationHistory {
  id: string;
  notificationId: string;
  action: 'sent' | 'delivered' | 'opened' | 'clicked' | 'dismissed' | 'failed';
  timestamp: Date;
  deviceId?: string;
  deviceType?: 'desktop' | 'mobile' | 'tablet';
  errorMessage?: string;
}

interface DeliveryTracking {
  notificationId: string;
  sentAt: Date;
  deliveredAt?: Date;
  openedAt?: Date;
  clickedAt?: Date;
  dismissedAt?: Date;
  failedAt?: Date;
  deliveryStatus: 'pending' | 'sent' | 'delivered' | 'opened' | 'clicked' | 'dismissed' | 'failed';
  deviceCount: number;
  successRate: number;
}

interface NotificationAnalytics {
  totalSent: number;
  totalDelivered: number;
  totalOpened: number;
  totalClicked: number;
  totalDismissed: number;
  totalFailed: number;
  deliveryRate: number;
  openRate: number;
  clickRate: number;
  dismissalRate: number;
  failureRate: number;
  averageDeliveryTime: number; // milliseconds
  peakHours: Array<{ hour: number; count: number }>;
  deviceBreakdown: Array<{ deviceType: string; count: number; percentage: number }>;
  typeBreakdown: Array<{ type: string; count: number; percentage: number }>;
}

interface BulkNotification {
  id: string;
  title: string;
  body: string;
  type: string;
  targetUsers: string[];
  scheduledAt?: Date;
  status: 'draft' | 'scheduled' | 'sending' | 'sent' | 'failed';
  progress: number; // 0-100
  createdAt: Date;
  createdBy: string;
}

interface GenericPushNotificationsProps {
  notifications: NotificationItem[];
  settings: NotificationSettings;
  notificationHistory?: NotificationHistory[];
  deliveryTracking?: DeliveryTracking[];
  analytics?: NotificationAnalytics;
  bulkNotifications?: BulkNotification[];
  onUpdateSettings?: (settings: NotificationSettings) => void;
  onMarkAsRead?: (notificationId: string) => void;
  onMarkAllAsRead?: () => void;
  onArchive?: (notificationId: string) => void;
  onDelete?: (notificationId: string) => void;
  onAction?: (notificationId: string, actionId: string) => void;
  onSubscribe?: () => void;
  onUnsubscribe?: () => void;
  onViewHistory?: (notificationId: string) => void;
  onViewAnalytics?: () => void;
  onCreateBulkNotification?: (notification: Omit<BulkNotification, 'id' | 'createdAt' | 'createdBy'>) => void;
  onUpdateBulkNotification?: (id: string, updates: Partial<BulkNotification>) => void;
  onDeleteBulkNotification?: (id: string) => void;
  onScheduleBulkNotification?: (id: string, scheduledAt: Date) => void;
  className?: string;
  theme?: 'default' | 'minimal' | 'modern' | 'dark';
  size?: 'sm' | 'md' | 'lg';
  enableSettings?: boolean;
  enableFiltering?: boolean;
  enableSearch?: boolean;
  enableBulkActions?: boolean;
  enableHistory?: boolean;
  enableAnalytics?: boolean;
  enableBulkManagement?: boolean;
}

export default function GenericPushNotifications({
  notifications = [],
  settings,
  notificationHistory = [],
  deliveryTracking = [],
  analytics,
  bulkNotifications = [],
  onUpdateSettings,
  onMarkAsRead,
  onMarkAllAsRead,
  onArchive,
  onDelete,
  onAction,
  onSubscribe,
  onUnsubscribe,
  onViewHistory,
  onViewAnalytics,
  onCreateBulkNotification,
  onUpdateBulkNotification,
  onDeleteBulkNotification,
  onScheduleBulkNotification,
  className = '',
  theme = 'default',
  size = 'md',
  enableSettings = true,
  enableFiltering = true,
  enableSearch = true,
  enableBulkActions = true,
  enableHistory = true,
  enableAnalytics = true,
  enableBulkManagement = true
}: GenericPushNotificationsProps) {
  const [filteredNotifications, setFilteredNotifications] = useState<NotificationItem[]>(notifications);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'unread' | 'read' | 'archived'>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');
  const [showSettings, setShowSettings] = useState(false);
  const [selectedNotifications, setSelectedNotifications] = useState<string[]>([]);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [showAnalytics, setShowAnalytics] = useState(false);
  const [showBulkManagement, setShowBulkManagement] = useState(false);
  const [showCreateBulk, setShowCreateBulk] = useState(false);
  const [newBulkNotification, setNewBulkNotification] = useState({
    title: '',
    body: '',
    type: 'system',
    targetUsers: [] as string[],
    scheduledAt: undefined as Date | undefined
  });

  // Filter notifications based on current filters
  useEffect(() => {
    let filtered = notifications;

    // Search filter
    if (searchQuery) {
      filtered = filtered.filter(notification =>
        notification.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        notification.body.toLowerCase().includes(searchQuery.toLowerCase()) ||
        notification.senderName?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter(notification => notification.status === statusFilter);
    }

    // Type filter
    if (typeFilter !== 'all') {
      filtered = filtered.filter(notification => notification.type === typeFilter);
    }

    // Priority filter
    if (priorityFilter !== 'all') {
      filtered = filtered.filter(notification => notification.priority === priorityFilter);
    }

    setFilteredNotifications(filtered);
  }, [notifications, searchQuery, statusFilter, typeFilter, priorityFilter]);

  // Handle notification actions
  const handleMarkAsRead = (notificationId: string) => {
    onMarkAsRead?.(notificationId);
  };

  const handleMarkAllAsRead = () => {
    onMarkAllAsRead?.();
  };

  const handleArchive = (notificationId: string) => {
    onArchive?.(notificationId);
  };

  const handleDelete = (notificationId: string) => {
    onDelete?.(notificationId);
  };

  const handleAction = (notificationId: string, actionId: string) => {
    onAction?.(notificationId, actionId);
  };

  const handleBulkAction = (action: 'read' | 'archive' | 'delete') => {
    selectedNotifications.forEach(notificationId => {
      switch (action) {
        case 'read':
          onMarkAsRead?.(notificationId);
          break;
        case 'archive':
          onArchive?.(notificationId);
          break;
        case 'delete':
          onDelete?.(notificationId);
          break;
      }
    });
    setSelectedNotifications([]);
  };

  // New handler functions for advanced features
  const handleViewHistory = (notificationId: string) => {
    onViewHistory?.(notificationId);
  };

  const handleViewAnalytics = () => {
    onViewAnalytics?.();
  };

  const handleCreateBulkNotification = () => {
    if (newBulkNotification.title && newBulkNotification.body) {
      onCreateBulkNotification?.(newBulkNotification);
      setNewBulkNotification({
        title: '',
        body: '',
        type: 'system',
        targetUsers: [],
        scheduledAt: undefined
      });
      setShowCreateBulk(false);
    }
  };

  const handleUpdateBulkNotification = (id: string, updates: Partial<BulkNotification>) => {
    onUpdateBulkNotification?.(id, updates);
  };

  const handleDeleteBulkNotification = (id: string) => {
    onDeleteBulkNotification?.(id);
  };

  const handleScheduleBulkNotification = (id: string, scheduledAt: Date) => {
    onScheduleBulkNotification?.(id, scheduledAt);
  };

  const formatTimeAgo = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    return `${days}d ago`;
  };

  const getDeliveryStatusColor = (status: string) => {
    switch (status) {
      case 'delivered': return 'text-green-500';
      case 'opened': return 'text-blue-500';
      case 'clicked': return 'text-purple-500';
      case 'failed': return 'text-red-500';
      case 'pending': return 'text-yellow-500';
      default: return 'text-gray-500';
    }
  };

  const getBulkStatusColor = (status: string) => {
    switch (status) {
      case 'sent': return 'text-green-500';
      case 'sending': return 'text-blue-500';
      case 'scheduled': return 'text-yellow-500';
      case 'failed': return 'text-red-500';
      case 'draft': return 'text-gray-500';
      default: return 'text-gray-500';
    }
  };

  const handleSelectNotification = (notificationId: string) => {
    setSelectedNotifications(prev =>
      prev.includes(notificationId)
        ? prev.filter(id => id !== notificationId)
        : [...prev, notificationId]
    );
  };

  const handleSelectAll = () => {
    if (selectedNotifications.length === filteredNotifications.length) {
      setSelectedNotifications([]);
    } else {
      setSelectedNotifications(filteredNotifications.map(n => n.id));
    }
  };

  // Get notification icon
  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'chat': return <Bell className="w-4 h-4" />;
      case 'mention': return <Bell className="w-4 h-4" />;
      case 'invite': return <Bell className="w-4 h-4" />;
      case 'system': return <Settings className="w-4 h-4" />;
      case 'call': return <Bell className="w-4 h-4" />;
      case 'reminder': return <Calendar className="w-4 h-4" />;
      default: return <Bell className="w-4 h-4" />;
    }
  };

  // Get priority color
  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'bg-red-500';
      case 'high': return 'bg-orange-500';
      case 'medium': return 'bg-yellow-500';
      case 'low': return 'bg-green-500';
      default: return 'bg-muted/500';
    }
  };

  // Get status icon
  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'unread': return <EyeOff className="w-4 h-4 text-blue-500" />;
      case 'read': return <Eye className="w-4 h-4 text-gray-400" />;
      case 'archived': return <Archive className="w-4 h-4 text-gray-400" />;
      default: return <Eye className="w-4 h-4" />;
    }
  };

  const themeClasses = {
    default: 'bg-card border border-border shadow-soft',
    minimal: 'bg-transparent border-0',
    modern: 'bg-card/80 backdrop-blur-sm border border-border/50 shadow-medium',
    dark: 'bg-card border border-border shadow-soft'
  };

  const sizeClasses = {
    sm: 'h-96',
    md: 'h-[600px]',
    lg: 'h-[800px]'
  };

  const unreadCount = notifications.filter(n => n.status === 'unread').length;

  return (
    <div className={cn(
      'flex flex-col',
      themeClasses[theme],
      sizeClasses[size],
      className
    )}>
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-border">
        <div className="flex items-center space-x-3">
          <div className="relative">
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <Badge className="absolute -top-2 -right-2 w-5 h-5 flex items-center justify-center text-xs">
                {unreadCount}
              </Badge>
            )}
          </div>
          <div>
            <h3 className="font-medium">Notifications</h3>
            <p className="text-sm text-muted-foreground">{filteredNotifications.length} notifications</p>
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          {enableBulkActions && selectedNotifications.length > 0 && (
            <div className="flex items-center space-x-1">
              <Button
                size="sm"
                variant="outline"
                onClick={() => handleBulkAction('read')}
              >
                <CheckCircle className="w-4 h-4" />
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => handleBulkAction('archive')}
              >
                <Archive className="w-4 h-4" />
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => handleBulkAction('delete')}
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          )}
          
          <Button
            size="sm"
            variant="outline"
            onClick={handleMarkAllAsRead}
            disabled={unreadCount === 0}
          >
            Mark All Read
          </Button>
          
          {enableHistory && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => setShowHistory(!showHistory)}
            >
              <Clock className="w-4 h-4" />
            </Button>
          )}
          
          {enableAnalytics && analytics && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => setShowAnalytics(!showAnalytics)}
            >
              <BarChart3 className="w-4 h-4" />
            </Button>
          )}
          
          {enableBulkManagement && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => setShowBulkManagement(!showBulkManagement)}
            >
              <Users className="w-4 h-4" />
            </Button>
          )}
          
          {enableSettings && (
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setShowSettings(!showSettings)}
            >
              <Settings className="w-4 h-4" />
            </Button>
          )}
        </div>
      </div>

      {/* Filters */}
      {(enableFiltering || enableSearch) && (
        <div className="p-4 border-b border-border space-y-3">
          {enableSearch && (
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                placeholder="Search notifications..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          )}
          
          {enableFiltering && (
            <div className="flex items-center space-x-2">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as any)}
                className="px-3 py-1 border border-gray-300 rounded text-sm"
              >
                <option value="all">All Status</option>
                <option value="unread">Unread</option>
                <option value="read">Read</option>
                <option value="archived">Archived</option>
              </select>
              
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="px-3 py-1 border border-gray-300 rounded text-sm"
              >
                <option value="all">All Types</option>
                <option value="chat">Chat</option>
                <option value="mention">Mention</option>
                <option value="invite">Invite</option>
                <option value="system">System</option>
                <option value="call">Call</option>
                <option value="reminder">Reminder</option>
              </select>
              
              <select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                className="px-3 py-1 border border-gray-300 rounded text-sm"
              >
                <option value="all">All Priorities</option>
                <option value="urgent">Urgent</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>
          )}
        </div>
      )}

      {/* Notifications List */}
      <div className="flex-1 overflow-y-auto">
        {enableBulkActions && (
          <div className="p-3 border-b border-border">
            <label className="flex items-center space-x-2">
              <input
                type="checkbox"
                checked={selectedNotifications.length === filteredNotifications.length && filteredNotifications.length > 0}
                onChange={handleSelectAll}
                className="rounded"
              />
              <span className="text-sm text-gray-600">
                Select All ({selectedNotifications.length} selected)
              </span>
            </label>
          </div>
        )}
        
        {filteredNotifications.length === 0 ? (
          <div className="flex items-center justify-center h-full text-muted-foreground">
            <div className="text-center">
              <Bell className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>No notifications found</p>
            </div>
          </div>
        ) : (
          <div className="space-y-1">
            {filteredNotifications.map((notification) => (
              <div
                key={notification.id}
                className={cn(
                  'p-4 border-b border-gray-100 hover:bg-muted/50 cursor-pointer',
                  notification.status === 'unread' && 'bg-blue-50 border-blue-200',
                  selectedNotifications.includes(notification.id) && 'bg-blue-100'
                )}
                onClick={() => handleMarkAsRead(notification.id)}
              >
                <div className="flex items-start space-x-3">
                  {enableBulkActions && (
                    <input
                      type="checkbox"
                      checked={selectedNotifications.includes(notification.id)}
                      onChange={() => handleSelectNotification(notification.id)}
                      onClick={(e) => e.stopPropagation()}
                      className="mt-1 rounded"
                    />
                  )}
                  
                  <div className="flex-shrink-0">
                    <div className={cn(
                      'w-8 h-8 rounded-full flex items-center justify-center text-white',
                      getPriorityColor(notification.priority)
                    )}>
                      {getNotificationIcon(notification.type)}
                    </div>
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <h4 className="text-sm font-medium text-gray-900 truncate">
                          {notification.title}
                        </h4>
                        <Badge
                          variant="secondary"
                          className="text-xs"
                        >
                          {notification.priority}
                        </Badge>
                        {notification.status === 'unread' && (
                          <div className="w-2 h-2 bg-blue-500 rounded-full" />
                        )}
                      </div>
                      <div className="flex items-center space-x-1">
                        {getStatusIcon(notification.status)}
                        <span className="text-xs text-muted-foreground">
                          {notification.timestamp.toLocaleTimeString()}
                        </span>
                      </div>
                    </div>
                    
                    <p className="text-sm text-gray-600 mt-1 line-clamp-2">
                      {notification.body}
                    </p>
                    
                    {notification.senderName && (
                      <p className="text-xs text-muted-foreground mt-1">
                        From: {notification.senderName}
                      </p>
                    )}
                    
                    {notification.roomName && (
                      <p className="text-xs text-muted-foreground">
                        Room: {notification.roomName}
                      </p>
                    )}
                    
                    {notification.actions && notification.actions.length > 0 && (
                      <div className="flex items-center space-x-2 mt-2">
                        {notification.actions.map((action) => (
                          <Button
                            key={action.id}
                            size="sm"
                            variant="outline"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleAction(notification.id, action.id);
                            }}
                            className="text-xs"
                          >
                            {action.label}
                          </Button>
                        ))}
                      </div>
                    )}
                  </div>
                  
                  <div className="flex items-center space-x-1">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleArchive(notification.id);
                      }}
                    >
                      <Archive className="w-4 h-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDelete(notification.id);
                      }}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Settings Panel */}
      {showSettings && (
        <div className="absolute top-16 right-4 w-80 bg-card border border-border rounded-lg shadow-large p-4 z-50">
          <h4 className="font-medium mb-4">Notification Settings</h4>
          
          <div className="space-y-4">
            {/* General Settings */}
            <div className="space-y-3">
              <h5 className="text-sm font-medium">General</h5>
              <div className="flex items-center justify-between">
                <span className="text-sm">Enable Notifications</span>
                <Switch
                  checked={settings.enableNotifications}
                  onCheckedChange={(checked) => onUpdateSettings?.({
                    ...settings,
                    enableNotifications: checked
                  })}
                />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Sound</span>
                <Switch
                  checked={settings.enableSound}
                  onCheckedChange={(checked) => onUpdateSettings?.({
                    ...settings,
                    enableSound: checked
                  })}
                />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Email</span>
                <Switch
                  checked={settings.enableEmail}
                  onCheckedChange={(checked) => onUpdateSettings?.({
                    ...settings,
                    enableEmail: checked
                  })}
                />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Push</span>
                <Switch
                  checked={settings.enablePush}
                  onCheckedChange={(checked) => onUpdateSettings?.({
                    ...settings,
                    enablePush: checked
                  })}
                />
              </div>
            </div>

            {/* Notification Types */}
            <div className="space-y-3">
              <h5 className="text-sm font-medium">Types</h5>
              {Object.entries(settings.notificationTypes).map(([type, enabled]) => (
                <div key={type} className="flex items-center justify-between">
                  <span className="text-sm capitalize">{type}</span>
                  <Switch
                    checked={enabled}
                    onCheckedChange={(checked) => onUpdateSettings?.({
                      ...settings,
                      notificationTypes: {
                        ...settings.notificationTypes,
                        [type]: checked
                      }
                    })}
                  />
                </div>
              ))}
            </div>

            {/* Quiet Hours */}
            <div className="space-y-3">
              <h5 className="text-sm font-medium">Quiet Hours</h5>
              <div className="flex items-center justify-between">
                <span className="text-sm">Enable</span>
                <Switch
                  checked={settings.quietHours.enabled}
                  onCheckedChange={(checked) => onUpdateSettings?.({
                    ...settings,
                    quietHours: {
                      ...settings.quietHours,
                      enabled: checked
                    }
                  })}
                />
              </div>
              {settings.quietHours.enabled && (
                <div className="flex items-center space-x-2">
                  <Input
                    type="time"
                    value={settings.quietHours.start}
                    onChange={(e) => onUpdateSettings?.({
                      ...settings,
                      quietHours: {
                        ...settings.quietHours,
                        start: e.target.value
                      }
                    })}
                    className="text-sm"
                  />
                  <span className="text-sm">to</span>
                  <Input
                    type="time"
                    value={settings.quietHours.end}
                    onChange={(e) => onUpdateSettings?.({
                      ...settings,
                      quietHours: {
                        ...settings.quietHours,
                        end: e.target.value
                      }
                    })}
                    className="text-sm"
                  />
                </div>
              )}
            </div>

            {/* Subscription */}
            <div className="space-y-3">
              <h5 className="text-sm font-medium">Subscription</h5>
              <div className="flex items-center justify-between">
                <span className="text-sm">Push Subscription</span>
                <Button
                  size="sm"
                  variant={isSubscribed ? "destructive" : "default"}
                  onClick={() => {
                    if (isSubscribed) {
                      onUnsubscribe?.();
                    } else {
                      onSubscribe?.();
                    }
                    setIsSubscribed(!isSubscribed);
                  }}
                >
                  {isSubscribed ? 'Unsubscribe' : 'Subscribe'}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Notification History Panel */}
      {showHistory && (
        <div className="absolute top-16 right-4 w-96 bg-card border border-border rounded-lg shadow-large z-50">
          <div className="p-4 border-b border-border">
            <div className="flex items-center justify-between">
              <h4 className="font-semibold text-card-foreground">Notification History</h4>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setShowHistory(false)}
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
          </div>
          <div className="max-h-96 overflow-y-auto">
            {notificationHistory.length === 0 ? (
              <div className="p-4 text-center text-muted-foreground">
                <Clock className="w-8 h-8 mx-auto mb-2 opacity-50" />
                <p className="text-sm">No notification history</p>
              </div>
            ) : (
              <div className="space-y-1">
                {notificationHistory.map((history) => (
                  <div key={history.id} className="p-3 border-b border-border">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h5 className="font-medium text-card-foreground capitalize">{history.action}</h5>
                        <p className="text-sm text-muted-foreground">Notification: {history.notificationId}</p>
                      </div>
                      <Badge variant="outline" className="text-xs">
                        {history.deviceType || 'unknown'}
                      </Badge>
                    </div>
                    
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>{formatTimeAgo(history.timestamp)}</span>
                      {history.deviceId && (
                        <span>Device: {history.deviceId}</span>
                      )}
                    </div>
                    
                    {history.errorMessage && (
                      <div className="mt-2 p-2 bg-red-50 dark:bg-red-950/20 rounded text-xs text-red-600 dark:text-red-400">
                        Error: {history.errorMessage}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Analytics Panel */}
      {showAnalytics && analytics && (
        <div className="absolute top-16 right-4 w-96 bg-card border border-border rounded-lg shadow-large z-50">
          <div className="p-4 border-b border-border">
            <div className="flex items-center justify-between">
              <h4 className="font-semibold text-card-foreground">Notification Analytics</h4>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setShowAnalytics(false)}
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
          </div>
          <div className="p-4 space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-primary">{analytics.totalSent}</div>
                <div className="text-sm text-muted-foreground">Total Sent</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-primary">{Math.round(analytics.deliveryRate * 100)}%</div>
                <div className="text-sm text-muted-foreground">Delivery Rate</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-primary">{Math.round(analytics.openRate * 100)}%</div>
                <div className="text-sm text-muted-foreground">Open Rate</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-primary">{Math.round(analytics.clickRate * 100)}%</div>
                <div className="text-sm text-muted-foreground">Click Rate</div>
              </div>
            </div>
            
            <div>
              <h5 className="text-sm font-medium mb-2 text-card-foreground">Device Breakdown</h5>
              <div className="space-y-2">
                {analytics.deviceBreakdown.map((device, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground capitalize">{device.deviceType}</span>
                    <div className="flex items-center space-x-2">
                      <div className="w-20 bg-muted rounded-full h-2">
                        <div 
                          className="bg-primary h-2 rounded-full" 
                          style={{ width: `${device.percentage}%` }}
                        />
                      </div>
                      <span className="text-sm text-card-foreground">{device.count}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            
            <div>
              <h5 className="text-sm font-medium mb-2 text-card-foreground">Type Breakdown</h5>
              <div className="space-y-2">
                {analytics.typeBreakdown.map((type, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground capitalize">{type.type}</span>
                    <div className="flex items-center space-x-2">
                      <div className="w-20 bg-muted rounded-full h-2">
                        <div 
                          className="bg-primary h-2 rounded-full" 
                          style={{ width: `${type.percentage}%` }}
                        />
                      </div>
                      <span className="text-sm text-card-foreground">{type.count}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            
            <div>
              <h5 className="text-sm font-medium mb-2 text-card-foreground">Average Delivery Time</h5>
              <div className="text-center">
                <div className="text-xl font-bold text-primary">{analytics.averageDeliveryTime}ms</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Bulk Management Panel */}
      {showBulkManagement && (
        <div className="absolute top-16 right-4 w-96 bg-card border border-border rounded-lg shadow-large z-50">
          <div className="p-4 border-b border-border">
            <div className="flex items-center justify-between">
              <h4 className="font-semibold text-card-foreground">Bulk Notifications</h4>
              <div className="flex items-center space-x-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setShowCreateBulk(true)}
                >
                  <Plus className="w-4 h-4" />
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setShowBulkManagement(false)}
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>
          <div className="max-h-96 overflow-y-auto">
            {bulkNotifications.length === 0 ? (
              <div className="p-4 text-center text-muted-foreground">
                <Users className="w-8 h-8 mx-auto mb-2 opacity-50" />
                <p className="text-sm">No bulk notifications</p>
              </div>
            ) : (
              <div className="space-y-1">
                {bulkNotifications.map((bulk) => (
                  <div key={bulk.id} className="p-3 border-b border-border">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h5 className="font-medium text-card-foreground">{bulk.title}</h5>
                        <p className="text-sm text-muted-foreground">{bulk.targetUsers.length} recipients</p>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Badge variant="outline" className={cn("text-xs", getBulkStatusColor(bulk.status))}>
                          {bulk.status}
                        </Badge>
                        <div className="flex items-center space-x-1">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleUpdateBulkNotification(bulk.id, {})}
                          >
                            <Edit className="w-3 h-3" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleDeleteBulkNotification(bulk.id)}
                          >
                            <Trash2 className="w-3 h-3" />
                          </Button>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between text-xs text-muted-foreground mb-2">
                      <span>{formatTimeAgo(bulk.createdAt)}</span>
                      <span>By {bulk.createdBy}</span>
                    </div>
                    
                    {bulk.status === 'sending' && (
                      <div className="w-full bg-muted rounded-full h-2">
                        <div 
                          className="bg-primary h-2 rounded-full transition-all duration-300" 
                          style={{ width: `${bulk.progress}%` }}
                        />
                      </div>
                    )}
                    
                    {bulk.scheduledAt && (
                      <div className="mt-2 text-xs text-muted-foreground">
                        Scheduled: {bulk.scheduledAt.toLocaleString()}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Create Bulk Notification Modal */}
      {showCreateBulk && (
        <div className="absolute top-16 right-4 w-80 bg-card border border-border rounded-lg shadow-large z-50">
          <div className="p-4 border-b border-border">
            <div className="flex items-center justify-between">
              <h4 className="font-semibold text-card-foreground">Create Bulk Notification</h4>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setShowCreateBulk(false)}
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
          </div>
          <div className="p-4 space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2 text-card-foreground">Title</label>
              <Input
                placeholder="Enter notification title"
                value={newBulkNotification.title}
                onChange={(e) => setNewBulkNotification(prev => ({ ...prev, title: e.target.value }))}
                className="text-sm"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-2 text-card-foreground">Message</label>
              <textarea
                placeholder="Enter notification message"
                value={newBulkNotification.body}
                onChange={(e) => setNewBulkNotification(prev => ({ ...prev, body: e.target.value }))}
                className="w-full h-20 px-3 py-2 border border-input bg-background rounded text-sm text-card-foreground"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-2 text-card-foreground">Type</label>
              <select
                value={newBulkNotification.type}
                onChange={(e) => setNewBulkNotification(prev => ({ ...prev, type: e.target.value }))}
                className="w-full px-3 py-2 border border-input bg-background rounded text-sm text-card-foreground"
              >
                <option value="system">System</option>
                <option value="chat">Chat</option>
                <option value="mention">Mention</option>
                <option value="invite">Invite</option>
                <option value="call">Call</option>
                <option value="reminder">Reminder</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-2 text-card-foreground">Target Users</label>
              <Input
                placeholder="Enter user IDs (comma separated)"
                value={newBulkNotification.targetUsers.join(', ')}
                onChange={(e) => setNewBulkNotification(prev => ({ 
                  ...prev, 
                  targetUsers: e.target.value.split(',').map(id => id.trim()).filter(id => id)
                }))}
                className="text-sm"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-2 text-card-foreground">Schedule (Optional)</label>
              <Input
                type="datetime-local"
                value={newBulkNotification.scheduledAt ? newBulkNotification.scheduledAt.toISOString().slice(0, 16) : ''}
                onChange={(e) => setNewBulkNotification(prev => ({ 
                  ...prev, 
                  scheduledAt: e.target.value ? new Date(e.target.value) : undefined
                }))}
                className="text-sm"
              />
            </div>
            
            <div className="flex items-center space-x-2">
              <Button
                size="sm"
                onClick={handleCreateBulkNotification}
                className="flex-1"
                disabled={!newBulkNotification.title || !newBulkNotification.body || newBulkNotification.targetUsers.length === 0}
              >
                <Send className="w-4 h-4 mr-2" />
                Create
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => setShowCreateBulk(false)}
              >
                Cancel
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
