/**
 * Real-time Communication Features
 * 
 * Advanced WebSocket-based real-time communication system
 */

import { Server as SocketIOServer } from 'socket.io';
import { Server as HTTPServer } from 'http';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export interface RealtimeMessage {
  id: string;
  roomId: string;
  userId: string;
  content: string;
  messageType: string;
  timestamp: Date;
  user: {
    id: string;
    name: string;
    avatar?: string;
  };
}

export interface TypingIndicator {
  userId: string;
  roomId: string;
  isTyping: boolean;
  userName: string;
}

export interface UserPresence {
  userId: string;
  status: 'online' | 'away' | 'busy' | 'offline';
  lastSeen: Date;
}

export class RealtimeCommunicationService {
  private io: SocketIOServer;
  private connectedUsers: Map<string, string> = new Map(); // userId -> socketId
  private typingUsers: Map<string, Set<string>> = new Map(); // roomId -> Set of userIds

  constructor(server: HTTPServer) {
    this.io = new SocketIOServer(server, {
      cors: {
        origin: process.env.NODE_ENV === 'production' ? false : ['http://localhost:3000'],
        methods: ['GET', 'POST']
      }
    });

    this.setupEventHandlers();
  }

  private setupEventHandlers() {
    this.io.on('connection', (socket) => {
      console.log(`User connected: ${socket.id}`);

      // User joins the system
      socket.on('user:join', async (data: { userId: string }) => {
        const { userId } = data;
        this.connectedUsers.set(userId, socket.id);
        
        // Update user presence
        await this.updateUserPresence(userId, 'online');
        
        // Notify others about user coming online
        socket.broadcast.emit('user:presence', {
          userId,
          status: 'online',
          lastSeen: new Date()
        });

        // Join user to their rooms
        const userRooms = await this.getUserRooms(userId);
        userRooms.forEach(roomId => {
          socket.join(`room:${roomId}`);
        });
      });

      // User joins a specific room
      socket.on('room:join', async (data: { roomId: string, userId: string }) => {
        const { roomId, userId } = data;
        
        // Verify user has access to room
        const hasAccess = await this.verifyRoomAccess(userId, roomId);
        if (!hasAccess) {
          socket.emit('error', { message: 'Access denied to room' });
          return;
        }

        socket.join(`room:${roomId}`);
        
        // Notify room members
        socket.to(`room:${roomId}`).emit('room:user_joined', {
          userId,
          roomId,
          timestamp: new Date()
        });

        // Send recent messages
        const recentMessages = await this.getRecentMessages(roomId, 50);
        socket.emit('room:messages', recentMessages);
      });

      // User leaves a room
      socket.on('room:leave', (data: { roomId: string, userId: string }) => {
        const { roomId, userId } = data;
        socket.leave(`room:${roomId}`);
        
        socket.to(`room:${roomId}`).emit('room:user_left', {
          userId,
          roomId,
          timestamp: new Date()
        });
      });

      // Send message
      socket.on('message:send', async (data: RealtimeMessage) => {
        try {
          const message = await this.saveMessage(data);
          
          // Broadcast to room
          this.io.to(`room:${data.roomId}`).emit('message:new', message);
          
          // Update room activity
          await this.updateRoomActivity(data.roomId);
          
          // Process mentions
          await this.processMentions(data.content, data.roomId, data.userId);
          
        } catch (error) {
          socket.emit('error', { message: 'Failed to send message' });
        }
      });

      // Typing indicators
      socket.on('typing:start', (data: { roomId: string, userId: string, userName: string }) => {
        const { roomId, userId, userName } = data;
        
        if (!this.typingUsers.has(roomId)) {
          this.typingUsers.set(roomId, new Set());
        }
        this.typingUsers.get(roomId)!.add(userId);
        
        socket.to(`room:${roomId}`).emit('typing:indicator', {
          userId,
          userName,
          isTyping: true
        });
      });

      socket.on('typing:stop', (data: { roomId: string, userId: string, userName: string }) => {
        const { roomId, userId, userName } = data;
        
        if (this.typingUsers.has(roomId)) {
          this.typingUsers.get(roomId)!.delete(userId);
        }
        
        socket.to(`room:${roomId}`).emit('typing:indicator', {
          userId,
          userName,
          isTyping: false
        });
      });

      // Message reactions
      socket.on('message:react', async (data: { messageId: string, userId: string, emoji: string }) => {
        try {
          const reaction = await this.addMessageReaction(data);
          const message = await this.getMessageById(data.messageId);
          
          if (message) {
            this.io.to(`room:${message.roomId}`).emit('message:reaction', {
              messageId: data.messageId,
              reaction
            });
          }
        } catch (error) {
          socket.emit('error', { message: 'Failed to add reaction' });
        }
      });

      // Message editing
      socket.on('message:edit', async (data: { messageId: string, content: string, userId: string }) => {
        try {
          const updatedMessage = await this.editMessage(data.messageId, data.content, data.userId);
          
          if (updatedMessage) {
            this.io.to(`room:${updatedMessage.roomId}`).emit('message:edited', updatedMessage);
          }
        } catch (error) {
          socket.emit('error', { message: 'Failed to edit message' });
        }
      });

      // Message deletion
      socket.on('message:delete', async (data: { messageId: string, userId: string }) => {
        try {
          const message = await this.getMessageById(data.messageId);
          if (message) {
            await this.deleteMessage(data.messageId, data.userId);
            this.io.to(`room:${message.roomId}`).emit('message:deleted', {
              messageId: data.messageId,
              deletedBy: data.userId
            });
          }
        } catch (error) {
          socket.emit('error', { message: 'Failed to delete message' });
        }
      });

      // User disconnects
      socket.on('disconnect', async () => {
        const userId = this.getUserIdBySocketId(socket.id);
        if (userId) {
          this.connectedUsers.delete(userId);
          await this.updateUserPresence(userId, 'offline');
          
          // Notify others about user going offline
          socket.broadcast.emit('user:presence', {
            userId,
            status: 'offline',
            lastSeen: new Date()
          });
        }
      });
    });
  }

