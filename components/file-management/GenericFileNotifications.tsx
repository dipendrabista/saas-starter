/**
 * Generic File Notifications Component
 * 
 * UI component for file notification management
 */

'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { Badge } from '@/components/common/Badge';
import { Switch } from '@/components/common/Switch';
import { Label } from '@/components/common/Label';
import { 
  Bell, 
  BellOff, 
  Mail, 
  Smartphone, 
  Monitor,
  Settings,
  CheckCircle,
  AlertCircle,
  Info,
  Clock,
  User,
  FileText,
  Share2,
  Edit,
  Trash2,
  MessageSquare,
  Upload,
  Lock,
  Unlock
} from 'lucide-react';
import { cn } from '@/lib/utils';

export interface NotificationItem {
  id: string;
  type: string;
  title: string;
  message: string;
  data?: any;
  isRead: boolean;
  createdAt: Date;
  readAt?: Date;
}

export interface NotificationSettings {
  emailNotifications: boolean;
  pushNotifications: boolean;
  inAppNotifications: boolean;
  fileUploaded: boolean;
  fileShared: boolean;
  fileModified: boolean;
  fileDeleted: boolean;
  fileCommented: boolean;
  fileLocked: boolean;
  fileUnlocked: boolean;
}

export interface FileNotificationsProps {
  userId: string;
  onMarkAsRead?: (notificationId: string) => Promise<void>;
  onMarkAllAsRead?: () => Promise<void>;
  onUpdateSettings?: (settings: NotificationSettings) => Promise<void>;
  className?: string;
  theme?: 'default' | 'minimal' | 'modern' | 'dark';
  size?: 'sm' | 'md' | 'lg';
}

