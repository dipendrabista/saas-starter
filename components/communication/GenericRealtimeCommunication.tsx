/**
 * Real-time Communication UI Component
 * 
 * Advanced real-time features with WebSocket support
 */

'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { Badge } from '@/components/common/Badge';
import { Input } from '@/components/common/Input';
import { 
  Wifi, 
  WifiOff, 
  Users, 
  MessageCircle, 
  Phone, 
  Video, 
  ScreenShare,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Settings,
  MoreHorizontal,
  Circle,
  CheckCircle,
  Clock,
  AlertCircle,
  Bell,
  Smartphone,
  X,
  Trash2,
  RefreshCw,
  Download,
  Upload
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface RealtimeUser {
  id: string;
  name: string;
  avatar?: string;
  status: 'online' | 'away' | 'busy' | 'offline';
  lastSeen: Date;
  isTyping?: boolean;
}

interface RealtimeMessage {
  id: string;
  content: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  timestamp: Date;
  type: 'text' | 'image' | 'file' | 'system';
  reactions?: Array<{ emoji: string; users: string[] }>;
  isEdited?: boolean;
  replyTo?: string;
}

interface RealtimeRoom {
  id: string;
  name: string;
  description?: string;
  type: 'direct' | 'group' | 'channel';
  participants: RealtimeUser[];
  isActive: boolean;
  lastActivity: Date;
}

interface RealtimeNotification {
  id: string;
  type: 'message' | 'call' | 'mention' | 'system';
  title: string;
  message: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  roomId?: string;
  timestamp: Date;
  isRead: boolean;
  priority: 'low' | 'medium' | 'high';
}

interface ConnectionStatus {
  isConnected: boolean;
  connectionQuality: 'excellent' | 'good' | 'fair' | 'poor';
  latency: number;
  bandwidth: number;
  reconnectAttempts: number;
  lastConnected?: Date;
  connectionType: 'websocket' | 'polling' | 'offline';
}

interface MessageQueue {
  id: string;
  roomId: string;
  content: string;
  type: string;
  timestamp: Date;
  retryCount: number;
  status: 'pending' | 'sent' | 'failed';
}

interface DeviceSync {
  deviceId: string;
  deviceName: string;
  deviceType: 'desktop' | 'mobile' | 'tablet';
  lastSeen: Date;
  isActive: boolean;
  syncStatus: 'synced' | 'syncing' | 'conflict' | 'offline';
}

interface GenericRealtimeCommunicationProps {
  currentUser: RealtimeUser;
  rooms: RealtimeRoom[];
  notifications?: RealtimeNotification[];
  connectionStatus?: ConnectionStatus;
  messageQueue?: MessageQueue[];
  deviceSync?: DeviceSync[];
  onSendMessage?: (roomId: string, content: string, type?: string) => void;
  onJoinRoom?: (roomId: string) => void;
  onLeaveRoom?: (roomId: string) => void;
  onStartCall?: (roomId: string, type: 'audio' | 'video') => void;
  onEndCall?: (callId: string) => void;
  onStartScreenShare?: (roomId: string) => void;
  onStopScreenShare?: (roomId: string) => void;
  onToggleMute?: (muted: boolean) => void;
  onToggleVideo?: (enabled: boolean) => void;
  onMarkNotificationRead?: (notificationId: string) => void;
  onClearNotifications?: () => void;
  onRetryMessage?: (messageId: string) => void;
  onClearMessageQueue?: () => void;
  onReconnect?: () => void;
  onOptimizeBandwidth?: (level: 'low' | 'medium' | 'high') => void;
  onSyncDevice?: (deviceId: string) => void;
  onResolveSyncConflict?: (deviceId: string, resolution: 'local' | 'remote') => void;
  className?: string;
  theme?: 'default' | 'minimal' | 'modern' | 'dark';
  size?: 'sm' | 'md' | 'lg';
  enableCalls?: boolean;
  enableScreenShare?: boolean;
  enableTypingIndicators?: boolean;
  enableReactions?: boolean;
  enableMessageEditing?: boolean;
  enableNotifications?: boolean;
  enableConnectionManagement?: boolean;
  enableMessageQueue?: boolean;
  enableBandwidthOptimization?: boolean;
  enableMultiDeviceSync?: boolean;
}

export default function GenericRealtimeCommunication({
  currentUser,
  rooms = [],
  notifications = [],
  connectionStatus,
  messageQueue = [],
  deviceSync = [],
  onSendMessage,
  onJoinRoom,
  onLeaveRoom,
  onStartCall,
  onEndCall,
  onStartScreenShare,
  onStopScreenShare,
  onToggleMute,
  onToggleVideo,
  onMarkNotificationRead,
  onClearNotifications,
  onRetryMessage,
  onClearMessageQueue,
  onReconnect,
  onOptimizeBandwidth,
  onSyncDevice,
  onResolveSyncConflict,
  className = '',
  theme = 'default',
  size = 'md',
  enableCalls = true,
  enableScreenShare = true,
  enableTypingIndicators = true,
  enableReactions = true,
  enableMessageEditing = true,
  enableNotifications = true,
  enableConnectionManagement = true,
  enableMessageQueue = true,
  enableBandwidthOptimization = true,
  enableMultiDeviceSync = true
}: GenericRealtimeCommunicationProps) {
  const [selectedRoom, setSelectedRoom] = useState<RealtimeRoom | null>(null);
  const [messages, setMessages] = useState<RealtimeMessage[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [isConnected, setIsConnected] = useState(true);
  const [isTyping, setIsTyping] = useState(false);
  const [typingUsers, setTypingUsers] = useState<string[]>([]);
  const [isInCall, setIsInCall] = useState(false);
  const [callType, setCallType] = useState<'audio' | 'video' | null>(null);
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoEnabled, setIsVideoEnabled] = useState(true);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [onlineUsers, setOnlineUsers] = useState<RealtimeUser[]>([]);
  const [showSettings, setShowSettings] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showConnectionStatus, setShowConnectionStatus] = useState(false);
  const [showMessageQueue, setShowMessageQueue] = useState(false);
  const [showDeviceSync, setShowDeviceSync] = useState(false);
  const [bandwidthLevel, setBandwidthLevel] = useState<'low' | 'medium' | 'high'>('medium');
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout>();

  // Scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Handle typing indicators
  const handleTyping = (value: string) => {
    setNewMessage(value);
    
    if (enableTypingIndicators && selectedRoom) {
      if (!isTyping && value.length > 0) {
        setIsTyping(true);
        // Emit typing start event
      }
      
      clearTimeout(typingTimeoutRef.current);
      typingTimeoutRef.current = setTimeout(() => {
        setIsTyping(false);
        // Emit typing stop event
      }, 1000);
    }
  };

  // Handle sending messages
  const handleSendMessage = () => {
    if (newMessage.trim() && selectedRoom) {
      const message: RealtimeMessage = {
        id: `msg_${Date.now()}`,
        content: newMessage.trim(),
        userId: currentUser.id,
        userName: currentUser.name,
        userAvatar: currentUser.avatar,
        timestamp: new Date(),
        type: 'text'
      };
      
      setMessages(prev => [...prev, message]);
      setNewMessage('');
      setIsTyping(false);
      
      onSendMessage?.(selectedRoom.id, message.content, message.type);
    }
  };

  // Handle room selection
  const handleRoomSelect = (room: RealtimeRoom) => {
    setSelectedRoom(room);
    setMessages([]); // Load messages for selected room
    onJoinRoom?.(room.id);
  };

  // Handle call actions
  const handleStartCall = (type: 'audio' | 'video') => {
    if (selectedRoom) {
      setIsInCall(true);
      setCallType(type);
      onStartCall?.(selectedRoom.id, type);
    }
  };

  const handleEndCall = () => {
    setIsInCall(false);
    setCallType(null);
    setIsMuted(false);
    setIsVideoEnabled(true);
    setIsScreenSharing(false);
    onEndCall?.('current-call');
  };

  const handleToggleMute = () => {
    setIsMuted(!isMuted);
    onToggleMute?.(!isMuted);
  };

  const handleToggleVideo = () => {
    setIsVideoEnabled(!isVideoEnabled);
    onToggleVideo?.(!isVideoEnabled);
  };

  const handleStartScreenShare = () => {
    if (selectedRoom) {
      setIsScreenSharing(true);
      onStartScreenShare?.(selectedRoom.id);
    }
  };

  const handleStopScreenShare = () => {
    setIsScreenSharing(false);
    onStopScreenShare?.(selectedRoom?.id || '');
  };

  // New handler functions for advanced features
  const handleMarkNotificationRead = (notificationId: string) => {
    onMarkNotificationRead?.(notificationId);
  };

  const handleClearNotifications = () => {
    onClearNotifications?.();
  };

  const handleRetryMessage = (messageId: string) => {
    onRetryMessage?.(messageId);
  };

  const handleClearMessageQueue = () => {
    onClearMessageQueue?.();
  };

  const handleReconnect = () => {
    onReconnect?.();
  };

  const handleOptimizeBandwidth = (level: 'low' | 'medium' | 'high') => {
    setBandwidthLevel(level);
    onOptimizeBandwidth?.(level);
  };

  const handleSyncDevice = (deviceId: string) => {
    onSyncDevice?.(deviceId);
  };

  const handleResolveSyncConflict = (deviceId: string, resolution: 'local' | 'remote') => {
    onResolveSyncConflict?.(deviceId, resolution);
  };

  const getConnectionQualityColor = (quality: string) => {
    switch (quality) {
      case 'excellent': return 'text-green-500';
      case 'good': return 'text-blue-500';
      case 'fair': return 'text-yellow-500';
      case 'poor': return 'text-red-500';
      default: return 'text-gray-500';
    }
  };

  const getSyncStatusColor = (status: string) => {
    switch (status) {
      case 'synced': return 'text-green-500';
      case 'syncing': return 'text-blue-500';
      case 'conflict': return 'text-red-500';
      case 'offline': return 'text-gray-500';
      default: return 'text-gray-500';
    }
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

  // Get status color
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'online': return 'bg-green-500';
      case 'away': return 'bg-yellow-500';
      case 'busy': return 'bg-red-500';
      default: return 'bg-gray-400';
    }
  };

  // Get status icon
  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'online': return <CheckCircle className="w-3 h-3" />;
      case 'away': return <Clock className="w-3 h-3" />;
      case 'busy': return <AlertCircle className="w-3 h-3" />;
      default: return <Circle className="w-3 h-3" />;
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
          <div className="flex items-center space-x-2">
            {isConnected ? (
              <Wifi className="w-4 h-4 text-green-500" />
            ) : (
              <WifiOff className="w-4 h-4 text-red-500" />
            )}
            <span className="text-sm font-medium">
              {isConnected ? 'Connected' : 'Disconnected'}
            </span>
          </div>
          <Badge variant="secondary" className="text-xs">
            {onlineUsers.length} online
          </Badge>
        </div>
        
        <div className="flex items-center space-x-2">
          {selectedRoom && enableCalls && !isInCall && (
            <>
              <Button
                size="sm"
                variant="outline"
                onClick={() => handleStartCall('audio')}
                className="flex items-center space-x-1"
              >
                <Phone className="w-4 h-4" />
                <span>Audio</span>
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => handleStartCall('video')}
                className="flex items-center space-x-1"
              >
                <Video className="w-4 h-4" />
                <span>Video</span>
              </Button>
            </>
          )}
          
          {isInCall && (
            <div className="flex items-center space-x-2">
              <Button
                size="sm"
                variant={isMuted ? "destructive" : "outline"}
                onClick={handleToggleMute}
              >
                {isMuted ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              </Button>
              <Button
                size="sm"
                variant={!isVideoEnabled ? "destructive" : "outline"}
                onClick={handleToggleVideo}
              >
                {isVideoEnabled ? <Video className="w-4 h-4" /> : <Video className="w-4 h-4" />}
              </Button>
              {enableScreenShare && (
                <Button
                  size="sm"
                  variant={isScreenSharing ? "default" : "outline"}
                  onClick={isScreenSharing ? handleStopScreenShare : handleStartScreenShare}
                >
                  <ScreenShare className="w-4 h-4" />
                </Button>
              )}
              <Button
                size="sm"
                variant="destructive"
                onClick={handleEndCall}
              >
                End Call
              </Button>
            </div>
          )}
          
          {enableNotifications && (
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setShowNotifications(!showNotifications)}
              className="relative"
            >
              <Bell className="w-4 h-4" />
              {notifications.filter(n => !n.isRead).length > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  {notifications.filter(n => !n.isRead).length}
                </span>
              )}
            </Button>
          )}
          
          {enableConnectionManagement && connectionStatus && (
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setShowConnectionStatus(!showConnectionStatus)}
            >
              <Wifi className={cn("w-4 h-4", getConnectionQualityColor(connectionStatus.connectionQuality))} />
            </Button>
          )}
          
          {enableMessageQueue && messageQueue.length > 0 && (
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setShowMessageQueue(!showMessageQueue)}
              className="relative"
            >
              <Clock className="w-4 h-4" />
              <span className="absolute -top-1 -right-1 bg-orange-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                {messageQueue.length}
              </span>
            </Button>
          )}
          
          {enableMultiDeviceSync && deviceSync.length > 0 && (
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setShowDeviceSync(!showDeviceSync)}
            >
              <Smartphone className="w-4 h-4" />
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

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar - Rooms */}
        <div className="w-1/3 border-r border-border flex flex-col">
          <div className="p-3 border-b border-border">
            <h3 className="font-medium text-sm">Rooms</h3>
          </div>
          <div className="flex-1 overflow-y-auto">
            {rooms.map((room) => (
              <div
                key={room.id}
                onClick={() => handleRoomSelect(room)}
                className={cn(
                  'p-3 cursor-pointer hover:bg-muted/50 border-b border-gray-100',
                  selectedRoom?.id === room.id && 'bg-blue-50 border-blue-200'
                )}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white text-xs font-medium">
                      {room.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="text-sm font-medium">{room.name}</p>
                      <p className="text-xs text-muted-foreground">{room.participants.length} members</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-1">
                    {room.participants.slice(0, 3).map((participant) => (
                      <div
                        key={participant.id}
                        className="relative"
                      >
                        <div className="w-6 h-6 bg-gray-300 rounded-full flex items-center justify-center text-xs">
                          {participant.name.charAt(0).toUpperCase()}
                        </div>
                        <div className={cn(
                          'absolute -bottom-1 -right-1 w-3 h-3 rounded-full border-2 border-white',
                          getStatusColor(participant.status)
                        )} />
                      </div>
                    ))}
                    {room.participants.length > 3 && (
                      <span className="text-xs text-muted-foreground">+{room.participants.length - 3}</span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Main Chat Area */}
        <div className="flex-1 flex flex-col">
          {selectedRoom ? (
            <>
              {/* Room Header */}
              <div className="p-3 border-b border-border">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-medium">{selectedRoom.name}</h3>
                    <p className="text-sm text-muted-foreground">{selectedRoom.description}</p>
                  </div>
                  <div className="flex items-center space-x-2">
                    {enableTypingIndicators && typingUsers.length > 0 && (
                      <div className="flex items-center space-x-1 text-sm text-muted-foreground">
                        <span>{typingUsers.join(', ')} is typing...</span>
                      </div>
                    )}
                    <Badge variant="secondary" className="text-xs">
                      {selectedRoom.participants.length} members
                    </Badge>
                  </div>
                </div>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {messages.map((message) => (
                  <div
                    key={message.id}
                    className={cn(
                      'flex space-x-3',
                      message.userId === currentUser.id && 'flex-row-reverse space-x-reverse'
                    )}
                  >
                    <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center text-xs font-medium">
                      {message.userName.charAt(0).toUpperCase()}
                    </div>
                    <div className={cn(
                      'flex-1 max-w-xs',
                      message.userId === currentUser.id && 'text-right'
                    )}>
                      <div className={cn(
                        'p-3 rounded-lg',
                        message.userId === currentUser.id
                          ? 'bg-blue-500 text-white'
                          : 'bg-gray-100 text-gray-900'
                      )}>
                        <p className="text-sm">{message.content}</p>
                        {message.isEdited && (
                          <p className="text-xs opacity-70 mt-1">(edited)</p>
                        )}
                      </div>
                      <div className="flex items-center space-x-1 mt-1">
                        <span className="text-xs text-muted-foreground">{message.userName}</span>
                        <span className="text-xs text-gray-400">
                          {message.timestamp.toLocaleTimeString()}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </div>

              {/* Message Input */}
              <div className="p-4 border-t border-border">
                <div className="flex items-center space-x-2">
                  <Input
                    value={newMessage}
                    onChange={(e) => handleTyping(e.target.value)}
                    placeholder="Type a message..."
                    onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                    className="flex-1"
                  />
                  <Button onClick={handleSendMessage} disabled={!newMessage.trim()}>
                    <MessageCircle className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-muted-foreground">
              <div className="text-center">
                <MessageCircle className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>Select a room to start chatting</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Settings Panel */}
      {showSettings && (
        <div className="absolute top-16 right-4 w-64 bg-card border border-border rounded-lg shadow-large p-4 z-50">
          <h4 className="font-medium mb-3">Real-time Settings</h4>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm">Typing Indicators</span>
              <input
                type="checkbox"
                checked={enableTypingIndicators}
                className="rounded"
                readOnly
              />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm">Message Reactions</span>
              <input
                type="checkbox"
                checked={enableReactions}
                className="rounded"
                readOnly
              />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm">Message Editing</span>
              <input
                type="checkbox"
                checked={enableMessageEditing}
                className="rounded"
                readOnly
              />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm">Video Calls</span>
              <input
                type="checkbox"
                checked={enableCalls}
                className="rounded"
                readOnly
              />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm">Screen Sharing</span>
              <input
                type="checkbox"
                checked={enableScreenShare}
                className="rounded"
                readOnly
              />
            </div>
          </div>
        </div>
      )}

      {/* Notifications Panel */}
      {showNotifications && (
        <div className="absolute top-16 right-4 w-80 bg-card border border-border rounded-lg shadow-large z-50">
          <div className="p-4 border-b border-border">
            <div className="flex items-center justify-between">
              <h4 className="font-semibold text-card-foreground">Notifications</h4>
              <div className="flex items-center space-x-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={handleClearNotifications}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setShowNotifications(false)}
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>
          <div className="max-h-96 overflow-y-auto">
            {notifications.length === 0 ? (
              <div className="p-4 text-center text-muted-foreground">
                <Bell className="w-8 h-8 mx-auto mb-2 opacity-50" />
                <p className="text-sm">No notifications</p>
              </div>
            ) : (
              <div className="space-y-1">
                {notifications.map((notification) => (
                  <div key={notification.id} className={cn(
                    "p-3 border-b border-border cursor-pointer hover:bg-muted/50",
                    !notification.isRead && "bg-blue-50 dark:bg-blue-950/20"
                  )} onClick={() => handleMarkNotificationRead(notification.id)}>
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center space-x-2">
                        <div className={cn(
                          "w-2 h-2 rounded-full",
                          notification.priority === 'high' ? 'bg-red-500' :
                          notification.priority === 'medium' ? 'bg-yellow-500' : 'bg-green-500'
                        )} />
                        <h5 className="font-medium text-card-foreground">{notification.title}</h5>
                      </div>
                      <span className="text-xs text-muted-foreground">{formatTimeAgo(notification.timestamp)}</span>
                    </div>
                    
                    <p className="text-sm text-muted-foreground mb-2">{notification.message}</p>
                    
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>From {notification.userName}</span>
                      <Badge variant="outline" className="text-xs">
                        {notification.type}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Connection Status Panel */}
      {showConnectionStatus && connectionStatus && (
        <div className="absolute top-16 right-4 w-80 bg-card border border-border rounded-lg shadow-large z-50">
          <div className="p-4 border-b border-border">
            <div className="flex items-center justify-between">
              <h4 className="font-semibold text-card-foreground">Connection Status</h4>
              <div className="flex items-center space-x-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={handleReconnect}
                  disabled={connectionStatus.isConnected}
                >
                  <RefreshCw className="w-4 h-4" />
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setShowConnectionStatus(false)}
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>
          <div className="p-4 space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center">
                <div className={cn("text-2xl font-bold", getConnectionQualityColor(connectionStatus.connectionQuality))}>
                  {connectionStatus.connectionQuality}
                </div>
                <div className="text-sm text-muted-foreground">Quality</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-primary">{connectionStatus.latency}ms</div>
                <div className="text-sm text-muted-foreground">Latency</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-primary">{connectionStatus.bandwidth}Mbps</div>
                <div className="text-sm text-muted-foreground">Bandwidth</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-primary">{connectionStatus.reconnectAttempts}</div>
                <div className="text-sm text-muted-foreground">Reconnects</div>
              </div>
            </div>
            
            <div>
              <h5 className="text-sm font-medium mb-2 text-card-foreground">Connection Type</h5>
              <Badge variant="outline" className="capitalize">
                {connectionStatus.connectionType}
              </Badge>
            </div>
            
            {connectionStatus.lastConnected && (
              <div>
                <h5 className="text-sm font-medium mb-2 text-card-foreground">Last Connected</h5>
                <span className="text-sm text-muted-foreground">{formatTimeAgo(connectionStatus.lastConnected)}</span>
              </div>
            )}
            
            {enableBandwidthOptimization && (
              <div>
                <h5 className="text-sm font-medium mb-2 text-card-foreground">Bandwidth Optimization</h5>
                <div className="flex space-x-2">
                  {(['low', 'medium', 'high'] as const).map((level) => (
                    <Button
                      key={level}
                      size="sm"
                      variant={bandwidthLevel === level ? 'default' : 'outline'}
                      onClick={() => handleOptimizeBandwidth(level)}
                      className="capitalize"
                    >
                      {level}
                    </Button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Message Queue Panel */}
      {showMessageQueue && (
        <div className="absolute top-16 right-4 w-80 bg-card border border-border rounded-lg shadow-large z-50">
          <div className="p-4 border-b border-border">
            <div className="flex items-center justify-between">
              <h4 className="font-semibold text-card-foreground">Message Queue</h4>
              <div className="flex items-center space-x-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={handleClearMessageQueue}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setShowMessageQueue(false)}
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>
          <div className="max-h-96 overflow-y-auto">
            {messageQueue.length === 0 ? (
              <div className="p-4 text-center text-muted-foreground">
                <Clock className="w-8 h-8 mx-auto mb-2 opacity-50" />
                <p className="text-sm">No queued messages</p>
              </div>
            ) : (
              <div className="space-y-1">
                {messageQueue.map((message) => (
                  <div key={message.id} className="p-3 border-b border-border">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h5 className="font-medium text-card-foreground">{message.content}</h5>
                        <p className="text-sm text-muted-foreground">Room: {message.roomId}</p>
                      </div>
                      <Badge variant={message.status === 'failed' ? 'destructive' : 'outline'} className="text-xs">
                        {message.status}
                      </Badge>
                    </div>
                    
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>{formatTimeAgo(message.timestamp)}</span>
                      <div className="flex items-center space-x-2">
                        <span>Retries: {message.retryCount}</span>
                        {message.status === 'failed' && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleRetryMessage(message.id)}
                          >
                            <RefreshCw className="w-3 h-3" />
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Device Sync Panel */}
      {showDeviceSync && (
        <div className="absolute top-16 right-4 w-80 bg-card border border-border rounded-lg shadow-large z-50">
          <div className="p-4 border-b border-border">
            <div className="flex items-center justify-between">
              <h4 className="font-semibold text-card-foreground">Device Sync</h4>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setShowDeviceSync(false)}
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
          </div>
          <div className="max-h-96 overflow-y-auto">
            {deviceSync.length === 0 ? (
              <div className="p-4 text-center text-muted-foreground">
                <Smartphone className="w-8 h-8 mx-auto mb-2 opacity-50" />
                <p className="text-sm">No devices synced</p>
              </div>
            ) : (
              <div className="space-y-1">
                {deviceSync.map((device) => (
                  <div key={device.deviceId} className="p-3 border-b border-border">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h5 className="font-medium text-card-foreground">{device.deviceName}</h5>
                        <p className="text-sm text-muted-foreground capitalize">{device.deviceType}</p>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Badge variant="outline" className="text-xs">
                          {device.syncStatus}
                        </Badge>
                        {device.isActive && (
                          <div className="w-2 h-2 bg-green-500 rounded-full" />
                        )}
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>{formatTimeAgo(device.lastSeen)}</span>
                      <div className="flex items-center space-x-2">
                        {device.syncStatus === 'conflict' && (
                          <>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleResolveSyncConflict(device.deviceId, 'local')}
                            >
                              Local
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleResolveSyncConflict(device.deviceId, 'remote')}
                            >
                              Remote
                            </Button>
                          </>
                        )}
                        {device.syncStatus === 'offline' && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleSyncDevice(device.deviceId)}
                          >
                            <RefreshCw className="w-3 h-3" />
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
