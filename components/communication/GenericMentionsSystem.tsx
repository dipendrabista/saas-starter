/**
 * Generic Mentions System Component
 * 
 * @user mentions system with autocomplete, notifications, and management
 */

'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { Badge } from '@/components/common/Badge';
import { Input } from '@/components/common/Input';
import { Avatar } from '@/components/common/Avatar';
import { 
  AtSign, 
  Bell, 
  BellOff, 
  Search, 
  User, 
  Users, 
  MessageSquare,
  FileText,
  Activity,
  Settings,
  Check,
  X,
  Clock,
  Eye,
  EyeOff,
  Filter,
  MoreVertical
} from 'lucide-react';
import { cn } from '@/lib/utils';

export interface MentionUser {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  role?: string;
  status: 'online' | 'offline' | 'away' | 'busy';
}

export interface Mention {
  id: string;
  mentionedUserId: string;
  mentionedUser: MentionUser;
  mentionerId: string;
  mentioner: MentionUser;
  contextType: string; // chat, comment, activity, etc.
  contextId: string;
  content?: string;
  isRead: boolean;
  readAt?: Date;
  createdAt: Date;
}

export interface MentionSettings {
  mentionNotifications: boolean;
  mentionSoundEnabled: boolean;
  mentionEmailEnabled: boolean;
  mentionPushEnabled: boolean;
  mentionFilters: string[];
}

export interface MentionsSystemProps {
  currentUser: MentionUser;
  users: MentionUser[];
  mentions: Mention[];
  settings?: MentionSettings;
  onMentionUser?: (userId: string, contextType: string, contextId: string, content: string) => Promise<void>;
  onMarkAsRead?: (mentionId: string) => Promise<void>;
  onMarkAllAsRead?: () => Promise<void>;
  onUpdateSettings?: (settings: MentionSettings) => Promise<void>;
  onSearchUsers?: (query: string) => Promise<MentionUser[]>;
  className?: string;
  theme?: 'default' | 'minimal' | 'modern' | 'dark';
  size?: 'sm' | 'md' | 'lg';
}

