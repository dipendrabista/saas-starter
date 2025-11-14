/**
 * Meeting & Collaboration Features Component
 * 
 * Comprehensive meeting management with video conferencing integration
 */

'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { Badge } from '@/components/common/Badge';
import { Input } from '@/components/common/Input';
import { 
  Video,
  Phone,
  Users,
  Mic,
  MicOff,
  VideoOff,
  Camera,
  CameraOff,
  ScreenShare,
  ScreenShareOff,
  MessageSquare,
  FileText,
  Share2,
  Settings,
  Plus,
  Edit,
  Trash2,
  Save,
  X,
  Clock,
  User,
  AlertCircle,
  CheckCircle,
  Info,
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
  FoldedHands as FoldedHandsIcon,
  MapPin,
  Link,
  ExternalLink,
  Mail,
  Phone as PhoneIcon,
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

interface MeetingParticipant {
  id: string;
  name: string;
  email: string;
  role: 'host' | 'co-host' | 'participant' | 'guest';
  status: 'invited' | 'accepted' | 'declined' | 'tentative' | 'joined' | 'left';
  joinedAt?: Date;
  leftAt?: Date;
  isMuted: boolean;
  isVideoOn: boolean;
  isScreenSharing: boolean;
  avatar?: string;
  connectionQuality: 'excellent' | 'good' | 'fair' | 'poor';
  lastSeen?: Date;
}

interface MeetingRecording {
  id: string;
  meetingId: string;
  fileName: string;
  fileSize: number;
  duration: number; // seconds
  format: 'mp4' | 'webm' | 'mp3' | 'wav';
  quality: 'hd' | 'sd' | 'audio_only';
  startTime: Date;
  endTime: Date;
  url: string;
  thumbnailUrl?: string;
  transcriptUrl?: string;
  isProcessed: boolean;
  createdAt: Date;
}

interface MeetingTranscript {
  id: string;
  meetingId: string;
  speakerId: string;
  speakerName: string;
  text: string;
  timestamp: number; // seconds from start
  confidence: number; // 0-1
  language: string;
  isEdited: boolean;
  createdAt: Date;
}

interface MeetingChat {
  id: string;
  meetingId: string;
  senderId: string;
  senderName: string;
  message: string;
  timestamp: Date;
  isPrivate: boolean;
  recipientId?: string;
  messageType: 'text' | 'file' | 'emoji' | 'reaction';
  attachments?: Array<{
    id: string;
    name: string;
    url: string;
    type: string;
    size: number;
  }>;
  reactions?: Array<{
    emoji: string;
    userId: string;
    userName: string;
    timestamp: Date;
  }>;
}

interface MeetingBreakoutRoom {
  id: string;
  meetingId: string;
  name: string;
  participants: string[]; // participant IDs
  hostId: string;
  isActive: boolean;
  createdAt: Date;
  endedAt?: Date;
}

interface MeetingPoll {
  id: string;
  meetingId: string;
  question: string;
  options: Array<{
    id: string;
    text: string;
    votes: number;
  }>;
  isAnonymous: boolean;
  allowMultipleAnswers: boolean;
  isActive: boolean;
  createdAt: Date;
  endedAt?: Date;
  results?: Array<{
    optionId: string;
    votes: number;
    percentage: number;
  }>;
}

interface MeetingWhiteboard {
  id: string;
  meetingId: string;
  name: string;
  content: string; // JSON string of whiteboard data
  isActive: boolean;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
  participants: string[]; // participant IDs who can edit
}

interface Meeting {
  id: string;
  title: string;
  description?: string;
  startTime: Date;
  endTime: Date;
  duration: number; // minutes
  status: 'scheduled' | 'in_progress' | 'ended' | 'cancelled';
  meetingType: 'video' | 'audio' | 'webinar' | 'breakout';
  meetingUrl: string;
  meetingId: string; // external meeting ID (Zoom, Teams, etc.)
  password?: string;
  waitingRoom: boolean;
  recordingEnabled: boolean;
  chatEnabled: boolean;
  whiteboardEnabled: boolean;
  pollEnabled: boolean;
  breakoutRoomsEnabled: boolean;
  participants: MeetingParticipant[];
  recordings: MeetingRecording[];
  transcripts: MeetingTranscript[];
  chatMessages: MeetingChat[];
  breakoutRooms: MeetingBreakoutRoom[];
  polls: MeetingPoll[];
  whiteboards: MeetingWhiteboard[];
  hostId: string;
  coHosts: string[];
  maxParticipants: number;
  isRecurring: boolean;
  recurringPattern?: {
    frequency: 'daily' | 'weekly' | 'monthly';
    interval: number;
    endDate?: Date;
    daysOfWeek?: number[];
  };
  createdAt: Date;
  updatedAt: Date;
}

interface GenericMeetingCollaborationProps {
  meetings: Meeting[];
  onCreateMeeting: (meeting: Omit<Meeting, 'id' | 'createdAt' | 'updatedAt'>) => void;
  onUpdateMeeting: (meetingId: string, updates: Partial<Meeting>) => void;
  onDeleteMeeting: (meetingId: string) => void;
  onJoinMeeting: (meetingId: string) => Promise<void>;
  onLeaveMeeting: (meetingId: string) => Promise<void>;
  onStartRecording?: (meetingId: string) => Promise<void>;
  onStopRecording?: (meetingId: string) => Promise<void>;
  onSendChatMessage?: (meetingId: string, message: Omit<MeetingChat, 'id' | 'timestamp'>) => Promise<void>;
  onCreatePoll?: (meetingId: string, poll: Omit<MeetingPoll, 'id' | 'createdAt' | 'endedAt'>) => Promise<void>;
  onVotePoll?: (meetingId: string, pollId: string, optionId: string) => Promise<void>;
  onCreateBreakoutRoom?: (meetingId: string, room: Omit<MeetingBreakoutRoom, 'id' | 'createdAt' | 'endedAt'>) => Promise<void>;
  onJoinBreakoutRoom?: (meetingId: string, roomId: string) => Promise<void>;
  onLeaveBreakoutRoom?: (meetingId: string, roomId: string) => Promise<void>;
  onEndBreakoutRoom?: (meetingId: string, roomId: string) => Promise<void>;
  onCreateWhiteboard?: (meetingId: string, whiteboard: Omit<MeetingWhiteboard, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  onUpdateWhiteboard?: (meetingId: string, whiteboardId: string, content: string) => Promise<void>;
  onShareScreen?: (meetingId: string) => Promise<void>;
  onStopScreenShare?: (meetingId: string) => Promise<void>;
  onMuteParticipant?: (meetingId: string, participantId: string) => Promise<void>;
  onUnmuteParticipant?: (meetingId: string, participantId: string) => Promise<void>;
  onEnableVideo?: (meetingId: string, participantId: string) => Promise<void>;
  onDisableVideo?: (meetingId: string, participantId: string) => Promise<void>;
  onRemoveParticipant?: (meetingId: string, participantId: string) => Promise<void>;
  onPromoteToCoHost?: (meetingId: string, participantId: string) => Promise<void>;
  onDemoteFromCoHost?: (meetingId: string, participantId: string) => Promise<void>;
  className?: string;
  theme?: 'default' | 'minimal' | 'modern' | 'dark';
  size?: 'sm' | 'md' | 'lg';
  enableRecording?: boolean;
  enableChat?: boolean;
  enableWhiteboard?: boolean;
  enablePolls?: boolean;
  enableBreakoutRooms?: boolean;
  enableScreenSharing?: boolean;
  enableParticipantManagement?: boolean;
  enableTranscription?: boolean;
  enableAnalytics?: boolean;
}

export default function GenericMeetingCollaboration({
  meetings = [],
  onCreateMeeting,
  onUpdateMeeting,
  onDeleteMeeting,
  onJoinMeeting,
  onLeaveMeeting,
  onStartRecording,
  onStopRecording,
  onSendChatMessage,
  onCreatePoll,
  onVotePoll,
  onCreateBreakoutRoom,
  onJoinBreakoutRoom,
  onLeaveBreakoutRoom,
  onEndBreakoutRoom,
  onCreateWhiteboard,
  onUpdateWhiteboard,
  onShareScreen,
  onStopScreenShare,
  onMuteParticipant,
  onUnmuteParticipant,
  onEnableVideo,
  onDisableVideo,
  onRemoveParticipant,
  onPromoteToCoHost,
  onDemoteFromCoHost,
  className = '',
  theme = 'default',
  size = 'md',
  enableRecording = true,
  enableChat = true,
  enableWhiteboard = true,
  enablePolls = true,
  enableBreakoutRooms = true,
  enableScreenSharing = true,
  enableParticipantManagement = true,
  enableTranscription = true,
  enableAnalytics = true
}: GenericMeetingCollaborationProps) {
  const [activeTab, setActiveTab] = useState<'meetings' | 'live' | 'recordings' | 'analytics'>('meetings');
  const [selectedMeeting, setSelectedMeeting] = useState<Meeting | null>(null);
  const [showMeetingForm, setShowMeetingForm] = useState(false);
  const [isEditingMeeting, setIsEditingMeeting] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [isInMeeting, setIsInMeeting] = useState(false);
  const [currentMeeting, setCurrentMeeting] = useState<Meeting | null>(null);
  const [showChat, setShowChat] = useState(false);
  const [showParticipants, setShowParticipants] = useState(false);
  const [showWhiteboard, setShowWhiteboard] = useState(false);
  const [showPolls, setShowPolls] = useState(false);
  const [showBreakoutRooms, setShowBreakoutRooms] = useState(false);

  // Form states
  const [meetingForm, setMeetingForm] = useState<Partial<Meeting>>({
    title: '',
    description: '',
    startTime: new Date(),
    endTime: new Date(Date.now() + 60 * 60 * 1000), // 1 hour from now
    meetingType: 'video',
    waitingRoom: false,
    recordingEnabled: false,
    chatEnabled: true,
    whiteboardEnabled: false,
    pollEnabled: false,
    breakoutRoomsEnabled: false,
    maxParticipants: 100,
    isRecurring: false
  });

  // Filter meetings
  const filteredMeetings = meetings.filter(meeting => {
    const matchesSearch = meeting.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         meeting.description?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || meeting.status === statusFilter;
    const matchesType = typeFilter === 'all' || meeting.meetingType === typeFilter;
    return matchesSearch && matchesStatus && matchesType;
  });

  // Utility functions
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'in_progress': return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400';
      case 'scheduled': return 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400';
      case 'ended': return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400';
      case 'cancelled': return 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400';
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'video': return 'bg-purple-100 text-purple-800 dark:bg-purple-900/20 dark:text-purple-400';
      case 'audio': return 'bg-orange-100 text-orange-800 dark:bg-orange-900/20 dark:text-orange-400';
      case 'webinar': return 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/20 dark:text-indigo-400';
      case 'breakout': return 'bg-pink-100 text-pink-800 dark:bg-pink-900/20 dark:text-pink-400';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400';
    }
  };

  const getAnalyticsStats = () => {
    const totalMeetings = meetings.length;
    const scheduledMeetings = meetings.filter(m => m.status === 'scheduled').length;
    const inProgressMeetings = meetings.filter(m => m.status === 'in_progress').length;
    const endedMeetings = meetings.filter(m => m.status === 'ended').length;
    const totalParticipants = meetings.reduce((sum, m) => sum + m.participants.length, 0);
    const totalRecordings = meetings.reduce((sum, m) => sum + m.recordings.length, 0);
    const totalDuration = meetings.reduce((sum, m) => sum + m.duration, 0);

    return {
      totalMeetings,
      scheduledMeetings,
      inProgressMeetings,
      endedMeetings,
      totalParticipants,
      totalRecordings,
      totalDuration,
      averageDuration: totalMeetings > 0 ? totalDuration / totalMeetings : 0,
      averageParticipants: totalMeetings > 0 ? totalParticipants / totalMeetings : 0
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
            <Video className="w-6 h-6 text-blue-600" />
            <h2 className="text-xl font-semibold text-gray-900">Meeting & Collaboration</h2>
          </div>
          
          <div className="flex items-center space-x-2">
            {isInMeeting && currentMeeting && (
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  onLeaveMeeting(currentMeeting.id);
                  setIsInMeeting(false);
                  setCurrentMeeting(null);
                }}
                className="bg-red-50 text-red-700 border-red-200 hover:bg-red-100"
              >
                <Phone className="w-4 h-4 mr-2" />
                Leave Meeting
              </Button>
            )}
            <Button
              size="sm"
              onClick={() => setShowMeetingForm(true)}
            >
              <Plus className="w-4 h-4 mr-2" />
              New Meeting
            </Button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">{stats.totalMeetings}</div>
            <div className="text-sm text-gray-500">Total Meetings</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">{stats.inProgressMeetings}</div>
            <div className="text-sm text-gray-500">Live Now</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">{stats.scheduledMeetings}</div>
            <div className="text-sm text-gray-500">Scheduled</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-purple-600">{stats.totalParticipants}</div>
            <div className="text-sm text-gray-500">Participants</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-orange-600">{stats.totalRecordings}</div>
            <div className="text-sm text-gray-500">Recordings</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-indigo-600">{stats.averageDuration.toFixed(0)}m</div>
            <div className="text-sm text-gray-500">Avg Duration</div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <div className="flex space-x-8 px-4">
          {[
            { id: 'meetings', label: 'Meetings', icon: Calendar },
            { id: 'live', label: 'Live Meetings', icon: Video },
            { id: 'recordings', label: 'Recordings', icon: Play },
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
        {activeTab === 'meetings' && (
          <div className="p-4">
            {/* Filters */}
            <div className="flex items-center space-x-4 mb-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <Input
                    placeholder="Search meetings..."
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
                <option value="scheduled">Scheduled</option>
                <option value="in_progress">In Progress</option>
                <option value="ended">Ended</option>
                <option value="cancelled">Cancelled</option>
              </select>

              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="p-2 border border-gray-200 rounded-md bg-white text-gray-900"
              >
                <option value="all">All Types</option>
                <option value="video">Video</option>
                <option value="audio">Audio</option>
                <option value="webinar">Webinar</option>
                <option value="breakout">Breakout</option>
              </select>
            </div>

            {/* Meetings List */}
            <div className="space-y-4">
              {filteredMeetings.map(meeting => (
                <Card key={meeting.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <Video className="w-6 h-6 text-blue-600" />
                        <div>
                          <h3 className="font-medium text-gray-900">{meeting.title}</h3>
                          <p className="text-sm text-gray-500">{meeting.description}</p>
                          <div className="flex items-center space-x-2 mt-1">
                            <Badge className={getStatusColor(meeting.status)}>
                              {meeting.status.replace('_', ' ')}
                            </Badge>
                            <Badge className={getTypeColor(meeting.meetingType)}>
                              {meeting.meetingType}
                            </Badge>
                            <Badge variant="outline">
                              {meeting.participants.length} participants
                            </Badge>
                            {meeting.recordingEnabled && (
                              <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200">
                                Recording
                              </Badge>
                            )}
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        <div className="text-right">
                          <div className="text-sm text-gray-500">
                            {meeting.startTime.toLocaleDateString()}
                          </div>
                          <div className="text-sm text-gray-500">
                            {meeting.startTime.toLocaleTimeString()} - {meeting.endTime.toLocaleTimeString()}
                          </div>
                          <div className="text-sm text-gray-500">
                            {meeting.duration} minutes
                          </div>
                        </div>
                        
                        <div className="flex items-center space-x-1">
                          {meeting.status === 'scheduled' && (
                            <Button
                              size="sm"
                              onClick={() => {
                                onJoinMeeting(meeting.id);
                                setIsInMeeting(true);
                                setCurrentMeeting(meeting);
                              }}
                            >
                              <Video className="w-4 h-4 mr-2" />
                              Join
                            </Button>
                          )}
                          {meeting.status === 'in_progress' && (
                            <Button
                              size="sm"
                              onClick={() => {
                                onJoinMeeting(meeting.id);
                                setIsInMeeting(true);
                                setCurrentMeeting(meeting);
                              }}
                            >
                              <Video className="w-4 h-4 mr-2" />
                              Join
                            </Button>
                          )}
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setSelectedMeeting(meeting);
                              setIsEditingMeeting(true);
                              setMeetingForm(meeting);
                              setShowMeetingForm(true);
                            }}
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => onDeleteMeeting(meeting.id)}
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

        {activeTab === 'live' && (
          <div className="p-4">
            <div className="text-center py-8 text-gray-500">
              <Video className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>Live meeting controls coming soon</p>
              <p className="text-sm">Video conferencing interface with participant management</p>
            </div>
          </div>
        )}

        {activeTab === 'recordings' && (
          <div className="p-4">
            <div className="text-center py-8 text-gray-500">
              <Play className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>Meeting recordings coming soon</p>
              <p className="text-sm">View and manage recorded meetings with transcripts</p>
            </div>
          </div>
        )}

        {activeTab === 'analytics' && (
          <div className="p-4">
            <div className="text-center py-8 text-gray-500">
              <BarChart3 className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>Meeting analytics coming soon</p>
              <p className="text-sm">Track meeting performance and participant engagement</p>
            </div>
          </div>
        )}
      </div>

      {/* Meeting Form Modal */}
      {showMeetingForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-lg">
            <CardHeader>
              <CardTitle>{isEditingMeeting ? 'Edit Meeting' : 'Create New Meeting'}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-700">Meeting Title</label>
                <Input
                  value={meetingForm.title}
                  onChange={(e) => setMeetingForm(prev => ({ ...prev, title: e.target.value }))}
                  placeholder="Enter meeting title"
                />
              </div>
              
              <div>
                <label className="text-sm font-medium text-gray-700">Description</label>
                <textarea
                  value={meetingForm.description}
                  onChange={(e) => setMeetingForm(prev => ({ ...prev, description: e.target.value }))}
                  className="w-full p-2 border border-gray-200 rounded-md bg-white text-gray-900 resize-none"
                  rows={3}
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-700">Start Time</label>
                  <Input
                    type="datetime-local"
                    value={meetingForm.startTime?.toISOString().slice(0, 16) || ''}
                    onChange={(e) => setMeetingForm(prev => ({ ...prev, startTime: new Date(e.target.value) }))}
                  />
                </div>
                
                <div>
                  <label className="text-sm font-medium text-gray-700">End Time</label>
                  <Input
                    type="datetime-local"
                    value={meetingForm.endTime?.toISOString().slice(0, 16) || ''}
                    onChange={(e) => setMeetingForm(prev => ({ ...prev, endTime: new Date(e.target.value) }))}
                  />
                </div>
              </div>
              
              <div>
                <label className="text-sm font-medium text-gray-700">Meeting Type</label>
                <select
                  value={meetingForm.meetingType}
                  onChange={(e) => setMeetingForm(prev => ({ ...prev, meetingType: e.target.value as any }))}
                  className="w-full p-2 border border-gray-200 rounded-md bg-white text-gray-900"
                >
                  <option value="video">Video Meeting</option>
                  <option value="audio">Audio Only</option>
                  <option value="webinar">Webinar</option>
                  <option value="breakout">Breakout Room</option>
                </select>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-700">Max Participants</label>
                  <Input
                    type="number"
                    value={meetingForm.maxParticipants}
                    onChange={(e) => setMeetingForm(prev => ({ ...prev, maxParticipants: parseInt(e.target.value) }))}
                    placeholder="100"
                  />
                </div>
                
                <div>
                  <label className="text-sm font-medium text-gray-700">Duration (minutes)</label>
                  <Input
                    type="number"
                    value={meetingForm.duration}
                    onChange={(e) => setMeetingForm(prev => ({ ...prev, duration: parseInt(e.target.value) }))}
                    placeholder="60"
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={meetingForm.waitingRoom}
                    onChange={(e) => setMeetingForm(prev => ({ ...prev, waitingRoom: e.target.checked }))}
                    className="rounded border-gray-200"
                  />
                  <label className="text-sm text-gray-700">Enable Waiting Room</label>
                </div>
                
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={meetingForm.recordingEnabled}
                    onChange={(e) => setMeetingForm(prev => ({ ...prev, recordingEnabled: e.target.checked }))}
                    className="rounded border-gray-200"
                  />
                  <label className="text-sm text-gray-700">Enable Recording</label>
                </div>
                
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={meetingForm.chatEnabled}
                    onChange={(e) => setMeetingForm(prev => ({ ...prev, chatEnabled: e.target.checked }))}
                    className="rounded border-gray-200"
                  />
                  <label className="text-sm text-gray-700">Enable Chat</label>
                </div>
                
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={meetingForm.whiteboardEnabled}
                    onChange={(e) => setMeetingForm(prev => ({ ...prev, whiteboardEnabled: e.target.checked }))}
                    className="rounded border-gray-200"
                  />
                  <label className="text-sm text-gray-700">Enable Whiteboard</label>
                </div>
                
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={meetingForm.pollEnabled}
                    onChange={(e) => setMeetingForm(prev => ({ ...prev, pollEnabled: e.target.checked }))}
                    className="rounded border-gray-200"
                  />
                  <label className="text-sm text-gray-700">Enable Polls</label>
                </div>
                
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={meetingForm.breakoutRoomsEnabled}
                    onChange={(e) => setMeetingForm(prev => ({ ...prev, breakoutRoomsEnabled: e.target.checked }))}
                    className="rounded border-gray-200"
                  />
                  <label className="text-sm text-gray-700">Enable Breakout Rooms</label>
                </div>
              </div>
              
              <div className="flex justify-end space-x-2">
                <Button variant="outline" onClick={() => {
                  setShowMeetingForm(false);
                  setIsEditingMeeting(false);
                  setSelectedMeeting(null);
                  setMeetingForm({ title: '', description: '', startTime: new Date(), endTime: new Date(Date.now() + 60 * 60 * 1000), meetingType: 'video', waitingRoom: false, recordingEnabled: false, chatEnabled: true, whiteboardEnabled: false, pollEnabled: false, breakoutRoomsEnabled: false, maxParticipants: 100, isRecurring: false });
                }}>
                  Cancel
                </Button>
                <Button onClick={() => {
                  if (meetingForm.title && meetingForm.startTime && meetingForm.endTime) {
                    if (isEditingMeeting && selectedMeeting) {
                      onUpdateMeeting(selectedMeeting.id, meetingForm);
                    } else {
                      const meeting: Omit<Meeting, 'id' | 'createdAt' | 'updatedAt'> = {
                        title: meetingForm.title,
                        description: meetingForm.description,
                        startTime: meetingForm.startTime,
                        endTime: meetingForm.endTime,
                        duration: meetingForm.duration || 60,
                        status: 'scheduled',
                        meetingType: meetingForm.meetingType || 'video',
                        meetingUrl: '',
                        meetingId: '',
                        password: meetingForm.password,
                        waitingRoom: meetingForm.waitingRoom || false,
                        recordingEnabled: meetingForm.recordingEnabled || false,
                        chatEnabled: meetingForm.chatEnabled || true,
                        whiteboardEnabled: meetingForm.whiteboardEnabled || false,
                        pollEnabled: meetingForm.pollEnabled || false,
                        breakoutRoomsEnabled: meetingForm.breakoutRoomsEnabled || false,
                        participants: [],
                        recordings: [],
                        transcripts: [],
                        chatMessages: [],
                        breakoutRooms: [],
                        polls: [],
                        whiteboards: [],
                        hostId: '',
                        coHosts: [],
                        maxParticipants: meetingForm.maxParticipants || 100,
                        isRecurring: meetingForm.isRecurring || false,
                        recurringPattern: meetingForm.recurringPattern
                      };
                      onCreateMeeting(meeting);
                    }
                    setShowMeetingForm(false);
                    setIsEditingMeeting(false);
                    setSelectedMeeting(null);
                    setMeetingForm({ title: '', description: '', startTime: new Date(), endTime: new Date(Date.now() + 60 * 60 * 1000), meetingType: 'video', waitingRoom: false, recordingEnabled: false, chatEnabled: true, whiteboardEnabled: false, pollEnabled: false, breakoutRoomsEnabled: false, maxParticipants: 100, isRecurring: false });
                  }
                }}>
                  <Save className="w-4 h-4 mr-2" />
                  {isEditingMeeting ? 'Update Meeting' : 'Create Meeting'}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
