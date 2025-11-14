/**
 * Video/Audio Calling UI Component
 * 
 * WebRTC-based calling interface with advanced features
 */

'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { Badge } from '@/components/common/Badge';
import { Input } from '@/components/common/Input';
import { 
  Phone, 
  PhoneOff, 
  Video, 
  VideoOff, 
  Mic, 
  MicOff, 
  Volume2, 
  VolumeX, 
  ScreenShare, 
  Monitor, 
  Users, 
  Settings, 
  MoreHorizontal, 
  Clock, 
  Calendar, 
  PhoneCall, 
  PhoneIncoming, 
  PhoneOutgoing, 
  PhoneMissed,
  Square,
  Play,
  Pause,
  Download,
  Share2,
  MessageCircle,
  User,
  UserPlus,
  UserMinus,
  Shield,
  Lock,
  Unlock,
  X,
  Repeat
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface CallParticipant {
  id: string;
  name: string;
  avatar?: string;
  isVideoEnabled: boolean;
  isAudioEnabled: boolean;
  isScreenSharing: boolean;
  isMuted: boolean;
  connectionQuality: 'excellent' | 'good' | 'fair' | 'poor';
  role: 'host' | 'participant' | 'viewer';
}

interface CallQualityMetrics {
  audioQuality: 'excellent' | 'good' | 'fair' | 'poor';
  videoQuality: 'excellent' | 'good' | 'fair' | 'poor';
  bandwidth: number; // Mbps
  latency: number; // ms
  packetLoss: number; // percentage
  jitter: number; // ms
  resolution: string; // e.g., "1920x1080"
  frameRate: number; // fps
  bitrate: number; // kbps
}

interface CallSchedule {
  id: string;
  title: string;
  description?: string;
  roomId: string;
  scheduledAt: Date;
  duration: number; // minutes
  participants: string[];
  isRecurring: boolean;
  recurrencePattern?: 'daily' | 'weekly' | 'monthly';
  reminderMinutes: number[];
  isActive: boolean;
  createdBy: string;
  createdAt: Date;
}

interface CallSession {
  id: string;
  roomId: string;
  roomName: string;
  type: 'audio' | 'video';
  status: 'initiating' | 'ringing' | 'active' | 'ended';
  participants: CallParticipant[];
  startedAt: Date;
  duration?: number;
  isRecording: boolean;
  isScreenSharing: boolean;
  isLocked: boolean;
  maxParticipants: number;
  // Enhanced features
  qualityMetrics?: CallQualityMetrics;
  isMultiParticipant: boolean;
  participantLimit: number;
  waitingRoom: boolean;
  breakoutRooms: boolean;
  transcription: boolean;
  liveCaptioning: boolean;
}

interface CallHistory {
  id: string;
  roomName: string;
  type: 'audio' | 'video';
  participants: string[];
  startedAt: Date;
  endedAt: Date;
  duration: number;
  status: 'completed' | 'missed' | 'declined' | 'failed';
  isRecorded: boolean;
  recordingUrl?: string;
}

interface GenericVideoCallingProps {
  currentUser: CallParticipant;
  activeCall?: CallSession;
  callHistory: CallHistory[];
  callSchedules: CallSchedule[];
  onStartCall?: (roomId: string, type: 'audio' | 'video') => void;
  onEndCall?: (callId: string) => void;
  onAnswerCall?: (callId: string) => void;
  onRejectCall?: (callId: string) => void;
  onToggleMute?: (muted: boolean) => void;
  onToggleVideo?: (enabled: boolean) => void;
  onToggleScreenShare?: (enabled: boolean) => void;
  onStartRecording?: (callId: string) => void;
  onStopRecording?: (callId: string) => void;
  onInviteParticipant?: (callId: string, userId: string) => void;
  onRemoveParticipant?: (callId: string, userId: string) => void;
  onLockCall?: (callId: string, locked: boolean) => void;
  onDownloadRecording?: (recordingUrl: string) => void;
  onShareRecording?: (recordingUrl: string) => void;
  onScheduleCall?: (schedule: Omit<CallSchedule, 'id' | 'createdAt'>) => void;
  onUpdateSchedule?: (scheduleId: string, updates: Partial<CallSchedule>) => void;
  onDeleteSchedule?: (scheduleId: string) => void;
  onJoinScheduledCall?: (scheduleId: string) => void;
  onViewQualityMetrics?: (callId: string) => void;
  onEnableWaitingRoom?: (callId: string, enabled: boolean) => void;
  onCreateBreakoutRoom?: (callId: string, roomName: string) => void;
  onEnableTranscription?: (callId: string, enabled: boolean) => void;
  onEnableLiveCaptioning?: (callId: string, enabled: boolean) => void;
  className?: string;
  theme?: 'default' | 'minimal' | 'modern' | 'dark';
  size?: 'sm' | 'md' | 'lg';
  enableRecording?: boolean;
  enableScreenShare?: boolean;
  enableInvites?: boolean;
  enableCallHistory?: boolean;
  enableCallControls?: boolean;
  enableQualityMonitoring?: boolean;
  enableMultiParticipant?: boolean;
  enableScheduling?: boolean;
  enableWaitingRoom?: boolean;
  enableBreakoutRooms?: boolean;
  enableTranscription?: boolean;
  enableLiveCaptioning?: boolean;
}

export default function GenericVideoCalling({
  currentUser,
  activeCall,
  callHistory = [],
  callSchedules = [],
  onStartCall,
  onEndCall,
  onAnswerCall,
  onRejectCall,
  onToggleMute,
  onToggleVideo,
  onToggleScreenShare,
  onStartRecording,
  onStopRecording,
  onInviteParticipant,
  onRemoveParticipant,
  onLockCall,
  onDownloadRecording,
  onShareRecording,
  onScheduleCall,
  onUpdateSchedule,
  onDeleteSchedule,
  onJoinScheduledCall,
  onViewQualityMetrics,
  onEnableWaitingRoom,
  onCreateBreakoutRoom,
  onEnableTranscription,
  onEnableLiveCaptioning,
  className = '',
  theme = 'default',
  size = 'md',
  enableRecording = true,
  enableScreenShare = true,
  enableInvites = true,
  enableCallHistory = true,
  enableCallControls = true,
  enableQualityMonitoring = true,
  enableMultiParticipant = true,
  enableScheduling = true,
  enableWaitingRoom = true,
  enableBreakoutRooms = true,
  enableTranscription = true,
  enableLiveCaptioning = true
}: GenericVideoCallingProps) {
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoEnabled, setIsVideoEnabled] = useState(true);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [showParticipants, setShowParticipants] = useState(false);
  const [showCallHistory, setShowCallHistory] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showQualityMetrics, setShowQualityMetrics] = useState(false);
  const [showScheduling, setShowScheduling] = useState(false);
  const [showBreakoutRooms, setShowBreakoutRooms] = useState(false);
  const [showWaitingRoom, setShowWaitingRoom] = useState(false);
  const [showTranscription, setShowTranscription] = useState(false);
  const [showLiveCaptioning, setShowLiveCaptioning] = useState(false);
  const [newBreakoutRoomName, setNewBreakoutRoomName] = useState('');
  const [newSchedule, setNewSchedule] = useState({
    title: '',
    description: '',
    roomId: '',
    scheduledAt: new Date(),
    duration: 60,
    participants: [] as string[],
    isRecurring: false,
    recurrencePattern: 'weekly' as 'daily' | 'weekly' | 'monthly',
    reminderMinutes: [15, 5]
  });
  const [incomingCall, setIncomingCall] = useState<CallSession | null>(null);
  const [callDuration, setCallDuration] = useState(0);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const localVideoRef = useRef<HTMLVideoElement>(null);
  const durationIntervalRef = useRef<NodeJS.Timeout>();

  // Handle call duration timer
  useEffect(() => {
    if (activeCall?.status === 'active') {
      durationIntervalRef.current = setInterval(() => {
        setCallDuration(prev => prev + 1);
      }, 1000);
    } else {
      clearInterval(durationIntervalRef.current);
      setCallDuration(0);
    }

    return () => clearInterval(durationIntervalRef.current);
  }, [activeCall?.status]);

  // Handle incoming call simulation
  useEffect(() => {
    // Simulate incoming call for demo
    const timer = setTimeout(() => {
      if (!activeCall && !incomingCall) {
        setIncomingCall({
          id: 'incoming-call',
          roomId: 'demo-room',
          roomName: 'Demo Room',
          type: 'video',
          status: 'ringing',
          participants: [currentUser],
          startedAt: new Date(),
          isRecording: false,
          isScreenSharing: false,
          isLocked: false,
          maxParticipants: 10,
          isMultiParticipant: true,
          participantLimit: 10,
          waitingRoom: false,
          breakoutRooms: false,
          transcription: false,
          liveCaptioning: false
        });
      }
    }, 5000);

    return () => clearTimeout(timer);
  }, [activeCall, incomingCall, currentUser]);

  // Handle call actions
  const handleStartCall = (type: 'audio' | 'video') => {
    onStartCall?.('demo-room', type);
  };

  const handleEndCall = () => {
    onEndCall?.(activeCall?.id || '');
    setIsMuted(false);
    setIsVideoEnabled(true);
    setIsScreenSharing(false);
    setIsRecording(false);
    setCallDuration(0);
  };

  const handleAnswerCall = () => {
    if (incomingCall) {
      onAnswerCall?.(incomingCall.id);
      setIncomingCall(null);
    }
  };

  const handleRejectCall = () => {
    if (incomingCall) {
      onRejectCall?.(incomingCall.id);
      setIncomingCall(null);
    }
  };

  const handleToggleMute = () => {
    setIsMuted(!isMuted);
    onToggleMute?.(!isMuted);
  };

  const handleToggleVideo = () => {
    setIsVideoEnabled(!isVideoEnabled);
    onToggleVideo?.(!isVideoEnabled);
  };

  const handleToggleScreenShare = () => {
    setIsScreenSharing(!isScreenSharing);
    onToggleScreenShare?.(!isScreenSharing);
  };

  const handleStartRecording = () => {
    setIsRecording(true);
    onStartRecording?.(activeCall?.id || '');
  };

  const handleStopRecording = () => {
    setIsRecording(false);
    onStopRecording?.(activeCall?.id || '');
  };

  // Enhanced functionality for missing features
  const handleScheduleCall = () => {
    if (newSchedule.title && newSchedule.roomId) {
      const scheduleData = {
        ...newSchedule,
        isActive: true,
        createdBy: currentUser.id
      };
      onScheduleCall?.(scheduleData);
      setNewSchedule({
        title: '',
        description: '',
        roomId: '',
        scheduledAt: new Date(),
        duration: 60,
        participants: [],
        isRecurring: false,
        recurrencePattern: 'weekly',
        reminderMinutes: [15, 5]
      });
      setShowScheduling(false);
    }
  };

  const handleJoinScheduledCall = (scheduleId: string) => {
    onJoinScheduledCall?.(scheduleId);
  };

  const handleViewQualityMetrics = () => {
    if (activeCall) {
      onViewQualityMetrics?.(activeCall.id);
      setShowQualityMetrics(true);
    }
  };

  const handleEnableWaitingRoom = (enabled: boolean) => {
    if (activeCall) {
      onEnableWaitingRoom?.(activeCall.id, enabled);
    }
  };

  const handleCreateBreakoutRoom = () => {
    if (activeCall && newBreakoutRoomName) {
      onCreateBreakoutRoom?.(activeCall.id, newBreakoutRoomName);
      setNewBreakoutRoomName('');
    }
  };

  const handleEnableTranscription = (enabled: boolean) => {
    if (activeCall) {
      onEnableTranscription?.(activeCall.id, enabled);
    }
  };

  const handleEnableLiveCaptioning = (enabled: boolean) => {
    if (activeCall) {
      onEnableLiveCaptioning?.(activeCall.id, enabled);
    }
  };

  const getQualityColor = (quality: string) => {
    switch (quality) {
      case 'excellent': return 'text-green-600 bg-green-50';
      case 'good': return 'text-yellow-600 bg-yellow-50';
      case 'fair': return 'text-orange-600 bg-orange-50';
      case 'poor': return 'text-red-600 bg-red-50';
      default: return 'text-muted-foreground bg-muted';
    }
  };

  const formatTimeAgo = (date: Date) => {
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);
    
    if (diffInSeconds < 60) return 'Just now';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
    return `${Math.floor(diffInSeconds / 86400)}d ago`;
  };

  // Format duration
  const formatDuration = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  };

  // Get connection quality color
  const getConnectionQualityColor = (quality: string) => {
    switch (quality) {
      case 'excellent': return 'bg-green-500';
      case 'good': return 'bg-yellow-500';
      case 'fair': return 'bg-orange-500';
      case 'poor': return 'bg-red-500';
      default: return 'bg-muted/500';
    }
  };

  // Get call status icon
  const getCallStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return <PhoneCall className="w-4 h-4 text-green-500" />;
      case 'missed': return <PhoneMissed className="w-4 h-4 text-red-500" />;
      case 'declined': return <PhoneOff className="w-4 h-4 text-orange-500" />;
      case 'failed': return <PhoneOff className="w-4 h-4 text-red-500" />;
      default: return <PhoneCall className="w-4 h-4" />;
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
          <Phone className="w-5 h-5" />
          <div>
            <h3 className="font-medium">Video Calling</h3>
            <p className="text-sm text-muted-foreground">
              {activeCall ? `${activeCall.participants?.length || 0} participants` : 'Ready to call'}
            </p>
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          {enableCallHistory && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => setShowCallHistory(!showCallHistory)}
            >
              <Clock className="w-4 h-4" />
            </Button>
          )}
          
          {enableScheduling && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => setShowScheduling(!showScheduling)}
            >
              <Calendar className="w-4 h-4" />
            </Button>
          )}
          
          {enableQualityMonitoring && activeCall && (
            <Button
              size="sm"
              variant="outline"
              onClick={handleViewQualityMetrics}
            >
              <Monitor className="w-4 h-4" />
            </Button>
          )}
          
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setShowSettings(!showSettings)}
          >
            <Settings className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Incoming Call */}
        {incomingCall && (
          <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <Card className="w-96">
              <CardContent className="p-6 text-center">
                <div className="w-16 h-16 bg-blue-500 rounded-full flex items-center justify-center mx-auto mb-4">
                  <PhoneIncoming className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-lg font-medium mb-2">Incoming Call</h3>
                <p className="text-gray-600 mb-4">{incomingCall.roomName}</p>
                <div className="flex items-center justify-center space-x-4">
                  <Button
                    variant="destructive"
                    onClick={handleRejectCall}
                    className="flex items-center space-x-2"
                  >
                    <PhoneOff className="w-4 h-4" />
                    <span>Reject</span>
                  </Button>
                  <Button
                    onClick={handleAnswerCall}
                    className="flex items-center space-x-2"
                  >
                    <Phone className="w-4 h-4" />
                    <span>Answer</span>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Active Call */}
        {activeCall ? (
          <div className="flex-1 flex flex-col">
            {/* Call Info */}
            <div className="p-4 border-b border-border">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium">{activeCall.roomName}</h4>
                  <p className="text-sm text-muted-foreground">
                    {formatDuration(callDuration)} • {activeCall.type} call
                  </p>
                </div>
                <div className="flex items-center space-x-2">
                  {activeCall.isRecording && (
                    <Badge variant="destructive" className="flex items-center space-x-1">
                      <Play className="w-3 h-3" />
                      <span>Recording</span>
                    </Badge>
                  )}
                  {activeCall.isLocked && (
                    <Badge variant="secondary" className="flex items-center space-x-1">
                      <Lock className="w-3 h-3" />
                      <span>Locked</span>
                    </Badge>
                  )}
                  <Badge variant="secondary">
                    {activeCall.participants?.length || 0}/{activeCall.maxParticipants}
                  </Badge>
                </div>
              </div>
            </div>

            {/* Video Area */}
            <div className="flex-1 relative bg-gray-900">
              {/* Main Video */}
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-full h-full bg-gray-800 flex items-center justify-center">
                  <div className="text-center text-white">
                    <Video className="w-16 h-16 mx-auto mb-4 opacity-50" />
                    <p className="text-lg font-medium">Main Video</p>
                    <p className="text-sm opacity-75">Participant's video will appear here</p>
                  </div>
                </div>
              </div>

              {/* Local Video */}
              <div className="absolute top-4 right-4 w-48 h-36 bg-gray-800 rounded-lg overflow-hidden">
                <div className="w-full h-full bg-gray-700 flex items-center justify-center">
                  <div className="text-center text-white">
                    <User className="w-8 h-8 mx-auto mb-2 opacity-50" />
                    <p className="text-xs">You</p>
                  </div>
                </div>
              </div>

              {/* Participants Grid */}
              {showParticipants && (
                <div className="absolute bottom-20 left-4 right-4">
                  <div className="grid grid-cols-4 gap-2">
                    {activeCall.participants.map((participant) => (
                      <div
                        key={participant.id}
                        className="aspect-video bg-gray-800 rounded-lg overflow-hidden relative"
                      >
                        <div className="w-full h-full bg-gray-700 flex items-center justify-center">
                          <User className="w-6 h-6 text-white opacity-50" />
                        </div>
                        <div className="absolute bottom-1 left-1 right-1">
                          <div className="flex items-center justify-between">
                            <span className="text-xs text-white truncate">
                              {participant.name}
                            </span>
                            <div className="flex items-center space-x-1">
                              {participant.isMuted && (
                                <MicOff className="w-3 h-3 text-red-400" />
                              )}
                              {!participant.isVideoEnabled && (
                                <VideoOff className="w-3 h-3 text-red-400" />
                              )}
                              <div className={cn(
                                'w-2 h-2 rounded-full',
                                getConnectionQualityColor(participant.connectionQuality)
                              )} />
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Call Controls */}
            {enableCallControls && (
              <div className="p-4 border-t border-border">
                <div className="flex items-center justify-center space-x-4">
                  <Button
                    variant={isMuted ? "destructive" : "outline"}
                    onClick={handleToggleMute}
                    className="w-12 h-12 rounded-full"
                  >
                    {isMuted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
                  </Button>
                  
                  <Button
                    variant={!isVideoEnabled ? "destructive" : "outline"}
                    onClick={handleToggleVideo}
                    className="w-12 h-12 rounded-full"
                  >
                    {isVideoEnabled ? <Video className="w-5 h-5" /> : <VideoOff className="w-5 h-5" />}
                  </Button>
                  
                  {enableScreenShare && (
                    <Button
                      variant={isScreenSharing ? "default" : "outline"}
                      onClick={handleToggleScreenShare}
                      className="w-12 h-12 rounded-full"
                    >
                      <ScreenShare className="w-5 h-5" />
                    </Button>
                  )}
                  
                  {enableRecording && (
                    <Button
                      variant={isRecording ? "destructive" : "outline"}
                      onClick={isRecording ? handleStopRecording : handleStartRecording}
                      className="w-12 h-12 rounded-full"
                    >
                      {isRecording ? <Square className="w-5 h-5" /> : <Play className="w-5 h-5" />}
                    </Button>
                  )}
                  
                  <Button
                    variant="outline"
                    onClick={() => setShowParticipants(!showParticipants)}
                    className="w-12 h-12 rounded-full"
                  >
                    <Users className="w-5 h-5" />
                  </Button>
                  
                  <Button
                    variant="destructive"
                    onClick={handleEndCall}
                    className="w-12 h-12 rounded-full"
                  >
                    <PhoneOff className="w-5 h-5" />
                  </Button>
                </div>
              </div>
            )}
          </div>
        ) : (
          /* No Active Call */
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <Phone className="w-16 h-16 mx-auto mb-4 text-gray-400" />
              <h3 className="text-lg font-medium mb-2">Start a Call</h3>
              <p className="text-gray-600 mb-6">Choose your preferred calling method</p>
              <div className="flex items-center justify-center space-x-4">
                <Button
                  onClick={() => handleStartCall('audio')}
                  className="flex items-center space-x-2"
                >
                  <Phone className="w-4 h-4" />
                  <span>Audio Call</span>
                </Button>
                <Button
                  onClick={() => handleStartCall('video')}
                  className="flex items-center space-x-2"
                >
                  <Video className="w-4 h-4" />
                  <span>Video Call</span>
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Call History Sidebar */}
      {showCallHistory && (
        <div className="absolute top-16 right-4 w-80 bg-card border border-border rounded-lg shadow-large z-40">
          <div className="p-4 border-b border-border">
            <h4 className="font-medium">Call History</h4>
          </div>
          <div className="max-h-96 overflow-y-auto">
            {callHistory.length === 0 ? (
              <div className="p-4 text-center text-muted-foreground">
                <Clock className="w-8 h-8 mx-auto mb-2 opacity-50" />
                <p className="text-sm">No call history</p>
              </div>
            ) : (
              <div className="space-y-1">
                {callHistory.map((call) => (
                  <div
                    key={call.id}
                    className="p-3 hover:bg-muted/50 cursor-pointer"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        {getCallStatusIcon(call.status)}
                        <div>
                          <p className="text-sm font-medium">{call.roomName}</p>
                          <p className="text-xs text-muted-foreground">
                            {formatDuration(call.duration)} • {call.type}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-1">
                        {call.isRecorded && (
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => onDownloadRecording?.(call.recordingUrl || '')}
                          >
                            <Download className="w-3 h-3" />
                          </Button>
                        )}
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => onShareRecording?.(call.recordingUrl || '')}
                        >
                          <Share2 className="w-3 h-3" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Settings Panel */}
      {showSettings && (
        <div className="absolute top-16 right-4 w-64 bg-card border border-border rounded-lg shadow-large p-4 z-50">
          <h4 className="font-medium mb-4">Call Settings</h4>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm">Enable Recording</span>
              <input
                type="checkbox"
                checked={enableRecording}
                className="rounded"
                readOnly
              />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm">Enable Screen Share</span>
              <input
                type="checkbox"
                checked={enableScreenShare}
                className="rounded"
                readOnly
              />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm">Enable Invites</span>
              <input
                type="checkbox"
                checked={enableInvites}
                className="rounded"
                readOnly
              />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm">Call History</span>
              <input
                type="checkbox"
                checked={enableCallHistory}
                className="rounded"
                readOnly
              />
            </div>
          </div>
        </div>
      )}

      {/* Quality Metrics Panel */}
      {showQualityMetrics && activeCall && (
        <div className="absolute top-16 right-4 w-80 bg-card border border-border rounded-lg shadow-large z-50">
          <div className="p-4 border-b border-border">
            <div className="flex items-center justify-between">
              <h4 className="font-semibold text-card-foreground">Call Quality Metrics</h4>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setShowQualityMetrics(false)}
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
          </div>
          <div className="p-4 space-y-4">
            {activeCall.qualityMetrics ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Audio Quality</span>
                  <Badge className={cn("text-xs", getQualityColor(activeCall.qualityMetrics.audioQuality))}>
                    {activeCall.qualityMetrics.audioQuality}
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Video Quality</span>
                  <Badge className={cn("text-xs", getQualityColor(activeCall.qualityMetrics.videoQuality))}>
                    {activeCall.qualityMetrics.videoQuality}
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Bandwidth</span>
                  <span className="text-sm text-card-foreground">{activeCall.qualityMetrics.bandwidth} Mbps</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Latency</span>
                  <span className="text-sm text-card-foreground">{activeCall.qualityMetrics.latency} ms</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Packet Loss</span>
                  <span className="text-sm text-card-foreground">{activeCall.qualityMetrics.packetLoss}%</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Resolution</span>
                  <span className="text-sm text-card-foreground">{activeCall.qualityMetrics.resolution}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Frame Rate</span>
                  <span className="text-sm text-card-foreground">{activeCall.qualityMetrics.frameRate} fps</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Bitrate</span>
                  <span className="text-sm text-card-foreground">{activeCall.qualityMetrics.bitrate} kbps</span>
                </div>
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <Monitor className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>No quality metrics available</p>
                <p className="text-sm">Metrics will appear during active calls</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Scheduling Panel */}
      {showScheduling && (
        <div className="absolute top-16 right-4 w-96 bg-card border border-border rounded-lg shadow-large z-50">
          <div className="p-4 border-b border-border">
            <div className="flex items-center justify-between">
              <h4 className="font-semibold text-card-foreground">Schedule Call</h4>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setShowScheduling(false)}
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
          </div>
          <div className="p-4 space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2 text-card-foreground">Call Title</label>
              <Input
                placeholder="Enter call title"
                value={newSchedule.title}
                onChange={(e) => setNewSchedule(prev => ({ ...prev, title: e.target.value }))}
                className="text-sm"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-2 text-card-foreground">Description</label>
              <Input
                placeholder="Enter call description"
                value={newSchedule.description}
                onChange={(e) => setNewSchedule(prev => ({ ...prev, description: e.target.value }))}
                className="text-sm"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-2 text-card-foreground">Room ID</label>
              <Input
                placeholder="Enter room ID"
                value={newSchedule.roomId}
                onChange={(e) => setNewSchedule(prev => ({ ...prev, roomId: e.target.value }))}
                className="text-sm"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-2 text-card-foreground">Scheduled Time</label>
              <Input
                type="datetime-local"
                value={newSchedule.scheduledAt.toISOString().slice(0, 16)}
                onChange={(e) => setNewSchedule(prev => ({ ...prev, scheduledAt: new Date(e.target.value) }))}
                className="text-sm"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-2 text-card-foreground">Duration (minutes)</label>
              <Input
                type="number"
                placeholder="60"
                value={newSchedule.duration}
                onChange={(e) => setNewSchedule(prev => ({ ...prev, duration: parseInt(e.target.value) || 60 }))}
                className="text-sm"
              />
            </div>
            
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                checked={newSchedule.isRecurring}
                onChange={(e) => setNewSchedule(prev => ({ ...prev, isRecurring: e.target.checked }))}
                className="rounded border-input text-primary focus:ring-primary"
              />
              <label className="text-sm text-card-foreground">Recurring Call</label>
            </div>
            
            {newSchedule.isRecurring && (
              <div>
                <label className="block text-sm font-medium mb-2 text-card-foreground">Recurrence Pattern</label>
                <select
                  value={newSchedule.recurrencePattern}
                  onChange={(e) => setNewSchedule(prev => ({ ...prev, recurrencePattern: e.target.value as 'daily' | 'weekly' | 'monthly' }))}
                  className="w-full px-3 py-2 border border-input bg-background rounded text-sm text-card-foreground"
                >
                  <option value="daily">Daily</option>
                  <option value="weekly">Weekly</option>
                  <option value="monthly">Monthly</option>
                </select>
              </div>
            )}
            
            <div className="flex items-center space-x-2">
              <Button
                size="sm"
                onClick={handleScheduleCall}
                className="flex-1"
                disabled={!newSchedule.title || !newSchedule.roomId}
              >
                <Calendar className="w-4 h-4 mr-2" />
                Schedule Call
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => setShowScheduling(false)}
              >
                Cancel
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Scheduled Calls List */}
      {callSchedules.length > 0 && (
        <div className="absolute top-16 right-4 w-80 bg-card border border-border rounded-lg shadow-large z-50">
          <div className="p-4 border-b border-border">
            <h4 className="font-semibold text-card-foreground">Scheduled Calls</h4>
          </div>
          <div className="max-h-96 overflow-y-auto">
            {callSchedules.map((schedule) => (
              <div key={schedule.id} className="p-3 border-b border-border">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <h5 className="font-medium text-card-foreground">{schedule.title}</h5>
                    <p className="text-sm text-muted-foreground">{schedule.description}</p>
                  </div>
                  {schedule.isRecurring && (
                    <Badge variant="secondary" className="text-xs">
                      <Repeat className="w-3 h-3 mr-1" />
                      {schedule.recurrencePattern}
                    </Badge>
                  )}
                </div>
                
                <div className="flex items-center justify-between text-xs text-muted-foreground mb-2">
                  <span>{schedule.scheduledAt.toLocaleDateString()}</span>
                  <span>{schedule.scheduledAt.toLocaleTimeString()}</span>
                </div>
                
                <div className="flex items-center space-x-2">
                  <Button
                    size="sm"
                    onClick={() => handleJoinScheduledCall(schedule.id)}
                    className="flex-1"
                  >
                    <Phone className="w-4 h-4 mr-2" />
                    Join Call
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => onUpdateSchedule?.(schedule.id, { isActive: !schedule.isActive })}
                  >
                    {schedule.isActive ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