export default function GenericMentionsSystem({
  currentUser,
  users,
  mentions,
  settings,
  onMentionUser,
  onMarkAsRead,
  onMarkAllAsRead,
  onUpdateSettings,
  onSearchUsers,
  className,
  theme = 'default',
  size = 'md'
}: MentionsSystemProps) {
  const [activeTab, setActiveTab] = useState<'mentions' | 'users' | 'settings'>('mentions');
  const [searchQuery, setSearchQuery] = useState('');
  const [mentionQuery, setMentionQuery] = useState('');
  const [showMentionPicker, setShowMentionPicker] = useState(false);
  const [filteredUsers, setFilteredUsers] = useState<MentionUser[]>([]);
  const [mentionSettings, setMentionSettings] = useState<MentionSettings>(
    settings || {
      mentionNotifications: true,
      mentionSoundEnabled: true,
      mentionEmailEnabled: true,
      mentionPushEnabled: true,
      mentionFilters: []
    }
  );
  
  const inputRef = useRef<HTMLInputElement>(null);
  const mentionInputRef = useRef<HTMLInputElement>(null);

  // Theme classes
  const themeClasses = {
    default: 'bg-card border border-border shadow-soft',
    minimal: 'bg-transparent border-0',
    modern: 'bg-card/80 backdrop-blur-sm border border-border/50 shadow-medium',
    dark: 'bg-card border border-border shadow-soft'
  };

  // Size classes
  const sizeClasses = {
    sm: 'max-h-96',
    md: 'max-h-[600px]',
    lg: 'max-h-[800px]'
  };

  // Filter users based on search query
  useEffect(() => {
    if (searchQuery.trim()) {
      const filtered = users.filter(user =>
        user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        user.email.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setFilteredUsers(filtered);
    } else {
      setFilteredUsers(users);
    }
  }, [searchQuery, users]);

  // Filter mentions based on search query
  const filteredMentions = mentions.filter(mention =>
    mention.content?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    mention.mentionedUser.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    mention.mentioner.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const unreadCount = mentions.filter(mention => !mention.isRead).length;

  const handleMentionUser = async (user: MentionUser) => {
    if (!onMentionUser) return;
    
    try {
      await onMentionUser(user.id, 'manual', 'current-context', mentionQuery);
      setMentionQuery('');
      setShowMentionPicker(false);
    } catch (error) {
      console.error('Failed to mention user:', error);
    }
  };

  const handleMarkAsRead = async (mentionId: string) => {
    if (!onMarkAsRead) return;
    
    try {
      await onMarkAsRead(mentionId);
    } catch (error) {
      console.error('Failed to mark as read:', error);
    }
  };

  const handleMarkAllAsRead = async () => {
    if (!onMarkAllAsRead) return;
    
    try {
      await onMarkAllAsRead();
    } catch (error) {
      console.error('Failed to mark all as read:', error);
    }
  };

  const handleSettingChange = async (key: keyof MentionSettings, value: any) => {
    const newSettings = { ...mentionSettings, [key]: value };
    setMentionSettings(newSettings);
    
    if (onUpdateSettings) {
      try {
        await onUpdateSettings(newSettings);
      } catch (error) {
        console.error('Failed to update settings:', error);
        // Revert on error
        setMentionSettings(mentionSettings);
      }
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'online': return 'bg-green-500';
      case 'away': return 'bg-yellow-500';
      case 'busy': return 'bg-red-500';
      default: return 'bg-gray-400';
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

  const getContextIcon = (contextType: string) => {
    switch (contextType) {
      case 'chat': return <MessageSquare className="h-4 w-4" />;
      case 'comment': return <MessageSquare className="h-4 w-4" />;
      case 'activity': return <Activity className="h-4 w-4" />;
      case 'file': return <FileText className="h-4 w-4" />;
      default: return <AtSign className="h-4 w-4" />;
    }
  };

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
              <AtSign className="h-5 w-5" />
              Mentions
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
                onClick={() => setActiveTab(activeTab === 'mentions' ? 'users' : 'mentions')}
              >
                <Users className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setActiveTab(activeTab === 'settings' ? 'mentions' : 'settings')}
              >
                <Settings className="h-4 w-4" />
              </Button>
              {unreadCount > 0 && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleMarkAllAsRead}
                >
                  Mark All Read
                </Button>
              )}
            </div>
          </div>
          
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Search mentions or users..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardHeader>
        <CardContent>
          {activeTab === 'mentions' ? (
            <div className="space-y-3">
              {filteredMentions.length === 0 ? (
                <div className="text-center py-8">
                  <AtSign className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                  <p className="text-gray-600">No mentions found</p>
                  <p className="text-sm text-muted-foreground">You'll see @mentions here</p>
                </div>
              ) : (
                filteredMentions.map((mention) => (
                  <div
                    key={mention.id}
                    className={cn(
                      "p-3 rounded-lg border cursor-pointer transition-colors",
                      mention.isRead 
                        ? "bg-muted/50 border-border" 
                        : "bg-blue-50 border-blue-200"
                    )}
                    onClick={() => !mention.isRead && handleMarkAsRead(mention.id)}
                  >
                    <div className="flex items-start gap-3">
                      <div className="relative">
                        <Avatar
                          src={mention.mentioner.avatar}
                          alt={mention.mentioner.name}
                          className="h-8 w-8"
                        />
                        <div className={cn(
                          "absolute -bottom-1 -right-1 w-3 h-3 rounded-full border-2 border-white",
                          getStatusColor(mention.mentioner.status)
                        )} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <p className={cn(
                            "font-medium text-sm",
                            mention.isRead ? "text-gray-700" : "text-gray-900"
                          )}>
                            {mention.mentioner.name} mentioned you
                          </p>
                          {!mention.isRead && (
                            <div className="w-2 h-2 bg-blue-500 rounded-full" />
                          )}
                        </div>
                        
                        <div className="flex items-center gap-2 mb-2">
                          {getContextIcon(mention.contextType)}
                          <span className="text-xs text-gray-600 capitalize">
                            {mention.contextType}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {formatTimeAgo(mention.createdAt)}
                          </span>
                        </div>
                        
                        {mention.content && (
                          <p className="text-sm text-gray-600 bg-card p-2 rounded border">
                            {mention.content}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          ) : activeTab === 'users' ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between mb-4">
                <h4 className="font-medium">Available Users</h4>
                <Button
                  size="sm"
                  onClick={() => setShowMentionPicker(true)}
                >
                  <AtSign className="h-4 w-4 mr-2" />
                  Mention Someone
                </Button>
              </div>
              
              {filteredUsers.length === 0 ? (
                <div className="text-center py-8">
                  <Users className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                  <p className="text-gray-600">No users found</p>
                </div>
              ) : (
                filteredUsers.map((user) => (
                  <div key={user.id} className="flex items-center gap-3 p-3 hover:bg-muted/50 rounded-lg transition-colors">
                    <div className="relative">
                      <Avatar
                        src={user.avatar}
                        alt={user.name}
                        className="h-10 w-10"
                      />
                      <div className={cn(
                        "absolute -bottom-1 -right-1 w-3 h-3 rounded-full border-2 border-white",
                        getStatusColor(user.status)
                      )} />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <p className="font-medium text-sm">{user.name}</p>
                        {user.role && (
                          <Badge variant="outline" className="text-xs">
                            {user.role}
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs text-gray-600">{user.email}</p>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleMentionUser(user)}
                    >
                      <AtSign className="h-4 w-4" />
                    </Button>
                  </div>
                ))
              )}
            </div>
          ) : (
            <div className="space-y-6">
              <h4 className="font-medium">Mention Settings</h4>
              
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-sm">Mention Notifications</p>
                    <p className="text-xs text-gray-600">Receive notifications when mentioned</p>
                  </div>
                  <Button
                    variant={mentionSettings.mentionNotifications ? "default" : "outline"}
                    size="sm"
                    onClick={() => handleSettingChange('mentionNotifications', !mentionSettings.mentionNotifications)}
                  >
                    {mentionSettings.mentionNotifications ? <Bell className="h-4 w-4" /> : <BellOff className="h-4 w-4" />}
                  </Button>
                </div>
                
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-sm">Sound Notifications</p>
                    <p className="text-xs text-gray-600">Play sound for mentions</p>
                  </div>
                  <Button
                    variant={mentionSettings.mentionSoundEnabled ? "default" : "outline"}
                    size="sm"
                    onClick={() => handleSettingChange('mentionSoundEnabled', !mentionSettings.mentionSoundEnabled)}
                  >
                    {mentionSettings.mentionSoundEnabled ? <Check className="h-4 w-4" /> : <X className="h-4 w-4" />}
                  </Button>
                </div>
                
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-sm">Email Notifications</p>
                    <p className="text-xs text-gray-600">Send email for mentions</p>
                  </div>
                  <Button
                    variant={mentionSettings.mentionEmailEnabled ? "default" : "outline"}
                    size="sm"
                    onClick={() => handleSettingChange('mentionEmailEnabled', !mentionSettings.mentionEmailEnabled)}
                  >
                    {mentionSettings.mentionEmailEnabled ? <Check className="h-4 w-4" /> : <X className="h-4 w-4" />}
                  </Button>
                </div>
                
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-sm">Push Notifications</p>
                    <p className="text-xs text-gray-600">Send push notifications for mentions</p>
                  </div>
                  <Button
                    variant={mentionSettings.mentionPushEnabled ? "default" : "outline"}
                    size="sm"
                    onClick={() => handleSettingChange('mentionPushEnabled', !mentionSettings.mentionPushEnabled)}
                  >
                    {mentionSettings.mentionPushEnabled ? <Check className="h-4 w-4" /> : <X className="h-4 w-4" />}
                  </Button>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Mention Picker Modal */}
      {showMentionPicker && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/50">
          <div className="w-full max-w-md bg-card rounded-lg shadow-lg">
            <div className="p-6">
              <h3 className="text-lg font-semibold mb-4">Mention User</h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Message</label>
                  <Input
                    ref={mentionInputRef}
                    value={mentionQuery}
                    onChange={(e) => setMentionQuery(e.target.value)}
                    placeholder="Type your message..."
                    className="mb-3"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium mb-2">Select User</label>
                  <div className="max-h-48 overflow-y-auto space-y-2">
                    {users.map((user) => (
                      <div
                        key={user.id}
                        className="flex items-center gap-3 p-2 hover:bg-muted/50 rounded cursor-pointer"
                        onClick={() => handleMentionUser(user)}
                      >
                        <Avatar
                          src={user.avatar}
                          alt={user.name}
                          className="h-8 w-8"
                        />
                        <div className="flex-1">
                          <p className="font-medium text-sm">{user.name}</p>
                          <p className="text-xs text-gray-600">{user.email}</p>
                        </div>
                        <Badge variant="outline" className="text-xs">
                          {user.role}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex gap-2 mt-6">
                <Button
                  onClick={() => setShowMentionPicker(false)}
                  variant="outline"
                  className="flex-1"
                >
                  Cancel
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
