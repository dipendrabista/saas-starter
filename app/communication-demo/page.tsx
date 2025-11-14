/**
 * Communication Features Demo Page
 * 
 * A comprehensive demonstration of the Generic Communication System
 * showcasing all components and their capabilities
 */

'use client';

import React, { useState, useEffect } from 'react';
import {
  GenericChatSystem,
  GenericCommentSystem,
  GenericActivityFeed,
  GenericMentionsSystem,
  GenericMessageTemplates,
  GenericRealtimeCommunication,
  GenericPushNotifications,
  GenericVideoCalling,
  GenericAdvancedSearch,
  GenericVoiceMessages,
  GenericPollsSurveys,
  GenericFileCollaboration,
  GenericBotIntegration
} from '@/components/communication';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { Badge } from '@/components/common/Badge';
import { 
  MessageCircle,
  MessageSquare,
  Activity,
  AtSign,
  FileText,
  Settings,
  Play,
  Code,
  Palette,
  Maximize,
  Users,
  Workflow,
  Send,
  Heart,
  ThumbsUp,
  Edit,
  Trash2,
  Star,
  Calendar,
  User,
  BarChart3,
  Wifi,
  Phone,
  Video,
  Search,
  Shield,
  Clock,
  Monitor,
  Mic,
  Volume2,
  ScreenShare,
  Filter,
  Bookmark,
  Download,
  Share2,
  Eye,
  Archive,
  Lock,
  Square,
  Pause,
  Hash,
  Tag,
  Folder,
  RefreshCw,
  Save,
  SortAsc,
  SortDesc,
  X,
  Check,
  ChevronDown,
  ChevronUp,
  MoreHorizontal,
  PhoneCall,
  PhoneIncoming,
  PhoneOutgoing,
  PhoneMissed,
  VolumeX,
  MicOff,
  VideoOff,
  WifiOff,
  CheckCircle,
  AlertCircle,
  Circle,
  EyeOff,
  BellOff,
  Mail,
  Smartphone,
  XCircle,
  Info,
  Bell,
  Bot,
  FileAudio,
  PieChart,
  GitBranch,
  Zap,
  ThumbsDown,
  Image,
  Music,
  Link,
  ExternalLink,
  ArrowLeft,
  RotateCcw,
  Folder as FolderIcon,
  Globe,
  Key,
  Tablet,
  Headphones,
  Mic as MicIcon,
  Camera,
  CameraOff,
  PhoneOff,
  Video as VideoIcon,
  Monitor as MonitorIcon,
  Minimize,
  AlertTriangle,
  HelpCircle,
  Lightbulb,
  Target,
  Rocket,
  Wrench,
  Cog,
  Database,
  Cloud,
  Server,
  Network,
  Signal,
  Battery,
  Power,
  PowerOff,
  PlayCircle,
  PauseCircle,
  StopCircle,
  SkipBack,
  SkipForward,
  Repeat,
  Shuffle,
  Volume1,
  Volume2 as Volume2Icon,
  VolumeX as VolumeXIcon,
  Mic as MicIcon2,
  Headphones as HeadphonesIcon,
  Speaker,
  Radio,
  Music as MusicIcon,
  Disc,
  Headphones as HeadphonesIcon2,
  Speaker as SpeakerIcon,
  Radio as RadioIcon,
  Music as MusicIcon2,
  Disc as DiscIcon,
} from 'lucide-react';
import { cn } from '@/lib/utils';