  private async getUserRooms(userId: string): Promise<string[]> {
    const participants = await prisma.chatParticipant.findMany({
      where: { userId, isActive: true },
      select: { roomId: true }
    });
    return participants.map(p => p.roomId);
  }

  private async verifyRoomAccess(userId: string, roomId: string): Promise<boolean> {
    const participant = await prisma.chatParticipant.findFirst({
      where: { userId, roomId, isActive: true }
    });
    return !!participant;
  }

  private async getRecentMessages(roomId: string, limit: number): Promise<RealtimeMessage[]> {
    const messages = await prisma.chatMessage.findMany({
      where: { roomId, deletedAt: null },
      include: {
        user: {
          select: { id: true, name: true, image: true }
        }
      },
      orderBy: { createdAt: 'desc' },
      take: limit
    });

    return messages.reverse().map(msg => ({
      id: msg.id,
      roomId: msg.roomId,
      userId: msg.userId,
      content: msg.content,
      messageType: msg.messageType,
      timestamp: msg.createdAt,
      user: {
        id: msg.user.id,
        name: msg.user.name || 'Unknown',
        avatar: msg.user.image || undefined
      }
    }));
  }

  private async saveMessage(data: RealtimeMessage): Promise<RealtimeMessage> {
    const message = await prisma.chatMessage.create({
      data: {
        roomId: data.roomId,
        userId: data.userId,
        content: data.content,
        messageType: data.messageType,
        attachments: data.attachments ? JSON.stringify(data.attachments) : null,
        metadata: data.metadata ? JSON.stringify(data.metadata) : null
      },
      include: {
        user: {
          select: { id: true, name: true, image: true }
        }
      }
    });

    return {
      id: message.id,
      roomId: message.roomId,
      userId: message.userId,
      content: message.content,
      messageType: message.messageType,
      timestamp: message.createdAt,
      user: {
        id: message.user.id,
        name: message.user.name || 'Unknown',
        avatar: message.user.image || undefined
      }
    };
  }

  private async updateRoomActivity(roomId: string): Promise<void> {
    await prisma.chatRoom.update({
      where: { id: roomId },
      data: { lastActivityAt: new Date() }
    });
  }

  private async processMentions(content: string, roomId: string, userId: string): Promise<void> {
    const mentionRegex = /@(\w+)/g;
    const mentions = content.match(mentionRegex);
    
    if (mentions) {
      for (const mention of mentions) {
        const username = mention.substring(1);
        const user = await prisma.user.findFirst({
          where: { name: { contains: username } }
        });
        
        if (user) {
          await prisma.mention.create({
            data: {
              mentionedUserId: user.id,
              mentionerId: userId,
              contextType: 'chat',
              contextId: roomId,
              content,
              isRead: false
            }
          });

          // Notify mentioned user if they're online
          const socketId = this.connectedUsers.get(user.id);
          if (socketId) {
            this.io.to(socketId).emit('mention:new', {
              mentionerId: userId,
              roomId,
              content
            });
          }
        }
      }
    }
  }

  private async addMessageReaction(data: { messageId: string, userId: string, emoji: string }) {
    return await prisma.chatReaction.create({
      data: {
        messageId: data.messageId,
        userId: data.userId,
        emoji: data.emoji
      }
    });
  }

  private async getMessageById(messageId: string) {
    return await prisma.chatMessage.findUnique({
      where: { id: messageId },
      select: { id: true, roomId: true }
    });
  }

  private async editMessage(messageId: string, content: string, userId: string) {
    return await prisma.chatMessage.update({
      where: { id: messageId },
      data: { content, editedAt: new Date() },
      include: {
        user: {
          select: { id: true, name: true, image: true }
        }
      }
    });
  }

  private async deleteMessage(messageId: string, userId: string) {
    return await prisma.chatMessage.update({
      where: { id: messageId },
      data: { deletedAt: new Date() }
    });
  }

  private async updateUserPresence(userId: string, status: string): Promise<void> {
    // Update user's last seen timestamp
    await prisma.user.update({
      where: { id: userId },
      data: { lastLoginAt: new Date() }
    });
  }

  private getUserIdBySocketId(socketId: string): string | undefined {
    for (const [userId, id] of this.connectedUsers.entries()) {
      if (id === socketId) return userId;
    }
    return undefined;
  }

  // Public methods for external use
  public async broadcastToRoom(roomId: string, event: string, data: any): Promise<void> {
    this.io.to(`room:${roomId}`).emit(event, data);
  }

  public async broadcastToUser(userId: string, event: string, data: any): Promise<void> {
    const socketId = this.connectedUsers.get(userId);
    if (socketId) {
      this.io.to(socketId).emit(event, data);
    }
  }

  public async getOnlineUsers(): Promise<string[]> {
    return Array.from(this.connectedUsers.keys());
  }

  public async getTypingUsers(roomId: string): Promise<string[]> {
    const typingSet = this.typingUsers.get(roomId);
    return typingSet ? Array.from(typingSet) : [];
  }
}

export default RealtimeCommunicationService;
