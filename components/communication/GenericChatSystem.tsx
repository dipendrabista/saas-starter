/**
 * Generic Chat System Component
 * 
 * Real-time messaging system with rooms, participants, and rich features
 */

'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { Badge } from '@/components/common/Badge';
import { Input } from '@/components/common/Input';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/common/Avatar';
import { 
  MessageCircle, 
  Send, 
  Smile, 
  Paperclip, 
  MoreVertical,
  Users,
  Settings,
  Search,
  Phone,
  Video,
  Pin,
  Archive,
  Trash2,
  Edit,
  Reply,
  Heart,
  ThumbsUp,
  ThumbsDown,
  Plus,
  X,
  Check,
  CheckCheck,
  Clock,
  Circle,
} from 'lucide-react';
import { cn } from '@/lib/utils';

export interface ChatUser {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  status: 'online' | 'offline' | 'away' | 'busy';
  lastSeen?: Date;
}

export interface ChatRoom {
  id: string;
  name: string;
  description?: string;
  type: 'direct' | 'group' | 'channel' | 'project' | 'support';
  avatar?: string;
  participants: ChatUser[];
  lastMessage?: ChatMessage;
  unreadCount: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface ChatMessage {
  id: string;
  content: string;
  type: 'text' | 'image' | 'file' | 'audio' | 'video' | 'location' | 'poll' | 'system';
  userId: string;
  user: ChatUser;
  roomId: string;
  replyTo?: ChatMessage;
  attachments?: any[];
  reactions: ChatReaction[];
  mentions: ChatMention[];
  isEdited: boolean;
  editedAt?: Date;
  isDeleted: boolean;
  deletedAt?: Date;
  isPinned: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface ChatReaction {
  id: string;
  emoji: string;
  userId: string;
  user: ChatUser;
  createdAt: Date;
}

export interface ChatMention {
  id: string;
  mentionedUserId: string;
  mentionedUser: ChatUser;
  createdAt: Date;
}

export interface ChatSystemProps {
  currentUser: ChatUser;
  rooms: ChatRoom[];
  onSendMessage?: (roomId: string, content: string, type?: string, replyTo?: string) => Promise<void>;
  onCreateRoom?: (name: string, type: string, participants: string[]) => Promise<void>;
  onJoinRoom?: (roomId: string) => Promise<void>;
  onLeaveRoom?: (roomId: string) => Promise<void>;
  onReactToMessage?: (messageId: string, emoji: string) => Promise<void>;
  onReplyToMessage?: (messageId: string, content: string) => Promise<void>;
  onEditMessage?: (messageId: string, content: string) => Promise<void>;
  onDeleteMessage?: (messageId: string) => Promise<void>;
  onPinMessage?: (messageId: string) => Promise<void>;
  className?: string;
  theme?: 'default' | 'minimal' | 'modern' | 'dark';
  size?: 'sm' | 'md' | 'lg';
}

export default function GenericChatSystem({
  currentUser,
  rooms,
  onSendMessage,
  onCreateRoom,
  onJoinRoom,
  onLeaveRoom,
  onReactToMessage,
  onReplyToMessage,
  onEditMessage,
  onDeleteMessage,
  onPinMessage,
  className,
  theme = 'default',
  size = 'md'
}: ChatSystemProps) {
  const [selectedRoom, setSelectedRoom] = useState<ChatRoom | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showFileUpload, setShowFileUpload] = useState(false);
  const [replyTo, setReplyTo] = useState<ChatMessage | null>(null);
  const [editingMessage, setEditingMessage] = useState<ChatMessage | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [showCreateRoom, setShowCreateRoom] = useState(false);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Theme classes
  const themeClasses = {
    default: 'bg-card border border-border shadow-soft',
    minimal: 'bg-transparent border-0',
    modern: 'bg-card/80 backdrop-blur-sm border border-border/50 shadow-medium',
    dark: 'bg-card border border-border shadow-soft'
  };

  // Size classes
  const sizeClasses = {
    sm: 'h-96',
    md: 'h-[600px]',
    lg: 'h-[800px]'
  };

  // Load messages when room changes
  useEffect(() => {
    if (selectedRoom) {
      loadMessages(selectedRoom.id);
    }
  }, [selectedRoom]);

  // Auto-scroll to bottom
  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const loadMessages = async (roomId: string) => {
    try {
      // In a real implementation, fetch from API
      // const response = await fetch(`/api/chat/rooms/${roomId}/messages`);
      // const data = await response.json();
      // setMessages(data.messages);
      
      // Mock data for demo
      setMessages([
        {
          id: '1',
          content: 'Hello everyone! 👋',
          type: 'text',
          userId: 'user-1',
          user: {
            id: 'user-1',
            name: 'John Doe',
            email: 'john@example.com',
            status: 'online'
          },
          roomId,
          reactions: [],
          mentions: [],
          isEdited: false,
          isDeleted: false,
          isPinned: false,
          createdAt: new Date(Date.now() - 1000 * 60 * 30),
          updatedAt: new Date(Date.now() - 1000 * 60 * 30)
        },
        {
          id: '2',
          content: 'Hey John! How are you doing?',
          type: 'text',
          userId: 'user-2',
          user: {
            id: 'user-2',
            name: 'Jane Smith',
            email: 'jane@example.com',
            status: 'online'
          },
          roomId,
          reactions: [
            {
              id: 'reaction-1',
              emoji: '👍',
              userId: 'user-1',
              user: {
                id: 'user-1',
                name: 'John Doe',
                email: 'john@example.com',
                status: 'online'
              },
              createdAt: new Date(Date.now() - 1000 * 60 * 25)
            }
          ],
          mentions: [],
          isEdited: false,
          isDeleted: false,
          isPinned: false,
          createdAt: new Date(Date.now() - 1000 * 60 * 25),
          updatedAt: new Date(Date.now() - 1000 * 60 * 25)
        }
      ]);
    } catch (error) {
      console.error('Failed to load messages:', error);
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSendMessage = async () => {
    if (!newMessage.trim() || !selectedRoom || !onSendMessage) return;

    const messageContent = newMessage.trim();
    setNewMessage('');

    try {
      await onSendMessage(
        selectedRoom.id,
        messageContent,
        'text',
        replyTo?.id
      );
      
      // Add message to local state immediately for better UX
      const newMsg: ChatMessage = {
        id: `temp-${Date.now()}`,
        content: messageContent,
        type: 'text',
        userId: currentUser.id,
        user: currentUser,
        roomId: selectedRoom.id,
        replyTo: replyTo || undefined,
        reactions: [],
        mentions: [],
        isEdited: false,
        isDeleted: false,
        isPinned: false,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      setMessages(prev => [...prev, newMsg]);
      setReplyTo(null);
    } catch (error) {
      console.error('Failed to send message:', error);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleReaction = async (messageId: string, emoji: string) => {
    if (!onReactToMessage) return;
    
    try {
      await onReactToMessage(messageId, emoji);
      // Update local state
      setMessages(prev => prev.map(msg => 
        msg.id === messageId 
          ? {
              ...msg,
              reactions: [...msg.reactions, {
                id: `temp-${Date.now()}`,
                emoji,
                userId: currentUser.id,
                user: currentUser,
                createdAt: new Date()
              }]
            }
          : msg
      ));
    } catch (error) {
      console.error('Failed to add reaction:', error);
    }
  };

  const handleReply = (message: ChatMessage) => {
    setReplyTo(message);
    inputRef.current?.focus();
  };

  const handleEdit = (message: ChatMessage) => {
    setEditingMessage(message);
    setNewMessage(message.content);
    inputRef.current?.focus();
  };

  const handleSaveEdit = async () => {
    if (!editingMessage || !onEditMessage) return;
    
    try {
      await onEditMessage(editingMessage.id, newMessage);
      setEditingMessage(null);
      setNewMessage('');
    } catch (error) {
      console.error('Failed to edit message:', error);
    }
  };

  const formatTime = (date: Date): string => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const formatDate = (date: Date): string => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    
    if (days === 0) return 'Today';
    if (days === 1) return 'Yesterday';
    if (days < 7) return `${days} days ago`;
    return date.toLocaleDateString();
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'online': return 'bg-green-500';
      case 'away': return 'bg-yellow-500';
      case 'busy': return 'bg-red-500';
      default: return 'bg-muted/50';
    }
  };

  const filteredRooms = rooms.filter(room =>
    room.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className={cn(
      "w-full flex",
      themeClasses[theme],
      sizeClasses[size],
      className
    )}>
      {/* Sidebar */}
      <div className="w-80 border-r border-border flex flex-col">
        {/* Header */}
        <div className="p-4 border-b border-border">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">Chat</h2>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowCreateRoom(true)}
              >
                <Plus className="h-4 w-4" />
              </Button>
              <Button variant="outline" size="sm">
                <Settings className="h-4 w-4" />
              </Button>
            </div>
          </div>
          
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search conversations..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        {/* Rooms List */}
        <div className="flex-1 overflow-y-auto">
          {filteredRooms.map((room) => (
            <div
              key={room.id}
              className={cn(
                "p-4 border-b border-border cursor-pointer hover:bg-muted/50 transition-colors",
                selectedRoom?.id === room.id && "bg-blue-50 border-blue-200"
              )}
              onClick={() => setSelectedRoom(room)}
            >
              <div className="flex items-center gap-3">
                <div className="relative">
                  <Avatar className="h-10 w-10">
                    <AvatarImage src={room.avatar} alt={room.name} />
                    <AvatarFallback>{room.name.charAt(0).toUpperCase()}</AvatarFallback>
                  </Avatar>
                  {room.type === 'direct' && room.participants.length > 0 && (
                    <div className={cn(
                      "absolute -bottom-1 -right-1 w-3 h-3 rounded-full border-2 border-white",
                      getStatusColor(room.participants[0]?.status)
                    )} />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <h3 className="font-medium text-sm truncate">{room.name}</h3>
                    {room.unreadCount > 0 && (
                      <Badge variant="destructive" className="text-xs">
                        {room.unreadCount}
                      </Badge>
                    )}
                  </div>
                  {room.lastMessage && (
                    <p className="text-xs text-muted-foreground truncate">
                      {room.lastMessage.user.name}: {room.lastMessage.content}
                    </p>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 flex flex-col">
        {selectedRoom ? (
          <>
            {/* Chat Header */}
            <div className="p-4 border-b border-border flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Avatar className="h-8 w-8">
                  <AvatarImage src={selectedRoom.avatar} alt={selectedRoom.name} />
                  <AvatarFallback>{selectedRoom.name.charAt(0).toUpperCase()}</AvatarFallback>
                </Avatar>
                <div>
                  <h3 className="font-medium">{selectedRoom.name}</h3>
                  <p className="text-sm text-muted-foreground">
                    {selectedRoom.participants.length} members
                  </p>
                </div>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm">
                  <Phone className="h-4 w-4" />
                </Button>
                <Button variant="outline" size="sm">
                  <Video className="h-4 w-4" />
                </Button>
                <Button variant="outline" size="sm">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.map((message) => (
                <div key={message.id} className="flex gap-3 group">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={message.user.avatar} alt={message.user.name} />
                    <AvatarFallback>{message.user.name.charAt(0).toUpperCase()}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-medium text-sm">{message.user.name}</span>
                      <span className="text-xs text-muted-foreground">
                        {formatTime(message.createdAt)}
                      </span>
                      {message.isEdited && (
                        <span className="text-xs text-muted-foreground">(edited)</span>
                      )}
                    </div>
                    
                    {message.replyTo && (
                      <div className="ml-4 mb-2 p-2 bg-muted/50 rounded border-l-2 border-blue-500">
                        <p className="text-xs text-muted-foreground">
                          Replying to {message.replyTo.user.name}
                        </p>
                        <p className="text-sm">{message.replyTo.content}</p>
                      </div>
                    )}
                    
                    <div className="bg-card p-3 rounded-lg shadow-sm">
                      <p className="text-sm">{message.content}</p>
                    </div>
                    
                    {/* Reactions */}
                    {message.reactions.length > 0 && (
                      <div className="flex gap-1 mt-2">
                        {message.reactions.map((reaction) => (
                          <Button
                            key={reaction.id}
                            variant="outline"
                            size="sm"
                            className="h-6 px-2 text-xs"
                          >
                            {reaction.emoji} {reaction.user.name}
                          </Button>
                        ))}
                      </div>
                    )}
                    
                    {/* Message Actions */}
                    <div className="opacity-0 group-hover:opacity-100 transition-opacity flex gap-1 mt-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleReaction(message.id, '👍')}
                      >
                        <ThumbsUp className="h-3 w-3" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleReaction(message.id, '❤️')}
                      >
                        <Heart className="h-3 w-3" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleReply(message)}
                      >
                        <Reply className="h-3 w-3" />
                      </Button>
                      {message.userId === currentUser.id && (
                        <>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleEdit(message)}
                          >
                            <Edit className="h-3 w-3" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => onDeleteMessage?.(message.id)}
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>

            {/* Reply Preview */}
            {replyTo && (
              <div className="p-3 bg-muted/50 border-t border-border">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground">Replying to {replyTo.user.name}</p>
                    <p className="text-sm">{replyTo.content}</p>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setReplyTo(null)}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            )}

            {/* Message Input */}
            <div className="p-4 border-t border-border">
              <div className="flex gap-2">
                <div className="flex-1 relative">
                  <Input
                    ref={inputRef}
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder={editingMessage ? "Edit message..." : "Type a message..."}
                    className="pr-20"
                  />
                  <div className="absolute right-2 top-1/2 transform -translate-y-1/2 flex gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                    >
                      <Smile className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setShowFileUpload(!showFileUpload)}
                    >
                      <Paperclip className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                <Button
                  onClick={editingMessage ? handleSaveEdit : handleSendMessage}
                  disabled={!newMessage.trim()}
                >
                  <Send className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <MessageCircle className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-muted-foreground">Select a conversation to start chatting</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