export default function CommunicationDemoPage() {
  const [activeComponent, setActiveComponent] = useState<string>('chat');
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [sampleRooms, setSampleRooms] = useState<any[]>([]);
  const [sampleComments, setSampleComments] = useState<any[]>([]);
  const [sampleActivities, setSampleActivities] = useState<any[]>([]);
  const [sampleMentions, setSampleMentions] = useState<any[]>([]);
  const [sampleTemplates, setSampleTemplates] = useState<any[]>([]);
  const [sampleUsers, setSampleUsers] = useState<any[]>([]);

  // Load data from API
  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        
        // Load current user (you can replace this with actual auth)
        const userResponse = await fetch('/api/auth/me');
        if (userResponse.ok) {
          const user = await userResponse.json();
          setCurrentUser(user);
        } else {
          // Fallback for demo
          setCurrentUser({
            id: 'demo-user',
            name: 'Demo User',
            email: 'demo@example.com',
            avatar: undefined,
            status: 'online' as const,
            role: 'Admin'
          });
        }

        // Load chat rooms
        const roomsResponse = await fetch('/api/communication/chat/rooms');
        if (roomsResponse.ok) {
          const rooms = await roomsResponse.json();
          setSampleRooms(rooms);
        }

        // Load comments
        const commentsResponse = await fetch('/api/communication/comments');
        if (commentsResponse.ok) {
          const comments = await commentsResponse.json();
          setSampleComments(comments);
        }

        // Load activities
        const activitiesResponse = await fetch('/api/communication/activity');
        if (activitiesResponse.ok) {
          const activities = await activitiesResponse.json();
          setSampleActivities(activities);
        }

        // Load mentions
        const mentionsResponse = await fetch('/api/communication/mentions');
        if (mentionsResponse.ok) {
          const mentions = await mentionsResponse.json();
          setSampleMentions(mentions);
        }

        // Load templates
        const templatesResponse = await fetch('/api/communication/templates');
        if (templatesResponse.ok) {
          const templates = await templatesResponse.json();
          setSampleTemplates(templates);
        }

        // Load users (you might have a separate users API)
        setSampleUsers([
          {
            id: 'user-1',
            name: 'Jane Smith',
            email: 'jane@example.com',
            avatar: undefined,
            status: 'online' as const,
            role: 'Manager'
          },
          {
            id: 'user-2',
            name: 'Mike Johnson',
            email: 'mike@example.com',
            avatar: undefined,
            status: 'away' as const,
            role: 'Developer'
          },
          {
            id: 'user-3',
            name: 'Sarah Wilson',
            email: 'sarah@example.com',
            avatar: undefined,
            status: 'busy' as const,
            role: 'Designer'
          }
        ]);

      } catch (error) {
        console.error('Failed to load communication data:', error);
        // Set fallback data
        setCurrentUser({
          id: 'demo-user',
          name: 'Demo User',
          email: 'demo@example.com',
          avatar: undefined,
          status: 'online' as const,
          role: 'Admin'
        });
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);


  // Event handlers with actual API calls
  const handleSendMessage = async (roomId: string, content: string, type?: string, replyTo?: string) => {
    try {
      const response = await fetch(`/api/communication/chat/rooms/${roomId}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content, type, replyToId: replyTo })
      });
      
      if (response.ok) {
        // Refresh rooms to show updated last message
        const roomsResponse = await fetch('/api/communication/chat/rooms');
        if (roomsResponse.ok) {
          const rooms = await roomsResponse.json();
          setSampleRooms(rooms);
        }
      }
    } catch (error) {
      console.error('Failed to send message:', error);
    }
  };

  const handleCreateRoom = async (name: string, type: string, participants: string[]) => {
    try {
      const response = await fetch('/api/communication/chat/rooms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, type, participants })
      });
      
      if (response.ok) {
        const newRoom = await response.json();
        setSampleRooms(prev => [...prev, newRoom]);
      }
    } catch (error) {
      console.error('Failed to create room:', error);
    }
  };

  const handleAddComment = async (content: string, parentId?: string) => {
    try {
      const response = await fetch('/api/communication/comments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          content, 
          contentType: 'file', 
          contentId: 'file-1', 
          parentId 
        })
      });
      
      if (response.ok) {
        const newComment = await response.json();
        setSampleComments(prev => [...prev, newComment]);
      }
    } catch (error) {
      console.error('Failed to add comment:', error);
    }
  };

  const handleEditComment = async (commentId: string, content: string) => {
    try {
      const response = await fetch(`/api/communication/comments/${commentId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content })
      });
      
      if (response.ok) {
        const updatedComment = await response.json();
        setSampleComments(prev => 
          prev.map(comment => 
            comment.id === commentId ? updatedComment : comment
          )
        );
      }
    } catch (error) {
      console.error('Failed to edit comment:', error);
    }
  };

  const handleDeleteComment = async (commentId: string) => {
    try {
      const response = await fetch(`/api/communication/comments/${commentId}`, {
        method: 'DELETE'
      });
      
      if (response.ok) {
        setSampleComments(prev => prev.filter(comment => comment.id !== commentId));
      }
    } catch (error) {
      console.error('Failed to delete comment:', error);
    }
  };

  const handleReactToComment = async (commentId: string, emoji: string) => {
    try {
      const response = await fetch(`/api/communication/comments/${commentId}/reactions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ emoji })
      });
      
      if (response.ok) {
        // Refresh comments to show updated reactions
        const commentsResponse = await fetch('/api/communication/comments');
        if (commentsResponse.ok) {
          const comments = await commentsResponse.json();
          setSampleComments(comments);
        }
      }
    } catch (error) {
      console.error('Failed to react to comment:', error);
    }
  };

  const handleMentionUser = async (userId: string, contextType: string, contextId: string, content: string) => {
    try {
      const response = await fetch('/api/communication/mentions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          mentionedUserId: userId, 
          contextType, 
          contextId, 
          content 
        })
      });
      
      if (response.ok) {
        const newMention = await response.json();
        setSampleMentions(prev => [...prev, newMention]);
      }
    } catch (error) {
      console.error('Failed to mention user:', error);
    }
  };

  const handleMarkAsRead = async (mentionId: string) => {
    try {
      const response = await fetch(`/api/communication/mentions/${mentionId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isRead: true })
      });
      
      if (response.ok) {
        setSampleMentions(prev => 
          prev.map(mention => 
            mention.id === mentionId 
              ? { ...mention, isRead: true, readAt: new Date() }
              : mention
          )
        );
      }
    } catch (error) {
      console.error('Failed to mark as read:', error);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      const response = await fetch('/api/communication/mentions/mark-all-read', {
        method: 'POST'
      });
      
      if (response.ok) {
        setSampleMentions(prev => 
          prev.map(mention => ({ 
            ...mention, 
            isRead: true, 
            readAt: new Date() 
          }))
        );
      }
    } catch (error) {
      console.error('Failed to mark all as read:', error);
    }
  };

  const handleUpdateSettings = async (settings: any) => {
    try {
      const response = await fetch('/api/communication/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings)
      });
      
      if (response.ok) {
        console.log('Settings updated successfully');
      }
    } catch (error) {
      console.error('Failed to update settings:', error);
    }
  };

  const handleCreateTemplate = async (template: any) => {
    try {
      const response = await fetch('/api/communication/templates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(template)
      });
      
      if (response.ok) {
        const newTemplate = await response.json();
        setSampleTemplates(prev => [...prev, newTemplate]);
      }
    } catch (error) {
      console.error('Failed to create template:', error);
    }
  };

  const handleUpdateTemplate = async (templateId: string, template: any) => {
    try {
      const response = await fetch(`/api/communication/templates/${templateId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(template)
      });
      
      if (response.ok) {
        const updatedTemplate = await response.json();
        setSampleTemplates(prev => 
          prev.map(t => t.id === templateId ? updatedTemplate : t)
        );
      }
    } catch (error) {
      console.error('Failed to update template:', error);
    }
  };

  const handleDeleteTemplate = async (templateId: string) => {
    try {
      const response = await fetch(`/api/communication/templates/${templateId}`, {
        method: 'DELETE'
      });
      
      if (response.ok) {
        setSampleTemplates(prev => prev.filter(t => t.id !== templateId));
      }
    } catch (error) {
      console.error('Failed to delete template:', error);
    }
  };

  const handleUseTemplate = async (templateId: string, variables: any, contextType: string, contextId?: string) => {
    try {
      const response = await fetch(`/api/communication/templates/${templateId}/use`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ variables, contextType, contextId })
      });
      
      if (response.ok) {
        // Update template usage count
        setSampleTemplates(prev => 
          prev.map(t => 
            t.id === templateId 
              ? { ...t, usageCount: t.usageCount + 1, lastUsedAt: new Date() }
              : t
          )
        );
      }
    } catch (error) {
      console.error('Failed to use template:', error);
    }
  };

  const handleCopyTemplate = async (templateId: string) => {
    try {
      const response = await fetch(`/api/communication/templates/${templateId}/copy`, {
        method: 'POST'
      });
      
      if (response.ok) {
        const copiedTemplate = await response.json();
        setSampleTemplates(prev => [...prev, copiedTemplate]);
      }
    } catch (error) {
      console.error('Failed to copy template:', error);
    }
  };

  const components = [
    {
      id: 'chat',
      name: 'Chat System',
      description: 'Real-time messaging with rooms and participants',
      icon: MessageCircle,
      color: 'bg-blue-500'
    },
    {
      id: 'comments',
      name: 'Comment System',
      description: 'Threaded comments with reactions and mentions',
      icon: MessageSquare,
      color: 'bg-green-500'
    },
    {
      id: 'activity',
      name: 'Activity Feed',
      description: 'User activity stream with filtering',
      icon: Activity,
      color: 'bg-orange-500'
    },
    {
      id: 'mentions',
      name: 'Mentions System',
      description: '@user mentions with notifications',
      icon: AtSign,
      color: 'bg-purple-500'
    },
    {
      id: 'templates',
      name: 'Message Templates',
      description: 'Predefined messages with variables',
      icon: FileText,
      color: 'bg-indigo-500'
    },
    {
      id: 'realtime',
      name: 'Real-time Communication',
      description: 'Advanced WebSocket-based real-time features',
      icon: Wifi,
      color: 'bg-cyan-500'
    },
    {
      id: 'notifications',
      name: 'Push Notifications',
      description: 'Advanced notification management',
      icon: Bell,
      color: 'bg-pink-500'
    },
    {
      id: 'calling',
      name: 'Video/Audio Calling',
      description: 'WebRTC-based calling system',
      icon: Phone,
      color: 'bg-red-500'
    },
        {
          id: 'search',
          name: 'Advanced Search',
          description: 'Comprehensive content search',
          icon: Search,
          color: 'bg-teal-500'
        },
        {
          id: 'voice',
          name: 'Voice Messages',
          description: 'Audio messaging with transcription',
          icon: Mic,
          color: 'bg-indigo-500'
        },
        {
          id: 'polls',
          name: 'Polls & Surveys',
          description: 'Interactive polls and voting',
          icon: BarChart3,
          color: 'bg-purple-500'
        },
        {
          id: 'files',
          name: 'File Collaboration',
          description: 'Version control and collaboration',
          icon: Folder,
          color: 'bg-orange-500'
        },
        {
          id: 'bots',
          name: 'Bot Integration',
          description: 'AI assistants and automation',
          icon: Bot,
          color: 'bg-pink-500'
        }
  ];

  const renderComponent = () => {
    switch (activeComponent) {
      case 'chat':
        return (
          <GenericChatSystem
            currentUser={currentUser}
            rooms={sampleRooms}
            onSendMessage={handleSendMessage}
            onCreateRoom={handleCreateRoom}
            theme="modern"
            size="lg"
          />
        );
      
      case 'comments':
        return (
          <GenericCommentSystem
            contentType="file"
            contentId="file-1"
            currentUser={currentUser}
            comments={sampleComments}
            onAddComment={handleAddComment}
            onEditComment={handleEditComment}
            onDeleteComment={handleDeleteComment}
            onReactToComment={handleReactToComment}
            theme="modern"
            size="lg"
          />
        );
      
      case 'activity':
        return (
          <GenericActivityFeed
            userId={currentUser.id}
            onRefresh={async () => console.log('Refresh activity feed')}
            onLoadMore={async () => console.log('Load more activities')}
            theme="modern"
            size="lg"
          />
        );
      
      case 'mentions':
        return (
          <GenericMentionsSystem
            currentUser={currentUser}
            users={sampleUsers}
            mentions={sampleMentions}
            onMentionUser={handleMentionUser}
            onMarkAsRead={handleMarkAsRead}
            onMarkAllAsRead={handleMarkAllAsRead}
            onUpdateSettings={handleUpdateSettings}
            theme="modern"
            size="lg"
          />
        );
      
      case 'templates':
        return (
          <GenericMessageTemplates
            currentUser={currentUser}
            templates={sampleTemplates}
            onCreateTemplate={handleCreateTemplate}
            onUpdateTemplate={handleUpdateTemplate}
            onDeleteTemplate={handleDeleteTemplate}
            onUseTemplate={handleUseTemplate}
            onCopyTemplate={handleCopyTemplate}
            theme="modern"
            size="lg"
          />
        );
      
      case 'realtime':
        return (
          <GenericRealtimeCommunication
            currentUser={currentUser}
            rooms={sampleRooms}
            onSendMessage={handleSendMessage}
            onJoinRoom={(roomId) => console.log('Join room:', roomId)}
            onLeaveRoom={(roomId) => console.log('Leave room:', roomId)}
            onStartCall={(roomId, type) => console.log('Start call:', roomId, type)}
            onEndCall={(callId) => console.log('End call:', callId)}
            onStartScreenShare={(roomId) => console.log('Start screen share:', roomId)}
            onStopScreenShare={(roomId) => console.log('Stop screen share:', roomId)}
            onToggleMute={(muted) => console.log('Toggle mute:', muted)}
            onToggleVideo={(enabled) => console.log('Toggle video:', enabled)}
            className="h-full"
            theme="default"
            size="lg"
            enableCalls={true}
            enableScreenShare={true}
            enableTypingIndicators={true}
            enableReactions={true}
            enableMessageEditing={true}
          />
        );
      
      case 'notifications':
        return (
          <GenericPushNotifications
            notifications={[]}
            settings={{
              enableNotifications: true,
              enableSound: true,
              enableEmail: true,
              enablePush: true,
              enableDesktop: true,
              enableMobile: true,
              quietHours: { enabled: false, start: '22:00', end: '08:00' },
              notificationTypes: {
                chat: true,
                mention: true,
                invite: true,
                system: true,
                call: true,
                reminder: true
              },
              priorityFilter: 'all'
            }}
            onUpdateSettings={(settings) => console.log('Update settings:', settings)}
            onMarkAsRead={(id) => console.log('Mark as read:', id)}
            onMarkAllAsRead={() => console.log('Mark all as read')}
            onArchive={(id) => console.log('Archive:', id)}
            onDelete={(id) => console.log('Delete:', id)}
            onAction={(id, action) => console.log('Action:', id, action)}
            onSubscribe={() => console.log('Subscribe')}
            onUnsubscribe={() => console.log('Unsubscribe')}
            className="h-full"
            theme="default"
            size="lg"
            enableSettings={true}
            enableFiltering={true}
            enableSearch={true}
            enableBulkActions={true}
          />
        );
      
      case 'calling':
        return (
          <GenericVideoCalling
            currentUser={currentUser}
            activeCall={undefined}
            callHistory={[]}
            onStartCall={(roomId, type) => console.log('Start call:', roomId, type)}
            onEndCall={(callId) => console.log('End call:', callId)}
            onAnswerCall={(callId) => console.log('Answer call:', callId)}
            onRejectCall={(callId) => console.log('Reject call:', callId)}
            onToggleMute={(muted) => console.log('Toggle mute:', muted)}
            onToggleVideo={(enabled) => console.log('Toggle video:', enabled)}
            onToggleScreenShare={(enabled) => console.log('Toggle screen share:', enabled)}
            onStartRecording={(callId) => console.log('Start recording:', callId)}
            onStopRecording={(callId) => console.log('Stop recording:', callId)}
            onInviteParticipant={(callId, userId) => console.log('Invite participant:', callId, userId)}
            onRemoveParticipant={(callId, userId) => console.log('Remove participant:', callId, userId)}
            onLockCall={(callId, locked) => console.log('Lock call:', callId, locked)}
            onDownloadRecording={(url) => console.log('Download recording:', url)}
            onShareRecording={(url) => console.log('Share recording:', url)}
            className="h-full"
            theme="default"
            size="lg"
            enableRecording={true}
            enableScreenShare={true}
            enableInvites={true}
            enableCallHistory={true}
            enableCallControls={true}
          />
        );
      
      case 'search':
        return (
          <GenericAdvancedSearch
            results={[]}
            stats={{
              totalResults: 0,
              resultsByType: { messages: 0, comments: 0 },
              resultsByUser: {},
              resultsByRoom: {},
              searchTime: 0
            }}
            filters={{}}
            onSearch={(filters) => console.log('Search:', filters)}
            onFilterChange={(filters) => console.log('Filter change:', filters)}
            onResultClick={(result) => console.log('Result click:', result)}
            onSaveSearch={(name, filters) => console.log('Save search:', name, filters)}
            onLoadSavedSearch={(id) => console.log('Load saved search:', id)}
            savedSearches={[]}
            className="h-full"
            theme="default"
            size="lg"
            enableAdvancedFilters={true}
            enableSavedSearches={true}
            enableAnalytics={true}
            enableExport={true}
          />
        );

      case 'voice':
        return (
          <GenericVoiceMessages
            messages={[]}
            currentUser={currentUser}
            onSendVoiceMessage={(audioBlob, duration) => console.log('Send voice message:', audioBlob, duration)}
            onDeleteVoiceMessage={(messageId) => console.log('Delete voice message:', messageId)}
            onTranscribeMessage={(messageId) => console.log('Transcribe message:', messageId)}
            onDownloadMessage={(messageId) => console.log('Download message:', messageId)}
            onShareMessage={(messageId) => console.log('Share message:', messageId)}
            onViewAnalytics={(messageId) => console.log('View analytics:', messageId)}
            onUpdateAccessibility={(messageId, accessibility) => console.log('Update accessibility:', messageId, accessibility)}
            settings={{
              quality: 'high',
              format: 'mp3',
              enableTranscription: true,
              enableWaveform: true,
              enableNoiseReduction: true,
              enableEchoCancellation: true,
              maxDuration: 300,
              autoPlay: false,
              volume: 0.8,
              enableAnalytics: true,
              enableAccessibility: true,
              defaultLanguage: 'en',
              autoGenerateCaptions: true,
              enableAudioDescription: true
            }}
            onUpdateSettings={(settings) => console.log('Update settings:', settings)}
            className="h-full"
            theme="default"
            size="lg"
            enableRecording={true}
            enableTranscription={true}
            enableWaveform={true}
            enablePlayback={true}
            enableDownload={true}
            enableSharing={true}
            enableAnalytics={true}
            enableAccessibility={true}
          />
        );

      case 'polls':
        return (
          <GenericPollsSurveys
            polls={[]}
            responses={[]}
            currentUser={currentUser}
            onCreatePoll={(poll) => console.log('Create poll:', poll)}
            onVote={(pollId, selections, comment) => console.log('Vote:', pollId, selections, comment)}
            onUpdatePoll={(pollId, updates) => console.log('Update poll:', pollId, updates)}
            onDeletePoll={(pollId) => console.log('Delete poll:', pollId)}
            onClosePoll={(pollId) => console.log('Close poll:', pollId)}
            onExportResults={(pollId) => console.log('Export results:', pollId)}
            onSharePoll={(pollId) => console.log('Share poll:', pollId)}
            onViewAnalytics={(pollId) => console.log('View analytics:', pollId)}
            onManagePoll={(pollId) => console.log('Manage poll:', pollId)}
            onCreateTemplate={(poll) => console.log('Create template:', poll)}
            onUseTemplate={(templateId) => console.log('Use template:', templateId)}
            onApprovePoll={(pollId) => console.log('Approve poll:', pollId)}
            onRejectPoll={(pollId, reason) => console.log('Reject poll:', pollId, reason)}
            className="h-full"
            theme="default"
            size="lg"
            enableCreation={true}
            enableVoting={true}
            enableComments={true}
            enableAnalytics={true}
            enableExport={true}
            enableSharing={true}
            enableManagement={true}
            enableTemplates={true}
            enableApproval={true}
          />
        );

      case 'files':
        return (
          <GenericFileCollaboration
            files={[]}
            currentUser={currentUser}
            onUploadFile={(file, folderId) => console.log('Upload file:', file, folderId)}
            onDownloadFile={(fileId, versionId) => console.log('Download file:', fileId, versionId)}
            onShareFile={(fileId, permissions) => console.log('Share file:', fileId, permissions)}
            onEditFile={(fileId) => console.log('Edit file:', fileId)}
            onDeleteFile={(fileId) => console.log('Delete file:', fileId)}
            onRenameFile={(fileId, newName) => console.log('Rename file:', fileId, newName)}
            onMoveFile={(fileId, folderId) => console.log('Move file:', fileId, folderId)}
            onCopyFile={(fileId) => console.log('Copy file:', fileId)}
            onAddComment={(fileId, content, position) => console.log('Add comment:', fileId, content, position)}
            onResolveComment={(commentId) => console.log('Resolve comment:', commentId)}
            onReplyToComment={(commentId, content) => console.log('Reply to comment:', commentId, content)}
            onAddCollaborator={(fileId, userId, role) => console.log('Add collaborator:', fileId, userId, role)}
            onRemoveCollaborator={(fileId, userId) => console.log('Remove collaborator:', fileId, userId)}
            onUpdatePermissions={(fileId, userId, permissions) => console.log('Update permissions:', fileId, userId, permissions)}
            onCreateVersion={(fileId, file, changes) => console.log('Create version:', fileId, file, changes)}
            onRestoreVersion={(fileId, versionId) => console.log('Restore version:', fileId, versionId)}
            onLockFile={(fileId) => console.log('Lock file:', fileId)}
            onUnlockFile={(fileId) => console.log('Unlock file:', fileId)}
            className="h-full"
            theme="default"
            size="lg"
            enableUpload={true}
            enableVersionControl={true}
            enableComments={true}
            enableCollaboration={true}
            enableRealTime={true}
            enableAnalytics={true}
          />
        );

      case 'bots':
        return (
          <GenericBotIntegration
            bots={[]}
            currentUser={currentUser}
            onCreateBot={(bot) => console.log('Create bot:', bot)}
            onUpdateBot={(botId, updates) => console.log('Update bot:', botId, updates)}
            onDeleteBot={(botId) => console.log('Delete bot:', botId)}
            onToggleBot={(botId, active) => console.log('Toggle bot:', botId, active)}
            onExecuteCommand={(botId, commandId, parameters) => console.log('Execute command:', botId, commandId, parameters)}
            onRunWorkflow={(botId, workflowId) => console.log('Run workflow:', botId, workflowId)}
            onTestBot={(botId, message) => console.log('Test bot:', botId, message)}
            onExportBot={(botId) => console.log('Export bot:', botId)}
            onImportBot={(botConfig) => console.log('Import bot:', botConfig)}
            onShareBot={(botId) => console.log('Share bot:', botId)}
            className="h-full"
            theme="default"
            size="lg"
            enableCreation={true}
            enableTesting={true}
            enableAnalytics={true}
            enableExport={true}
            enableSharing={true}
          />
        );
      
      default:
        return null;
    }
  };

  if (loading) {
    return (
      <div className="space-y-6 max-w-7xl mx-auto p-6">
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading communication features...</p>
        </div>
      </div>
    );
  }

  if (!currentUser) {
    return (
      <div className="space-y-6 max-w-7xl mx-auto p-6">
        <div className="text-center py-12">
          <p className="text-red-600">Failed to load user data. Please refresh the page.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto p-6">
      {/* Header */}
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
          Communication Features Demo
        </h1>
        <p className="text-xl text-gray-600 max-w-3xl mx-auto">
          Comprehensive communication system with real-time messaging, threaded comments, 
          activity feeds, mentions, and message templates
        </p>
        <div className="flex justify-center gap-2">
          <Badge variant="outline" className="px-3 py-1">
            <Code className="h-3 w-3 mr-1" />
            Reusable Components
          </Badge>
          <Badge variant="outline" className="px-3 py-1">
            <Palette className="h-3 w-3 mr-1" />
            Multiple Themes
          </Badge>
          <Badge variant="outline" className="px-3 py-1">
            <Maximize className="h-3 w-3 mr-1" />
            Responsive Design
          </Badge>
          <Badge variant="outline" className="px-3 py-1">
            <Settings className="h-3 w-3 mr-1" />
            Production Ready
          </Badge>
        </div>
      </div>

      {/* Component Navigation */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Play className="h-5 w-5" />
            Available Components
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {components.map((component) => (
              <div
                key={component.id}
                className={cn(
                  "p-4 border rounded-lg cursor-pointer transition-all hover:shadow-md",
                  activeComponent === component.id
                    ? "border-blue-500 bg-blue-50"
                    : "border-gray-200 hover:border-gray-300"
                )}
                onClick={() => setActiveComponent(component.id)}
              >
                <div className="flex items-center gap-3 mb-2">
                  <div className={cn("p-2 rounded-lg text-white", component.color)}>
                    <component.icon className="h-5 w-5" />
                  </div>
                  <h3 className="font-medium">{component.name}</h3>
                </div>
                <p className="text-sm text-gray-600">{component.description}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Component Demo */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            {React.createElement(components.find(c => c.id === activeComponent)?.icon || MessageCircle, {
              className: "h-5 w-5"
            })}
            {components.find(c => c.id === activeComponent)?.name} Demo
          </CardTitle>
        </CardHeader>
        <CardContent>
          {renderComponent()}
        </CardContent>
      </Card>

      {/* Features Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5" />
            Features Overview
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="space-y-3">
              <h4 className="font-medium flex items-center gap-2">
                <MessageCircle className="h-4 w-4 text-blue-500" />
                Chat System
              </h4>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Real-time messaging</li>
                <li>• Multiple room types</li>
                <li>• Message reactions</li>
                <li>• File attachments</li>
                <li>• Message threading</li>
                <li>• Typing indicators</li>
                <li>• Message status</li>
                <li>• Message search</li>
                <li>• Message editing</li>
                <li>• Message deletion</li>
              </ul>
            </div>
            
            <div className="space-y-3">
              <h4 className="font-medium flex items-center gap-2">
                <MessageSquare className="h-4 w-4 text-green-500" />
                Comment System
              </h4>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Threaded comments</li>
                <li>• Comment reactions</li>
                <li>• @user mentions</li>
                <li>• Edit/delete comments</li>
                <li>• File attachments</li>
                <li>• Nested replies</li>
                <li>• Comment moderation</li>
                <li>• Rich text support</li>
                <li>• Comment analytics</li>
              </ul>
            </div>
            
            <div className="space-y-3">
              <h4 className="font-medium flex items-center gap-2">
                <Activity className="h-4 w-4 text-orange-500" />
                Activity Feed
              </h4>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Real-time updates</li>
                <li>• Advanced filtering</li>
                <li>• Search functionality</li>
                <li>• Pagination support</li>
                <li>• Rich metadata</li>
                <li>• Privacy controls</li>
                <li>• Activity types</li>
                <li>• Activity aggregation</li>
                <li>• Export capabilities</li>
              </ul>
            </div>
            
            <div className="space-y-3">
              <h4 className="font-medium flex items-center gap-2">
                <AtSign className="h-4 w-4 text-purple-500" />
                Mentions System
              </h4>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• @user mentions</li>
                <li>• Notification system</li>
                <li>• Read/unread status</li>
                <li>• Context awareness</li>
                <li>• User search</li>
                <li>• Settings management</li>
                <li>• Mention analytics</li>
                <li>• Bulk mention actions</li>
              </ul>
            </div>
            
            <div className="space-y-3">
              <h4 className="font-medium flex items-center gap-2">
                <FileText className="h-4 w-4 text-indigo-500" />
                Message Templates
              </h4>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Variable substitution</li>
                <li>• Category organization</li>
                <li>• Usage tracking</li>
                <li>• Template sharing</li>
                <li>• Analytics dashboard</li>
                <li>• Copy/edit templates</li>
                <li>• Template versioning</li>
                <li>• Template permissions</li>
              </ul>
            </div>
            
            <div className="space-y-3">
              <h4 className="font-medium flex items-center gap-2">
                <Wifi className="h-4 w-4 text-cyan-500" />
                Real-time Communication
              </h4>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• WebSocket support</li>
                <li>• Typing indicators</li>
                <li>• User presence</li>
                <li>• Live notifications</li>
                <li>• Connection management</li>
                <li>• Message queuing</li>
                <li>• Bandwidth optimization</li>
                <li>• Multi-device sync</li>
              </ul>
            </div>
            
            <div className="space-y-3">
              <h4 className="font-medium flex items-center gap-2">
                <Bell className="h-4 w-4 text-pink-500" />
                Push Notifications
              </h4>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Browser notifications</li>
                <li>• Mobile notifications</li>
                <li>• Notification preferences</li>
                <li>• Quiet hours</li>
                <li>• Notification history</li>
                <li>• Delivery tracking</li>
                <li>• Notification analytics</li>
                <li>• Bulk notification management</li>
              </ul>
            </div>
            
            <div className="space-y-3">
              <h4 className="font-medium flex items-center gap-2">
                <Phone className="h-4 w-4 text-red-500" />
                Video/Audio Calling
              </h4>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• WebRTC integration</li>
                <li>• Screen sharing</li>
                <li>• Call recording</li>
                <li>• Call management</li>
                <li>• Call quality monitoring</li>
                <li>• Multi-participant calls</li>
                <li>• Call history</li>
                <li>• Call scheduling</li>
              </ul>
            </div>
            
            <div className="space-y-3">
              <h4 className="font-medium flex items-center gap-2">
                <Search className="h-4 w-4 text-teal-500" />
                Advanced Search
              </h4>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Full-text search</li>
                <li>• Advanced filtering</li>
                <li>• Saved searches</li>
                <li>• Search suggestions</li>
                <li>• Search analytics</li>
                <li>• Search permissions</li>
                <li>• Export search results</li>
                <li>• Search history</li>
              </ul>
            </div>
            
            <div className="space-y-3">
              <h4 className="font-medium flex items-center gap-2">
                <Mic className="h-4 w-4 text-indigo-500" />
                Voice Messages
              </h4>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Audio recording</li>
                <li>• Audio transcription</li>
                <li>• Audio playback</li>
                <li>• Audio quality settings</li>
                <li>• Voice message management</li>
                <li>• Audio compression</li>
                <li>• Voice message analytics</li>
                <li>• Accessibility features</li>
              </ul>
            </div>
            
            <div className="space-y-3">
              <h4 className="font-medium flex items-center gap-2">
                <BarChart3 className="h-4 w-4 text-purple-500" />
                Polls & Surveys
              </h4>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Interactive polls</li>
                <li>• Survey creation</li>
                <li>• Voting system</li>
                <li>• Result visualization</li>
                <li>• Poll analytics</li>
                <li>• Poll management</li>
                <li>• Survey templates</li>
                <li>• Response export</li>
              </ul>
            </div>
            
            <div className="space-y-3">
              <h4 className="font-medium flex items-center gap-2">
                <Folder className="h-4 w-4 text-orange-500" />
                File Collaboration
              </h4>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Version control</li>
                <li>• Collaborative editing</li>
                <li>• File comments</li>
                <li>• File permissions</li>
                <li>• File locking</li>
                <li>• Change tracking</li>
                <li>• Collaboration analytics</li>
                <li>• File sharing</li>
              </ul>
            </div>
            
            <div className="space-y-3">
              <h4 className="font-medium flex items-center gap-2">
                <Bot className="h-4 w-4 text-pink-500" />
                Bot Integration
              </h4>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• AI assistants</li>
                <li>• Automation workflows</li>
                <li>• Bot commands</li>
                <li>• Bot analytics</li>
                <li>• Bot management</li>
                <li>• Integration APIs</li>
                <li>• Bot templates</li>
                <li>• Custom bot creation</li>
              </ul>
            </div>
            
            <div className="space-y-3">
              <h4 className="font-medium flex items-center gap-2">
                <Settings className="h-4 w-4 text-gray-500" />
                System Features
              </h4>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Database-driven</li>
                <li>• Multi-tenant support</li>
                <li>• Role-based access</li>
                <li>• Real-time updates</li>
                <li>• Mobile responsive</li>
                <li>• API integration</li>
                <li>• Webhook support</li>
                <li>• Analytics & reporting</li>
                <li>• Security & encryption</li>
                <li>• Scalability</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
