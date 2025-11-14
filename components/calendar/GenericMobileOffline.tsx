/**
 * Mobile & Offline Features Component
 * 
 * Progressive Web App with offline capabilities and mobile optimization
 */

'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { Badge } from '@/components/common/Badge';
import { Input } from '@/components/common/Input';
import { 
  Smartphone,
  Tablet,
  Laptop,
  Desktop,
  Monitor,
  Wifi,
  WifiOff,
  Download,
  Upload,
  Sync,
  RefreshCw,
  Cloud,
  CloudOff,
  Database,
  HardDrive,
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
  Calendar,
  Target,
  TrendingUp,
  BarChart3,
  Filter,
  Search,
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
  Archive,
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
  Globe,
  Shield,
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
  Server,
  Router,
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
  FoldedHands as FoldedHandsIcon,
  MapPin,
  Link,
  ExternalLink,
  Mail,
  Phone,
  MessageCircle,
  Send,
  Paperclip,
  Image,
  File,
  Folder,
  FolderOpen,
  BookOpen,
  Book,
  Bookmark,
  BookmarkCheck,
  Tag,
  Tags,
  Hash,
  AtSign,
  Percent,
  DollarSign,
  Euro,
  PoundSterling,
  Yen,
  Rupee,
  Bitcoin,
  CreditCard,
  Wallet,
  Banknote,
  Coins,
  Receipt,
  ShoppingCart,
  ShoppingBag,
  Package,
  Truck,
  Plane,
  Car,
  Bike,
  Bus,
  Train,
  Ship,
  Anchor,
  Compass,
  Map,
  Navigation,
  Route,
  Flag as FlagIcon,
  Home,
  Building,
  Building2,
  Factory,
  Warehouse,
  Store,
  Shop,
  ShoppingBasket,
  ShoppingCart as ShoppingCartIcon,
  ShoppingBag as ShoppingBagIcon,
  Package as PackageIcon,
  Truck as TruckIcon,
  Plane as PlaneIcon,
  Car as CarIcon,
  Bike as BikeIcon,
  Bus as BusIcon,
  Train as TrainIcon,
  Ship as ShipIcon,
  Anchor as AnchorIcon,
  Compass as CompassIcon,
  Map as MapIcon,
  Navigation as NavigationIcon,
  Route as RouteIcon,
  Flag as FlagIcon2,
  Home as HomeIcon,
  Building as BuildingIcon,
  Building2 as Building2Icon,
  Factory as FactoryIcon,
  Warehouse as WarehouseIcon,
  Store as StoreIcon,
  Shop as ShopIcon
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface OfflineEvent {
  id: string;
  title: string;
  description?: string;
  startTime: Date;
  endTime: Date;
  location?: string;
  attendees: string[];
  isSynced: boolean;
  lastModified: Date;
  syncStatus: 'pending' | 'syncing' | 'synced' | 'failed';
  syncError?: string;
  createdAt: Date;
}

interface SyncQueue {
  id: string;
  eventId: string;
  action: 'create' | 'update' | 'delete';
  data: any;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  retryCount: number;
  maxRetries: number;
  createdAt: Date;
  lastAttempt?: Date;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  error?: string;
}

interface DeviceInfo {
  id: string;
  name: string;
  type: 'mobile' | 'tablet' | 'desktop' | 'unknown';
  platform: 'ios' | 'android' | 'windows' | 'macos' | 'linux' | 'unknown';
  userAgent: string;
  screenSize: {
    width: number;
    height: number;
  };
  isOnline: boolean;
  lastSeen: Date;
  batteryLevel?: number;
  isCharging?: boolean;
  storageInfo?: {
    total: number;
    used: number;
    available: number;
  };
}

interface PWASettings {
  enableOfflineMode: boolean;
  enablePushNotifications: boolean;
  enableBackgroundSync: boolean;
  enableInstallPrompt: boolean;
  cacheStrategy: 'cache_first' | 'network_first' | 'stale_while_revalidate';
  maxCacheSize: number; // MB
  syncInterval: number; // minutes
  offlineDataRetention: number; // days
  enableAutoSync: boolean;
  enableManualSync: boolean;
  enableConflictResolution: boolean;
}

interface GenericMobileOfflineProps {
  offlineEvents: OfflineEvent[];
  syncQueue: SyncQueue[];
  devices: DeviceInfo[];
  settings: PWASettings;
  onCreateOfflineEvent: (event: Omit<OfflineEvent, 'id' | 'createdAt' | 'lastModified' | 'isSynced' | 'syncStatus'>) => void;
  onUpdateOfflineEvent: (eventId: string, updates: Partial<OfflineEvent>) => void;
  onDeleteOfflineEvent: (eventId: string) => void;
  onSyncEvent: (eventId: string) => Promise<void>;
  onSyncAll: () => Promise<void>;
  onRetrySync: (queueId: string) => Promise<void>;
  onClearSyncQueue: () => void;
  onUpdateSettings: (settings: Partial<PWASettings>) => void;
  onInstallPWA?: () => Promise<void>;
  onUninstallPWA?: () => Promise<void>;
  onRequestNotificationPermission?: () => Promise<boolean>;
  onClearCache?: () => Promise<void>;
  onExportOfflineData?: () => Promise<void>;
  onImportOfflineData?: (file: File) => Promise<void>;
  className?: string;
  theme?: 'default' | 'minimal' | 'modern' | 'dark';
  size?: 'sm' | 'md' | 'lg';
  enableOfflineMode?: boolean;
  enablePushNotifications?: boolean;
  enableBackgroundSync?: boolean;
  enableInstallPrompt?: boolean;
  enableConflictResolution?: boolean;
  enableDeviceManagement?: boolean;
  enableAnalytics?: boolean;
}

export default function GenericMobileOffline({
  offlineEvents = [],
  syncQueue = [],
  devices = [],
  settings,
  onCreateOfflineEvent,
  onUpdateOfflineEvent,
  onDeleteOfflineEvent,
  onSyncEvent,
  onSyncAll,
  onRetrySync,
  onClearSyncQueue,
  onUpdateSettings,
  onInstallPWA,
  onUninstallPWA,
  onRequestNotificationPermission,
  onClearCache,
  onExportOfflineData,
  onImportOfflineData,
  className = '',
  theme = 'default',
  size = 'md',
  enableOfflineMode = true,
  enablePushNotifications = true,
  enableBackgroundSync = true,
  enableInstallPrompt = true,
  enableConflictResolution = true,
  enableDeviceManagement = true,
  enableAnalytics = true
}: GenericMobileOfflineProps) {
  const [activeTab, setActiveTab] = useState<'offline' | 'sync' | 'devices' | 'settings' | 'analytics'>('offline');
  const [selectedEvent, setSelectedEvent] = useState<OfflineEvent | null>(null);
  const [showEventForm, setShowEventForm] = useState(false);
  const [isEditingEvent, setIsEditingEvent] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [isOnline, setIsOnline] = useState(true);
  const [isInstalled, setIsInstalled] = useState(false);
  const [showInstallPrompt, setShowInstallPrompt] = useState(false);
  const [syncProgress, setSyncProgress] = useState(0);
  const [isSyncing, setIsSyncing] = useState(false);

  // Form states
  const [eventForm, setEventForm] = useState<Partial<OfflineEvent>>({
    title: '',
    description: '',
    startTime: new Date(),
    endTime: new Date(Date.now() + 60 * 60 * 1000), // 1 hour from now
    location: '',
    attendees: []
  });

  // Monitor online/offline status
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Check PWA installation status
  useEffect(() => {
    const checkInstallStatus = () => {
      if (window.matchMedia('(display-mode: standalone)').matches) {
        setIsInstalled(true);
      } else {
        setIsInstalled(false);
      }
    };

    checkInstallStatus();
    window.addEventListener('resize', checkInstallStatus);

    return () => {
      window.removeEventListener('resize', checkInstallStatus);
    };
  }, []);

  // Filter events
  const filteredEvents = offlineEvents.filter(event => {
    const matchesSearch = event.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         event.description?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || event.syncStatus === statusFilter;
    return matchesSearch && matchesStatus;
  });

  // Utility functions
  const getSyncStatusColor = (status: string) => {
    switch (status) {
      case 'synced': return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400';
      case 'syncing': return 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400';
      case 'pending': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400';
      case 'failed': return 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400';
    }
  };

  const getDeviceIcon = (type: string) => {
    switch (type) {
      case 'mobile': return Smartphone;
      case 'tablet': return Tablet;
      case 'desktop': return Desktop;
      default: return Monitor;
    }
  };

  const getAnalyticsStats = () => {
    const totalEvents = offlineEvents.length;
    const syncedEvents = offlineEvents.filter(e => e.syncStatus === 'synced').length;
    const pendingEvents = offlineEvents.filter(e => e.syncStatus === 'pending').length;
    const failedEvents = offlineEvents.filter(e => e.syncStatus === 'failed').length;
    const totalDevices = devices.length;
    const onlineDevices = devices.filter(d => d.isOnline).length;
    const totalSyncQueue = syncQueue.length;
    const pendingSync = syncQueue.filter(s => s.status === 'pending').length;

    return {
      totalEvents,
      syncedEvents,
      pendingEvents,
      failedEvents,
      totalDevices,
      onlineDevices,
      totalSyncQueue,
      pendingSync,
      syncRate: totalEvents > 0 ? (syncedEvents / totalEvents) * 100 : 0,
      onlineRate: totalDevices > 0 ? (onlineDevices / totalDevices) * 100 : 0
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
            <Smartphone className="w-6 h-6 text-blue-600" />
            <h2 className="text-xl font-semibold text-gray-900">Mobile & Offline</h2>
            <div className="flex items-center space-x-2">
              {isOnline ? (
                <Wifi className="w-4 h-4 text-green-600" />
              ) : (
                <WifiOff className="w-4 h-4 text-red-600" />
              )}
              <span className={cn(
                'text-sm font-medium',
                isOnline ? 'text-green-600' : 'text-red-600'
              )}>
                {isOnline ? 'Online' : 'Offline'}
              </span>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            {!isInstalled && enableInstallPrompt && onInstallPWA && (
              <Button
                size="sm"
                variant="outline"
                onClick={() => onInstallPWA()}
              >
                <Download className="w-4 h-4 mr-2" />
                Install App
              </Button>
            )}
            {isSyncing ? (
              <Button size="sm" disabled>
                <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                Syncing...
              </Button>
            ) : (
              <Button
                size="sm"
                onClick={async () => {
                  setIsSyncing(true);
                  await onSyncAll();
                  setIsSyncing(false);
                }}
                disabled={!isOnline}
              >
                <Sync className="w-4 h-4 mr-2" />
                Sync All
              </Button>
            )}
            <Button
              size="sm"
              onClick={() => setShowEventForm(true)}
            >
              <Plus className="w-4 h-4 mr-2" />
              New Event
            </Button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">{stats.totalEvents}</div>
            <div className="text-sm text-gray-500">Offline Events</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">{stats.syncedEvents}</div>
            <div className="text-sm text-gray-500">Synced</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-yellow-600">{stats.pendingEvents}</div>
            <div className="text-sm text-gray-500">Pending</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-red-600">{stats.failedEvents}</div>
            <div className="text-sm text-gray-500">Failed</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-purple-600">{stats.totalDevices}</div>
            <div className="text-sm text-gray-500">Devices</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-orange-600">{stats.syncRate.toFixed(1)}%</div>
            <div className="text-sm text-gray-500">Sync Rate</div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <div className="flex space-x-8 px-4">
          {[
            { id: 'offline', label: 'Offline Events', icon: Calendar },
            { id: 'sync', label: 'Sync Queue', icon: Sync },
            { id: 'devices', label: 'Devices', icon: Smartphone },
            { id: 'settings', label: 'Settings', icon: Settings },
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
        {activeTab === 'offline' && (
          <div className="p-4">
            {/* Filters */}
            <div className="flex items-center space-x-4 mb-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <Input
                    placeholder="Search offline events..."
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
                <option value="synced">Synced</option>
                <option value="pending">Pending</option>
                <option value="syncing">Syncing</option>
                <option value="failed">Failed</option>
              </select>
            </div>

            {/* Offline Events List */}
            <div className="space-y-4">
              {filteredEvents.map(event => (
                <Card key={event.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <Calendar className="w-6 h-6 text-blue-600" />
                        <div>
                          <h3 className="font-medium text-gray-900">{event.title}</h3>
                          <p className="text-sm text-gray-500">{event.description}</p>
                          <div className="flex items-center space-x-2 mt-1">
                            <Badge className={getSyncStatusColor(event.syncStatus)}>
                              {event.syncStatus}
                            </Badge>
                            <Badge variant="outline">
                              {event.attendees.length} attendees
                            </Badge>
                            {event.location && (
                              <Badge variant="outline">
                                {event.location}
                              </Badge>
                            )}
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        <div className="text-right">
                          <div className="text-sm text-gray-500">
                            {event.startTime.toLocaleDateString()}
                          </div>
                          <div className="text-sm text-gray-500">
                            {event.startTime.toLocaleTimeString()} - {event.endTime.toLocaleTimeString()}
                          </div>
                          <div className="text-xs text-gray-400">
                            Modified: {event.lastModified.toLocaleString()}
                          </div>
                        </div>
                        
                        <div className="flex items-center space-x-1">
                          {event.syncStatus === 'failed' && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => onSyncEvent(event.id)}
                              disabled={!isOnline}
                            >
                              <RefreshCw className="w-4 h-4" />
                            </Button>
                          )}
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
                            onClick={() => onDeleteOfflineEvent(event.id)}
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

        {activeTab === 'sync' && (
          <div className="p-4">
            <div className="text-center py-8 text-gray-500">
              <Sync className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>Sync queue management coming soon</p>
              <p className="text-sm">Monitor and manage synchronization operations</p>
            </div>
          </div>
        )}

        {activeTab === 'devices' && (
          <div className="p-4">
            <div className="text-center py-8 text-gray-500">
              <Smartphone className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>Device management coming soon</p>
              <p className="text-sm">Track and manage connected devices</p>
            </div>
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="p-4">
            <div className="text-center py-8 text-gray-500">
              <Settings className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>PWA settings coming soon</p>
              <p className="text-sm">Configure offline mode and synchronization settings</p>
            </div>
          </div>
        )}

        {activeTab === 'analytics' && (
          <div className="p-4">
            <div className="text-center py-8 text-gray-500">
              <BarChart3 className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>Offline analytics coming soon</p>
              <p className="text-sm">Track offline usage and sync performance</p>
            </div>
          </div>
        )}
      </div>

      {/* Event Form Modal */}
      {showEventForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-lg">
            <CardHeader>
              <CardTitle>{isEditingEvent ? 'Edit Offline Event' : 'Create New Offline Event'}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-700">Event Title</label>
                <Input
                  value={eventForm.title}
                  onChange={(e) => setEventForm(prev => ({ ...prev, title: e.target.value }))}
                  placeholder="Enter event title"
                />
              </div>
              
              <div>
                <label className="text-sm font-medium text-gray-700">Description</label>
                <textarea
                  value={eventForm.description}
                  onChange={(e) => setEventForm(prev => ({ ...prev, description: e.target.value }))}
                  className="w-full p-2 border border-gray-200 rounded-md bg-white text-gray-900 resize-none"
                  rows={3}
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-700">Start Time</label>
                  <Input
                    type="datetime-local"
                    value={eventForm.startTime?.toISOString().slice(0, 16) || ''}
                    onChange={(e) => setEventForm(prev => ({ ...prev, startTime: new Date(e.target.value) }))}
                  />
                </div>
                
                <div>
                  <label className="text-sm font-medium text-gray-700">End Time</label>
                  <Input
                    type="datetime-local"
                    value={eventForm.endTime?.toISOString().slice(0, 16) || ''}
                    onChange={(e) => setEventForm(prev => ({ ...prev, endTime: new Date(e.target.value) }))}
                  />
                </div>
              </div>
              
              <div>
                <label className="text-sm font-medium text-gray-700">Location</label>
                <Input
                  value={eventForm.location}
                  onChange={(e) => setEventForm(prev => ({ ...prev, location: e.target.value }))}
                  placeholder="Enter location"
                />
              </div>
              
              <div className="flex justify-end space-x-2">
                <Button variant="outline" onClick={() => {
                  setShowEventForm(false);
                  setIsEditingEvent(false);
                  setSelectedEvent(null);
                  setEventForm({ title: '', description: '', startTime: new Date(), endTime: new Date(Date.now() + 60 * 60 * 1000), location: '', attendees: [] });
                }}>
                  Cancel
                </Button>
                <Button onClick={() => {
                  if (eventForm.title && eventForm.startTime && eventForm.endTime) {
                    if (isEditingEvent && selectedEvent) {
                      onUpdateOfflineEvent(selectedEvent.id, eventForm);
                    } else {
                      const event: Omit<OfflineEvent, 'id' | 'createdAt' | 'lastModified' | 'isSynced' | 'syncStatus'> = {
                        title: eventForm.title,
                        description: eventForm.description,
                        startTime: eventForm.startTime,
                        endTime: eventForm.endTime,
                        location: eventForm.location,
                        attendees: eventForm.attendees || []
                      };
                      onCreateOfflineEvent(event);
                    }
                    setShowEventForm(false);
                    setIsEditingEvent(false);
                    setSelectedEvent(null);
                    setEventForm({ title: '', description: '', startTime: new Date(), endTime: new Date(Date.now() + 60 * 60 * 1000), location: '', attendees: [] });
                  }
                }}>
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
