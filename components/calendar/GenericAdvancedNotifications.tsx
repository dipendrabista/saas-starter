/**
 * Advanced Notifications & Communication Component
 * 
 * Comprehensive notification system with multi-channel support
 */

'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { Badge } from '@/components/common/Badge';
import { Input } from '@/components/common/Input';
import { 
  Bell,
  Mail,
  MessageSquare,
  Phone,
  Smartphone,
  Send,
  Settings,
  Plus,
  Edit,
  Trash2,
  Save,
  X,
  Clock,
  User,
  Users,
  AlertCircle,
  CheckCircle,
  Info,
  FileText,
  Image,
  Paperclip,
  Calendar,
  Target,
  TrendingUp,
  BarChart3,
  Filter,
  Search,
  Download,
  Upload,
  Copy,
  Star,
  Flag,
  Timer,
  Zap,
  MoreVertical,
  ChevronDown,
  ChevronRight,
  Eye,
  EyeOff,
  Lock,
  Unlock,
  Share2,
  Archive,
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
  ChevronUp,
  MoreHorizontal,
  Volume2,
  VolumeX,
  Wifi,
  WifiOff,
  Globe,
  Shield,
  Database,
  Cloud,
  Activity,
  PieChart,
  LineChart,
  TrendingDown,
  AlertTriangle,
  CheckSquare,
  Square,
  Play,
  Pause,
  Stop,
  SkipForward,
  SkipBack,
  Repeat,
  Shuffle,
  Volume1,
  Mic,
  MicOff,
  Video,
  VideoOff,
  Camera,
  CameraOff,
  Headphones,
  Speaker,
  Radio,
  Tv,
  Monitor,
  Tablet,
  Laptop,
  Desktop,
  Server,
  Router,
  HardDrive,
  Cpu,
  MemoryStick,
  Battery,
  BatteryLow,
  Power,
  PowerOff,
  Plug,
  Unplug,
  Zap as ZapIcon,
  Flash,
  Lightbulb,
  Sun,
  Moon,
  CloudRain,
  CloudSnow,
  CloudLightning,
  Wind,
  Thermometer,
  Droplets,
  Gauge,
  BarChart,
  LineChart as LineChartIcon,
  PieChart as PieChartIcon,
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
  Activity as ActivityIcon,
  Pulse,
  Heart,
  HeartHandshake,
  HandHeart,
  Handshake,
  UserCheck,
  UserPlus,
  UserMinus,
  UserX,
  UserCog,
  UserCrown,
  Crown,
  Award,
  Medal,
  Trophy,
  Gift,
  Present,
  PartyPopper,
  Confetti,
  Sparkles,
  Star as StarIcon,
  Heart as HeartIcon,
  ThumbsUp,
  ThumbsDown,
  Smile,
  Frown,
  Meh,
  Laugh,
  Angry,
  Sad,
  Surprised,
  Wink,
  Kiss,
  Hug,
  Hand,
  HandMiddleFinger,
  Peace,
  Victory,
  OkHand,
  PointUp,
  PointDown,
  PointLeft,
  PointRight,
  BackhandIndexPointingUp,
  BackhandIndexPointingDown,
  BackhandIndexPointingLeft,
  BackhandIndexPointingRight,
  IndexPointingUp,
  IndexPointingDown,
  IndexPointingLeft,
  IndexPointingRight,
  ThumbUp,
  ThumbDown,
  Clap,
  OpenHands,
  RaisedHands,
  FoldedHands,
  Handshake as HandshakeIcon,
  HandHeart as HandHeartIcon,
  HeartHandshake as HeartHandshakeIcon,
  HandMiddleFinger as HandMiddleFingerIcon,
  Peace as PeaceIcon,
  Victory as VictoryIcon,
  OkHand as OkHandIcon,
  PointUp as PointUpIcon,
  PointDown as PointDownIcon,
  PointLeft as PointLeftIcon,
  PointRight as PointRightIcon,
  BackhandIndexPointingUp as BackhandIndexPointingUpIcon,
  BackhandIndexPointingDown as BackhandIndexPointingDownIcon,
  BackhandIndexPointingLeft as BackhandIndexPointingLeftIcon,
  BackhandIndexPointingRight as BackhandIndexPointingRightIcon,
  IndexPointingUp as IndexPointingUpIcon,
  IndexPointingDown as IndexPointingDownIcon,
  IndexPointingLeft as IndexPointingLeftIcon,
  IndexPointingRight as IndexPointingRightIcon,
  ThumbUp as ThumbUpIcon,
  ThumbDown as ThumbDownIcon,
  Clap as ClapIcon,
  OpenHands as OpenHandsIcon,
  RaisedHands as RaisedHandsIcon,
  FoldedHands as FoldedHandsIcon
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface NotificationChannel {
  id: string;
  name: string;
  type: 'email' | 'sms' | 'push' | 'in_app' | 'webhook' | 'slack' | 'teams' | 'discord';
  icon: React.ComponentType<any>;
  isEnabled: boolean;
  isConfigured: boolean;
  settings: Record<string, any>;
  deliveryRate: number; // percentage
  lastUsed?: Date;
  createdAt: Date;
  updatedAt: Date;
}

interface NotificationTemplate {
  id: string;
  name: string;
  description: string;
  category: string;
  subject?: string;
  content: string;
  channels: string[]; // channel IDs
  variables: Array<{
    name: string;
    type: 'string' | 'number' | 'date' | 'boolean' | 'array';
    required: boolean;
    defaultValue?: any;
    description: string;
  }>;
  isActive: boolean;
  usageCount: number;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
}

interface NotificationRule {
  id: string;
  name: string;
  description: string;
  eventType: string;
  conditions: Array<{
    field: string;
    operator: 'equals' | 'not_equals' | 'contains' | 'not_contains' | 'greater_than' | 'less_than' | 'in' | 'not_in';
    value: any;
  }>;
  actions: Array<{
    type: 'send_notification' | 'delay' | 'escalate' | 'skip';
    channelId?: string;
    templateId?: string;
    delayMinutes?: number;
    escalationLevel?: number;
  }>;
  isActive: boolean;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  executionOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error' | 'reminder' | 'update' | 'announcement';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  channels: string[]; // channel IDs
  recipients: Array<{
    userId: string;
    email?: string;
    phone?: string;
    name: string;
  }>;
  status: 'pending' | 'sent' | 'delivered' | 'failed' | 'cancelled';
  deliveryStatus: Record<string, {
    channelId: string;
    status: 'pending' | 'sent' | 'delivered' | 'failed';
    sentAt?: Date;
    deliveredAt?: Date;
    error?: string;
  }>;
  scheduledFor?: Date;
  sentAt?: Date;
  deliveredAt?: Date;
  readAt?: Date;
  templateId?: string;
  variables?: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
}

interface NotificationSettings {
  userId: string;
  channels: Record<string, boolean>;
  categories: Record<string, boolean>;
  quietHours: {
    enabled: boolean;
    startTime: string;
    endTime: string;
    timezone: string;
  };
  frequency: 'immediate' | 'digest' | 'weekly' | 'never';
  digestSchedule: {
    enabled: boolean;
    time: string;
    frequency: 'daily' | 'weekly';
  };
  escalationRules: {
    enabled: boolean;
    maxAttempts: number;
    delayMinutes: number;
  };
}

interface GenericAdvancedNotificationsProps {
  notifications: Notification[];
  templates: NotificationTemplate[];
  channels: NotificationChannel[];
  rules: NotificationRule[];
  settings: NotificationSettings[];
  onCreateNotification: (notification: Omit<Notification, 'id' | 'createdAt' | 'updatedAt'>) => void;
  onUpdateNotification: (notificationId: string, updates: Partial<Notification>) => void;
  onDeleteNotification: (notificationId: string) => void;
  onCreateTemplate: (template: Omit<NotificationTemplate, 'id' | 'createdAt' | 'updatedAt' | 'usageCount'>) => void;
  onUpdateTemplate: (templateId: string, updates: Partial<NotificationTemplate>) => void;
  onDeleteTemplate: (templateId: string) => void;
  onCreateRule: (rule: Omit<NotificationRule, 'id' | 'createdAt' | 'updatedAt'>) => void;
  onUpdateRule: (ruleId: string, updates: Partial<NotificationRule>) => void;
  onDeleteRule: (ruleId: string) => void;
  onUpdateChannelSettings: (channelId: string, settings: Record<string, any>) => void;
  onTestChannel: (channelId: string) => Promise<void>;
  onSendBulkNotification?: (notification: Omit<Notification, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  onScheduleNotification?: (notificationId: string, scheduledFor: Date) => Promise<void>;
  onCancelNotification?: (notificationId: string) => Promise<void>;
  onRetryNotification?: (notificationId: string) => Promise<void>;
  className?: string;
  theme?: 'default' | 'minimal' | 'modern' | 'dark';
  size?: 'sm' | 'md' | 'lg';
  enableTemplates?: boolean;
  enableRules?: boolean;
  enableChannels?: boolean;
  enableBulkOperations?: boolean;
  enableScheduling?: boolean;
  enableEscalation?: boolean;
  enableAnalytics?: boolean;
  enableUserSettings?: boolean;
}

export default function GenericAdvancedNotifications({
  notifications = [],
  templates = [],
  channels = [],
  rules = [],
  settings = [],
  onCreateNotification,
  onUpdateNotification,
  onDeleteNotification,
  onCreateTemplate,
  onUpdateTemplate,
  onDeleteTemplate,
  onCreateRule,
  onUpdateRule,
  onDeleteRule,
  onUpdateChannelSettings,
  onTestChannel,
  onSendBulkNotification,
  onScheduleNotification,
  onCancelNotification,
  onRetryNotification,
  className = '',
  theme = 'default',
  size = 'md',
  enableTemplates = true,
  enableRules = true,
  enableChannels = true,
  enableBulkOperations = true,
  enableScheduling = true,
  enableEscalation = true,
  enableAnalytics = true,
  enableUserSettings = true
}: GenericAdvancedNotificationsProps) {
  const [activeTab, setActiveTab] = useState<'notifications' | 'templates' | 'channels' | 'rules' | 'analytics' | 'settings'>('notifications');
  const [selectedNotification, setSelectedNotification] = useState<Notification | null>(null);
  const [selectedTemplate, setSelectedTemplate] = useState<NotificationTemplate | null>(null);
  const [selectedChannel, setSelectedChannel] = useState<NotificationChannel | null>(null);
  const [selectedRule, setSelectedRule] = useState<NotificationRule | null>(null);
  const [showNotificationForm, setShowNotificationForm] = useState(false);
  const [showTemplateForm, setShowTemplateForm] = useState(false);
  const [showChannelForm, setShowChannelForm] = useState(false);
  const [showRuleForm, setShowRuleForm] = useState(false);
  const [isEditingNotification, setIsEditingNotification] = useState(false);
  const [isEditingTemplate, setIsEditingTemplate] = useState(false);
  const [isEditingChannel, setIsEditingChannel] = useState(false);
  const [isEditingRule, setIsEditingRule] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');

  // Form states
  const [notificationForm, setNotificationForm] = useState<Partial<Notification>>({
    title: '',
    message: '',
    type: 'info',
    priority: 'medium',
    channels: [],
    recipients: [],
    scheduledFor: undefined
  });

  const [templateForm, setTemplateForm] = useState<Partial<NotificationTemplate>>({
    name: '',
    description: '',
    category: '',
    subject: '',
    content: '',
    channels: [],
    variables: [],
    isActive: true
  });

  const [channelForm, setChannelForm] = useState<Partial<NotificationChannel>>({
    name: '',
    type: 'email',
    isEnabled: true,
    settings: {}
  });

  const [ruleForm, setRuleForm] = useState<Partial<NotificationRule>>({
    name: '',
    description: '',
    eventType: '',
    conditions: [],
    actions: [],
    isActive: true,
    priority: 'medium',
    executionOrder: 1
  });

  // Filter notifications
  const filteredNotifications = notifications.filter(notification => {
    const matchesSearch = notification.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         notification.message.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || notification.status === statusFilter;
    const matchesType = typeFilter === 'all' || notification.type === typeFilter;
    const matchesPriority = priorityFilter === 'all' || notification.priority === priorityFilter;
    return matchesSearch && matchesStatus && matchesType && matchesPriority;
  });

  // Filter templates
  const filteredTemplates = templates.filter(template => {
    const matchesSearch = template.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         template.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         template.category.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSearch;
  });

  // Utility functions
  const getTypeColor = (type: string) => {
    switch (type) {
      case 'success': return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400';
      case 'warning': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400';
      case 'error': return 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400';
      case 'info': return 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400';
      case 'reminder': return 'bg-purple-100 text-purple-800 dark:bg-purple-900/20 dark:text-purple-400';
      case 'update': return 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/20 dark:text-indigo-400';
      case 'announcement': return 'bg-pink-100 text-pink-800 dark:bg-pink-900/20 dark:text-pink-400';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400';
      case 'high': return 'bg-orange-100 text-orange-800 dark:bg-orange-900/20 dark:text-orange-400';
      case 'medium': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400';
      case 'low': return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'delivered': return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400';
      case 'sent': return 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400';
      case 'pending': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400';
      case 'failed': return 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400';
      case 'cancelled': return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400';
    }
  };

  const getChannelIcon = (type: string) => {
    switch (type) {
      case 'email': return Mail;
      case 'sms': return Phone;
      case 'push': return Smartphone;
      case 'in_app': return Bell;
      case 'webhook': return Globe;
      case 'slack': return MessageSquare;
      case 'teams': return Users;
      case 'discord': return MessageSquare;
      default: return Bell;
    }
  };

  const getAnalyticsStats = () => {
    const totalNotifications = notifications.length;
    const sentNotifications = notifications.filter(n => n.status === 'sent' || n.status === 'delivered').length;
    const failedNotifications = notifications.filter(n => n.status === 'failed').length;
    const pendingNotifications = notifications.filter(n => n.status === 'pending').length;
    const totalTemplates = templates.length;
    const activeTemplates = templates.filter(t => t.isActive).length;
    const totalChannels = channels.length;
    const activeChannels = channels.filter(c => c.isEnabled).length;
    const totalRules = rules.length;
    const activeRules = rules.filter(r => r.isActive).length;

    return {
      totalNotifications,
      sentNotifications,
      failedNotifications,
      pendingNotifications,
      totalTemplates,
      activeTemplates,
      totalChannels,
      activeChannels,
      totalRules,
      activeRules,
      deliveryRate: totalNotifications > 0 ? (sentNotifications / totalNotifications) * 100 : 0,
      failureRate: totalNotifications > 0 ? (failedNotifications / totalNotifications) * 100 : 0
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
            <Bell className="w-6 h-6 text-blue-600" />
            <h2 className="text-xl font-semibold text-gray-900">Advanced Notifications</h2>
          </div>
          
          <div className="flex items-center space-x-2">
            {enableBulkOperations && onSendBulkNotification && (
              <Button size="sm" variant="outline">
                <Users className="w-4 h-4 mr-2" />
                Bulk Send
              </Button>
            )}
            {enableTemplates && (
              <Button
                size="sm"
                variant="outline"
                onClick={() => setShowTemplateForm(true)}
              >
                <Plus className="w-4 h-4 mr-2" />
                New Template
              </Button>
            )}
            <Button
              size="sm"
              onClick={() => setShowNotificationForm(true)}
            >
              <Plus className="w-4 h-4 mr-2" />
              New Notification
            </Button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">{stats.totalNotifications}</div>
            <div className="text-sm text-gray-500">Total Notifications</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">{stats.sentNotifications}</div>
            <div className="text-sm text-gray-500">Sent</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-red-600">{stats.failedNotifications}</div>
            <div className="text-sm text-gray-500">Failed</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-yellow-600">{stats.pendingNotifications}</div>
            <div className="text-sm text-gray-500">Pending</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-purple-600">{stats.totalTemplates}</div>
            <div className="text-sm text-gray-500">Templates</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-orange-600">{stats.deliveryRate.toFixed(1)}%</div>
            <div className="text-sm text-gray-500">Delivery Rate</div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <div className="flex space-x-8 px-4">
          {[
            { id: 'notifications', label: 'Notifications', icon: Bell },
            { id: 'templates', label: 'Templates', icon: Copy },
            { id: 'channels', label: 'Channels', icon: Settings },
            { id: 'rules', label: 'Rules', icon: Zap },
            { id: 'analytics', label: 'Analytics', icon: BarChart3 },
            { id: 'settings', label: 'Settings', icon: Settings }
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
        {activeTab === 'notifications' && (
          <div className="p-4">
            {/* Filters */}
            <div className="flex items-center space-x-4 mb-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <Input
                    placeholder="Search notifications..."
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
                <option value="sent">Sent</option>
                <option value="delivered">Delivered</option>
                <option value="failed">Failed</option>
                <option value="cancelled">Cancelled</option>
              </select>

              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="p-2 border border-gray-200 rounded-md bg-white text-gray-900"
              >
                <option value="all">All Types</option>
                <option value="info">Info</option>
                <option value="success">Success</option>
                <option value="warning">Warning</option>
                <option value="error">Error</option>
                <option value="reminder">Reminder</option>
                <option value="update">Update</option>
                <option value="announcement">Announcement</option>
              </select>

              <select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                className="p-2 border border-gray-200 rounded-md bg-white text-gray-900"
              >
                <option value="all">All Priorities</option>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
            </div>

            {/* Notifications List */}
            <div className="space-y-4">
              {filteredNotifications.map(notification => (
                <Card key={notification.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <Bell className="w-6 h-6 text-blue-600" />
                        <div>
                          <h3 className="font-medium text-gray-900">{notification.title}</h3>
                          <p className="text-sm text-gray-500">{notification.message}</p>
                          <div className="flex items-center space-x-2 mt-1">
                            <Badge className={getTypeColor(notification.type)}>
                              {notification.type}
                            </Badge>
                            <Badge className={getPriorityColor(notification.priority)}>
                              {notification.priority}
                            </Badge>
                            <Badge className={getStatusColor(notification.status)}>
                              {notification.status}
                            </Badge>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        <div className="text-right">
                          <div className="text-sm text-gray-500">
                            {notification.recipients.length} recipients
                          </div>
                          <div className="text-sm text-gray-500">
                            {notification.channels.length} channels
                          </div>
                          {notification.sentAt && (
                            <div className="text-xs text-gray-400">
                              Sent: {notification.sentAt.toLocaleString()}
                            </div>
                          )}
                        </div>
                        
                        <div className="flex items-center space-x-1">
                          {notification.status === 'failed' && onRetryNotification && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => onRetryNotification(notification.id)}
                            >
                              <RefreshCw className="w-4 h-4" />
                            </Button>
                          )}
                          {notification.status === 'pending' && onCancelNotification && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => onCancelNotification(notification.id)}
                            >
                              <X className="w-4 h-4" />
                            </Button>
                          )}
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setSelectedNotification(notification);
                              setIsEditingNotification(true);
                              setNotificationForm(notification);
                              setShowNotificationForm(true);
                            }}
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => onDeleteNotification(notification.id)}
                          >
                            <Trash2 className="w-4 h-4" />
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

        {activeTab === 'templates' && (
          <div className="p-4">
            {/* Filters */}
            <div className="flex items-center space-x-4 mb-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <Input
                    placeholder="Search templates..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
            </div>

            {/* Templates List */}
            <div className="space-y-4">
              {filteredTemplates.map(template => (
                <Card key={template.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <Copy className="w-6 h-6 text-blue-600" />
                        <div>
                          <h3 className="font-medium text-gray-900">{template.name}</h3>
                          <p className="text-sm text-gray-500">{template.description}</p>
                          <p className="text-xs text-blue-600">{template.category}</p>
                          <div className="flex items-center space-x-2 mt-1">
                            <Badge variant="outline">
                              {template.variables.length} variables
                            </Badge>
                            <Badge variant="outline">
                              {template.channels.length} channels
                            </Badge>
                            <Badge variant="outline">
                              Used {template.usageCount} times
                            </Badge>
                            {template.isActive && (
                              <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                                Active
                              </Badge>
                            )}
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        <Button
                          size="sm"
                          onClick={() => {
                            // Create notification from template
                            const notification: Omit<Notification, 'id' | 'createdAt' | 'updatedAt'> = {
                              title: template.subject || template.name,
                              message: template.content,
                              type: 'info',
                              priority: 'medium',
                              channels: template.channels,
                              recipients: [],
                              status: 'pending',
                              deliveryStatus: {},
                              templateId: template.id
                            };
                            onCreateNotification(notification);
                          }}
                        >
                          Use Template
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setSelectedTemplate(template);
                            setIsEditingTemplate(true);
                            setTemplateForm(template);
                            setShowTemplateForm(true);
                          }}
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => onDeleteTemplate(template.id)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'channels' && (
          <div className="p-4">
            <div className="text-center py-8 text-gray-500">
              <Settings className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>Channel management coming soon</p>
              <p className="text-sm">Configure email, SMS, push, and other notification channels</p>
            </div>
          </div>
        )}

        {activeTab === 'rules' && (
          <div className="p-4">
            <div className="text-center py-8 text-gray-500">
              <Zap className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>Notification rules coming soon</p>
              <p className="text-sm">Set up automated notification triggers and escalation rules</p>
            </div>
          </div>
        )}

        {activeTab === 'analytics' && (
          <div className="p-4">
            <div className="text-center py-8 text-gray-500">
              <BarChart3 className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>Analytics dashboard coming soon</p>
              <p className="text-sm">Track notification performance and delivery metrics</p>
            </div>
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="p-4">
            <div className="text-center py-8 text-gray-500">
              <Settings className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>User settings coming soon</p>
              <p className="text-sm">Configure notification preferences and quiet hours</p>
            </div>
          </div>
        )}
      </div>

      {/* Notification Form Modal */}
      {showNotificationForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-lg">
            <CardHeader>
              <CardTitle>{isEditingNotification ? 'Edit Notification' : 'Create New Notification'}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-700">Title</label>
                <Input
                  value={notificationForm.title}
                  onChange={(e) => setNotificationForm(prev => ({ ...prev, title: e.target.value }))}
                  placeholder="Enter notification title"
                />
              </div>
              
              <div>
                <label className="text-sm font-medium text-gray-700">Message</label>
                <textarea
                  value={notificationForm.message}
                  onChange={(e) => setNotificationForm(prev => ({ ...prev, message: e.target.value }))}
                  className="w-full p-2 border border-gray-200 rounded-md bg-white text-gray-900 resize-none"
                  rows={3}
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-700">Type</label>
                  <select
                    value={notificationForm.type}
                    onChange={(e) => setNotificationForm(prev => ({ ...prev, type: e.target.value as any }))}
                    className="w-full p-2 border border-gray-200 rounded-md bg-white text-gray-900"
                  >
                    <option value="info">Info</option>
                    <option value="success">Success</option>
                    <option value="warning">Warning</option>
                    <option value="error">Error</option>
                    <option value="reminder">Reminder</option>
                    <option value="update">Update</option>
                    <option value="announcement">Announcement</option>
                  </select>
                </div>
                
                <div>
                  <label className="text-sm font-medium text-gray-700">Priority</label>
                  <select
                    value={notificationForm.priority}
                    onChange={(e) => setNotificationForm(prev => ({ ...prev, priority: e.target.value as any }))}
                    className="w-full p-2 border border-gray-200 rounded-md bg-white text-gray-900"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="urgent">Urgent</option>
                  </select>
                </div>
              </div>
              
              <div className="flex justify-end space-x-2">
                <Button variant="outline" onClick={() => {
                  setShowNotificationForm(false);
                  setIsEditingNotification(false);
                  setSelectedNotification(null);
                  setNotificationForm({ title: '', message: '', type: 'info', priority: 'medium', channels: [], recipients: [], scheduledFor: undefined });
                }}>
                  Cancel
                </Button>
                <Button onClick={() => {
                  if (notificationForm.title && notificationForm.message) {
                    if (isEditingNotification && selectedNotification) {
                      onUpdateNotification(selectedNotification.id, notificationForm);
                    } else {
                      const notification: Omit<Notification, 'id' | 'createdAt' | 'updatedAt'> = {
                        title: notificationForm.title,
                        message: notificationForm.message,
                        type: notificationForm.type || 'info',
                        priority: notificationForm.priority || 'medium',
                        channels: notificationForm.channels || [],
                        recipients: notificationForm.recipients || [],
                        status: 'pending',
                        deliveryStatus: {},
                        scheduledFor: notificationForm.scheduledFor
                      };
                      onCreateNotification(notification);
                    }
                    setShowNotificationForm(false);
                    setIsEditingNotification(false);
                    setSelectedNotification(null);
                    setNotificationForm({ title: '', message: '', type: 'info', priority: 'medium', channels: [], recipients: [], scheduledFor: undefined });
                  }
                }}>
                  <Save className="w-4 h-4 mr-2" />
                  {isEditingNotification ? 'Update Notification' : 'Create Notification'}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Template Form Modal */}
      {showTemplateForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-lg">
            <CardHeader>
              <CardTitle>{isEditingTemplate ? 'Edit Template' : 'Create New Template'}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-700">Template Name</label>
                <Input
                  value={templateForm.name}
                  onChange={(e) => setTemplateForm(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="Enter template name"
                />
              </div>
              
              <div>
                <label className="text-sm font-medium text-gray-700">Description</label>
                <textarea
                  value={templateForm.description}
                  onChange={(e) => setTemplateForm(prev => ({ ...prev, description: e.target.value }))}
                  className="w-full p-2 border border-gray-200 rounded-md bg-white text-gray-900 resize-none"
                  rows={2}
                />
              </div>
              
              <div>
                <label className="text-sm font-medium text-gray-700">Category</label>
                <Input
                  value={templateForm.category}
                  onChange={(e) => setTemplateForm(prev => ({ ...prev, category: e.target.value }))}
                  placeholder="Enter category"
                />
              </div>
              
              <div>
                <label className="text-sm font-medium text-gray-700">Subject</label>
                <Input
                  value={templateForm.subject}
                  onChange={(e) => setTemplateForm(prev => ({ ...prev, subject: e.target.value }))}
                  placeholder="Enter email subject"
                />
              </div>
              
              <div>
                <label className="text-sm font-medium text-gray-700">Content</label>
                <textarea
                  value={templateForm.content}
                  onChange={(e) => setTemplateForm(prev => ({ ...prev, content: e.target.value }))}
                  className="w-full p-2 border border-gray-200 rounded-md bg-white text-gray-900 resize-none"
                  rows={4}
                />
              </div>
              
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={templateForm.isActive}
                  onChange={(e) => setTemplateForm(prev => ({ ...prev, isActive: e.target.checked }))}
                  className="rounded border-gray-200"
                />
                <label className="text-sm text-gray-700">Active Template</label>
              </div>
              
              <div className="flex justify-end space-x-2">
                <Button variant="outline" onClick={() => {
                  setShowTemplateForm(false);
                  setIsEditingTemplate(false);
                  setSelectedTemplate(null);
                  setTemplateForm({ name: '', description: '', category: '', subject: '', content: '', channels: [], variables: [], isActive: true });
                }}>
                  Cancel
                </Button>
                <Button onClick={() => {
                  if (templateForm.name && templateForm.content) {
                    if (isEditingTemplate && selectedTemplate) {
                      onUpdateTemplate(selectedTemplate.id, templateForm);
                    } else {
                      const template: Omit<NotificationTemplate, 'id' | 'createdAt' | 'updatedAt' | 'usageCount'> = {
                        name: templateForm.name,
                        description: templateForm.description,
                        category: templateForm.category,
                        subject: templateForm.subject,
                        content: templateForm.content,
                        channels: templateForm.channels || [],
                        variables: templateForm.variables || [],
                        isActive: templateForm.isActive || true,
                        createdBy: ''
                      };
                      onCreateTemplate(template);
                    }
                    setShowTemplateForm(false);
                    setIsEditingTemplate(false);
                    setSelectedTemplate(null);
                    setTemplateForm({ name: '', description: '', category: '', subject: '', content: '', channels: [], variables: [], isActive: true });
                  }
                }}>
                  <Save className="w-4 h-4 mr-2" />
                  {isEditingTemplate ? 'Update Template' : 'Create Template'}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