export default function GenericFileNotifications({
  userId,
  onMarkAsRead,
  onMarkAllAsRead,
  onUpdateSettings,
  className,
  theme = 'default',
  size = 'md'
}: FileNotificationsProps) {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [settings, setSettings] = useState<NotificationSettings>({
    emailNotifications: true,
    pushNotifications: true,
    inAppNotifications: true,
    fileUploaded: true,
    fileShared: true,
    fileModified: true,
    fileDeleted: true,
    fileCommented: true,
    fileLocked: true,
    fileUnlocked: true
  });
  const [activeTab, setActiveTab] = useState<'notifications' | 'settings'>('notifications');
  const [isLoading, setIsLoading] = useState(false);

  // Theme classes
  const themeClasses = {
    default: 'bg-white border border-gray-200',
    minimal: 'bg-transparent border-0',
    modern: 'bg-gray-50 border border-gray-200 rounded-lg',
    dark: 'bg-gray-900 border border-gray-700'
  };

  // Size classes
  const sizeClasses = {
    sm: 'p-3',
    md: 'p-4',
    lg: 'p-6'
  };

  // Load notifications and settings
  useEffect(() => {
    loadNotifications();
    loadSettings();
  }, [userId]);

  const loadNotifications = async () => {
    try {
      // In a real implementation, fetch from API
      // const response = await fetch(`/api/users/${userId}/notifications`);
      // const data = await response.json();
      // setNotifications(data.notifications);
      
      // Mock data for demo
      setNotifications([
        {
          id: '1',
          type: 'file_shared',
          title: 'File Shared',
          message: 'John Doe shared "Project Proposal.pdf" with you',
          isRead: false,
          createdAt: new Date(Date.now() - 1000 * 60 * 30)
        },
        {
          id: '2',
          type: 'file_commented',
          title: 'New Comment',
          message: 'Jane Smith commented on "Team Photo.jpg"',
          isRead: false,
          createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2)
        },
        {
          id: '3',
          type: 'file_modified',
          title: 'File Modified',
          message: 'Project Proposal.pdf has been updated',
          isRead: true,
          createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24),
          readAt: new Date(Date.now() - 1000 * 60 * 60 * 12)
        }
      ]);
    } catch (error) {
      console.error('Failed to load notifications:', error);
    }
  };

  const loadSettings = async () => {
    try {
      // In a real implementation, fetch from API
      // const response = await fetch(`/api/users/${userId}/notification-settings`);
      // const data = await response.json();
      // setSettings(data.settings);
    } catch (error) {
      console.error('Failed to load settings:', error);
    }
  };

  const handleMarkAsRead = async (notificationId: string) => {
    if (!onMarkAsRead) return;
    
    try {
      await onMarkAsRead(notificationId);
      setNotifications(prev => 
        prev.map(n => 
          n.id === notificationId 
            ? { ...n, isRead: true, readAt: new Date() }
            : n
        )
      );
    } catch (error) {
      console.error('Failed to mark as read:', error);
    }
  };

  const handleMarkAllAsRead = async () => {
    if (!onMarkAllAsRead) return;
    
    setIsLoading(true);
    try {
      await onMarkAllAsRead();
      setNotifications(prev => 
        prev.map(n => ({ ...n, isRead: true, readAt: new Date() }))
      );
    } catch (error) {
      console.error('Failed to mark all as read:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSettingChange = async (key: keyof NotificationSettings, value: boolean) => {
    const newSettings = { ...settings, [key]: value };
    setSettings(newSettings);
    
    if (onUpdateSettings) {
      try {
        await onUpdateSettings(newSettings);
      } catch (error) {
        console.error('Failed to update settings:', error);
        // Revert on error
        setSettings(settings);
      }
    }
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'file_uploaded': return <Upload className="h-4 w-4" />;
      case 'file_shared': return <Share2 className="h-4 w-4" />;
      case 'file_modified': return <Edit className="h-4 w-4" />;
      case 'file_deleted': return <Trash2 className="h-4 w-4" />;
      case 'file_commented': return <MessageSquare className="h-4 w-4" />;
      case 'file_locked': return <Lock className="h-4 w-4" />;
      case 'file_unlocked': return <Unlock className="h-4 w-4" />;
      default: return <Bell className="h-4 w-4" />;
    }
  };

  const getNotificationColor = (type: string) => {
    switch (type) {
      case 'file_shared': return 'text-blue-600';
      case 'file_commented': return 'text-green-600';
      case 'file_modified': return 'text-orange-600';
      case 'file_deleted': return 'text-red-600';
      case 'file_locked': return 'text-purple-600';
      default: return 'text-gray-600';
    }
  };

  const formatTimeAgo = (date: Date): string => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    
    const minutes = Math.floor(diff / (1000 * 60));
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);
    
    if (days > 0) return `${days}d ago`;
    if (hours > 0) return `${hours}h ago`;
    if (minutes > 0) return `${minutes}m ago`;
    return 'Just now';
  };

  const unreadCount = notifications.filter(n => !n.isRead).length;

  return (
    <div className={cn(
      "w-full",
      themeClasses[theme],
      sizeClasses[size],
      className
    )}>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Bell className="h-5 w-5" />
              Notifications
              {unreadCount > 0 && (
                <Badge variant="destructive" className="ml-2">
                  {unreadCount}
                </Badge>
              )}
            </CardTitle>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setActiveTab(activeTab === 'notifications' ? 'settings' : 'notifications')}
              >
                <Settings className="h-4 w-4" />
              </Button>
              {unreadCount > 0 && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleMarkAllAsRead}
                  disabled={isLoading}
                >
                  Mark All Read
                </Button>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {activeTab === 'notifications' ? (
            <div className="space-y-3">
              {notifications.length === 0 ? (
                <div className="text-center py-8">
                  <BellOff className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                  <p className="text-gray-600">No notifications</p>
                </div>
              ) : (
                notifications.map((notification) => (
                  <div
                    key={notification.id}
                    className={cn(
                      "p-3 rounded-lg border cursor-pointer transition-colors",
                      notification.isRead 
                        ? "bg-gray-50 border-gray-200" 
                        : "bg-blue-50 border-blue-200"
                    )}
                    onClick={() => !notification.isRead && handleMarkAsRead(notification.id)}
                  >
                    <div className="flex items-start gap-3">
                      <div className={cn(
                        "p-2 rounded-full",
                        notification.isRead ? "bg-gray-200" : "bg-blue-200"
                      )}>
                        <div className={getNotificationColor(notification.type)}>
                          {getNotificationIcon(notification.type)}
                        </div>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <p className={cn(
                            "font-medium text-sm",
                            notification.isRead ? "text-gray-700" : "text-gray-900"
                          )}>
                            {notification.title}
                          </p>
                          {!notification.isRead && (
                            <div className="w-2 h-2 bg-blue-500 rounded-full" />
                          )}
                        </div>
                        <p className="text-sm text-gray-600 mb-2">
                          {notification.message}
                        </p>
                        <p className="text-xs text-gray-500">
                          {formatTimeAgo(notification.createdAt)}
                        </p>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          ) : (
            <div className="space-y-6">
              {/* Channel Settings */}
              <div>
                <h4 className="font-medium mb-3">Notification Channels</h4>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Mail className="h-4 w-4 text-gray-600" />
                      <Label>Email Notifications</Label>
                    </div>
                    <Switch
                      checked={settings.emailNotifications}
                      onCheckedChange={(checked) => handleSettingChange('emailNotifications', checked)}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Smartphone className="h-4 w-4 text-gray-600" />
                      <Label>Push Notifications</Label>
                    </div>
                    <Switch
                      checked={settings.pushNotifications}
                      onCheckedChange={(checked) => handleSettingChange('pushNotifications', checked)}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Monitor className="h-4 w-4 text-gray-600" />
                      <Label>In-App Notifications</Label>
                    </div>
                    <Switch
                      checked={settings.inAppNotifications}
                      onCheckedChange={(checked) => handleSettingChange('inAppNotifications', checked)}
                    />
                  </div>
                </div>
              </div>

              {/* Event Settings */}
              <div>
                <h4 className="font-medium mb-3">File Events</h4>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Upload className="h-4 w-4 text-gray-600" />
                      <Label>File Uploaded</Label>
                    </div>
                    <Switch
                      checked={settings.fileUploaded}
                      onCheckedChange={(checked) => handleSettingChange('fileUploaded', checked)}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Share2 className="h-4 w-4 text-gray-600" />
                      <Label>File Shared</Label>
                    </div>
                    <Switch
                      checked={settings.fileShared}
                      onCheckedChange={(checked) => handleSettingChange('fileShared', checked)}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Edit className="h-4 w-4 text-gray-600" />
                      <Label>File Modified</Label>
                    </div>
                    <Switch
                      checked={settings.fileModified}
                      onCheckedChange={(checked) => handleSettingChange('fileModified', checked)}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Trash2 className="h-4 w-4 text-gray-600" />
                      <Label>File Deleted</Label>
                    </div>
                    <Switch
                      checked={settings.fileDeleted}
                      onCheckedChange={(checked) => handleSettingChange('fileDeleted', checked)}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <MessageSquare className="h-4 w-4 text-gray-600" />
                      <Label>File Commented</Label>
                    </div>
                    <Switch
                      checked={settings.fileCommented}
                      onCheckedChange={(checked) => handleSettingChange('fileCommented', checked)}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Lock className="h-4 w-4 text-gray-600" />
                      <Label>File Locked</Label>
                    </div>
                    <Switch
                      checked={settings.fileLocked}
                      onCheckedChange={(checked) => handleSettingChange('fileLocked', checked)}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Unlock className="h-4 w-4 text-gray-600" />
                      <Label>File Unlocked</Label>
                    </div>
                    <Switch
                      checked={settings.fileUnlocked}
                      onCheckedChange={(checked) => handleSettingChange('fileUnlocked', checked)}
                    />
                  </div>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
