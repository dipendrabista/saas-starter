/**
 * Communication Service
 * 
 * Core service for all communication features
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export interface ChatRoom {
  id: string;
  name: string;
  description?: string;
  type: 'direct' | 'group' | 'channel' | 'project' | 'support';
  avatar?: string;
  isPrivate: boolean;
  isActive: boolean;
  createdBy: string;
  tenantId?: string;
  organizationId?: string;
  settings?: any;
  createdAt: Date;
  updatedAt: Date;
  lastActivityAt: Date;
}

export interface ChatMessage {
  id: string;
  roomId: string;
  userId: string;
  content: string;
  messageType: 'text' | 'image' | 'file' | 'audio' | 'video' | 'location' | 'poll' | 'system';
  replyToId?: string;
  editedAt?: Date;
  deletedAt?: Date;
  isPinned: boolean;
  attachments?: any[];
  metadata?: any;
  createdAt: Date;
  updatedAt: Date;
}

export interface Comment {
  id: string;
  content: string;
  contentType: string;
  contentId: string;
  userId: string;
  parentId?: string;
  isEdited: boolean;
  editedAt?: Date;
  isDeleted: boolean;
  deletedAt?: Date;
  attachments?: any[];
  metadata?: any;
  createdAt: Date;
  updatedAt: Date;
}

export interface ActivityItem {
  id: string;
  userId: string;
  actorId: string;
  action: string;
  objectType: string;
  objectId: string;
  title: string;
  description?: string;
  metadata?: any;
  isPublic: boolean;
  tenantId?: string;
  organizationId?: string;
  createdAt: Date;
}

export interface Mention {
  id: string;
  mentionedUserId: string;
  mentionerId: string;
  contextType: string;
  contextId: string;
  content?: string;
  isRead: boolean;
  readAt?: Date;
  createdAt: Date;
}

export interface MessageTemplate {
  id: string;
  name: string;
  description?: string;
  category: string;
  content: string;
  variables: string[];
  isActive: boolean;
  isPublic: boolean;
  createdBy: string;
  tenantId?: string;
  organizationId?: string;
  usageCount: number;
  lastUsedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export class CommunicationService {
  // ============================================================================
  // CHAT SYSTEM
  // ============================================================================

  /**
   * Create a new chat room
   */
  async createChatRoom(roomData: Omit<ChatRoom, 'id' | 'createdAt' | 'updatedAt' | 'lastActivityAt'>): Promise<ChatRoom> {
    const room = await prisma.chatRoom.create({
      data: {
        name: roomData.name,
        description: roomData.description,
        type: roomData.type as any,
        avatar: roomData.avatar,
        isPrivate: roomData.isPrivate,
        isActive: roomData.isActive,
        createdBy: roomData.createdBy,
        tenantId: roomData.tenantId,
        organizationId: roomData.organizationId,
        settings: roomData.settings,
        lastActivityAt: new Date()
      }
    });

    return room as any;
  }

  /**
   * Get chat rooms for a user
   */
  async getUserChatRooms(userId: string, tenantId?: string): Promise<ChatRoom[]> {
    const rooms = await prisma.chatRoom.findMany({
      where: {
        participants: {
          some: {
            userId,
            isActive: true
          }
        },
        isActive: true,
        ...(tenantId && { tenantId })
      },
      include: {
        participants: {
          include: {
            user: {
              select: { id: true, name: true, email: true, avatar: true }
            }
          }
        },
        messages: {
          orderBy: { createdAt: 'desc' },
          take: 1,
          include: {
            user: {
              select: { id: true, name: true, email: true, avatar: true }
            }
          }
        }
      },
      orderBy: { lastActivityAt: 'desc' }
    });

    return rooms.map(room => ({
      ...room,
      participants: room.participants.map(p => ({
        id: p.user.id,
        name: p.user.name,
        email: p.user.email,
        avatar: p.user.avatar,
        status: 'online' as const
      })),
      lastMessage: room.messages[0] ? {
        ...room.messages[0],
        user: {
          id: room.messages[0].user.id,
          name: room.messages[0].user.name,
          email: room.messages[0].user.email,
          avatar: room.messages[0].user.avatar,
          status: 'online' as const
        }
      } : undefined,
      unreadCount: 0 // Calculate based on lastReadAt
    })) as any;
  }

  /**
   * Add participant to chat room
   */
  async addParticipant(roomId: string, userId: string, role: string = 'MEMBER'): Promise<void> {
    await prisma.chatParticipant.create({
      data: {
        roomId,
        userId,
        role: role as any,
        joinedAt: new Date(),
        isActive: true
      }
    });
  }

  /**
   * Send a message to a chat room
   */
  async sendMessage(messageData: Omit<ChatMessage, 'id' | 'createdAt' | 'updatedAt'>): Promise<ChatMessage> {
    const message = await prisma.chatMessage.create({
      data: {
        roomId: messageData.roomId,
        userId: messageData.userId,
        content: messageData.content,
        messageType: messageData.messageType as any,
        replyToId: messageData.replyToId,
        isPinned: messageData.isPinned,
        attachments: messageData.attachments,
        metadata: messageData.metadata
      },
      include: {
        user: {
          select: { id: true, name: true, email: true, avatar: true }
        }
      }
    });

    // Update room's last activity
    await prisma.chatRoom.update({
      where: { id: messageData.roomId },
      data: { lastActivityAt: new Date() }
    });

    return {
      ...message,
      user: {
        id: message.user.id,
        name: message.user.name,
        email: message.user.email,
        avatar: message.user.avatar,
        status: 'online' as const
      }
    } as any;
  }

  /**
   * Get messages for a chat room
   */
  async getChatMessages(roomId: string, limit: number = 50, offset: number = 0): Promise<ChatMessage[]> {
    const messages = await prisma.chatMessage.findMany({
      where: {
        roomId,
        deletedAt: null
      },
      include: {
        user: {
          select: { id: true, name: true, email: true, avatar: true }
        },
        reactions: {
          include: {
            user: {
              select: { id: true, name: true, email: true, avatar: true }
            }
          }
        },
        mentions: {
          include: {
            mentionedUser: {
              select: { id: true, name: true, email: true, avatar: true }
            }
          }
        }
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
      skip: offset
    });

    return messages.map(message => ({
      ...message,
      user: {
        id: message.user.id,
        name: message.user.name,
        email: message.user.email,
        avatar: message.user.avatar,
        status: 'online' as const
      },
      reactions: message.reactions.map(reaction => ({
        id: reaction.id,
        emoji: reaction.emoji,
        userId: reaction.userId,
        user: {
          id: reaction.user.id,
          name: reaction.user.name,
          email: reaction.user.email,
          avatar: reaction.user.avatar,
          status: 'online' as const
        },
        createdAt: reaction.createdAt
      })),
      mentions: message.mentions.map(mention => ({
        id: mention.id,
        mentionedUserId: mention.mentionedUserId,
        mentionedUser: {
          id: mention.mentionedUser.id,
          name: mention.mentionedUser.name,
          email: mention.mentionedUser.email,
          avatar: mention.mentionedUser.avatar,
          status: 'online' as const
        },
        createdAt: mention.createdAt
      }))
    })) as any;
  }

  // ============================================================================
  // COMMENT SYSTEM
  // ============================================================================

  /**
   * Add a comment
   */
  async addComment(commentData: Omit<Comment, 'id' | 'createdAt' | 'updatedAt'>): Promise<Comment> {
    const comment = await prisma.comment.create({
      data: {
        content: commentData.content,
        contentType: commentData.contentType,
        contentId: commentData.contentId,
        userId: commentData.userId,
        parentId: commentData.parentId,
        attachments: commentData.attachments,
        metadata: commentData.metadata
      },
      include: {
        user: {
          select: { id: true, name: true, email: true, avatar: true }
        }
      }
    });

    return {
      ...comment,
      user: {
        id: comment.user.id,
        name: comment.user.name,
        email: comment.user.email,
        avatar: comment.user.avatar,
        role: 'User'
      }
    } as any;
  }

  /**
   * Get comments for content
   */
  async getComments(contentType: string, contentId: string): Promise<Comment[]> {
    const comments = await prisma.comment.findMany({
      where: {
        contentType,
        contentId,
        isDeleted: false
      },
      include: {
        user: {
          select: { id: true, name: true, email: true, avatar: true }
        },
        replies: {
          include: {
            user: {
              select: { id: true, name: true, email: true, avatar: true }
            }
          }
        },
        reactions: {
          include: {
            user: {
              select: { id: true, name: true, email: true, avatar: true }
            }
          }
        }
      },
      orderBy: { createdAt: 'asc' }
    });

    return comments.map(comment => ({
      ...comment,
      user: {
        id: comment.user.id,
        name: comment.user.name,
        email: comment.user.email,
        avatar: comment.user.avatar,
        role: 'User'
      },
      replies: comment.replies.map(reply => ({
        ...reply,
        user: {
          id: reply.user.id,
          name: reply.user.name,
          email: reply.user.email,
          avatar: reply.user.avatar,
          role: 'User'
        }
      })),
      reactions: comment.reactions.map(reaction => ({
        id: reaction.id,
        emoji: reaction.emoji,
        userId: reaction.userId,
        user: {
          id: reaction.user.id,
          name: reaction.user.name,
          email: reaction.user.email,
          avatar: reaction.user.avatar,
          role: 'User'
        },
        createdAt: reaction.createdAt
      }))
    })) as any;
  }

  // ============================================================================
  // ACTIVITY FEED
  // ============================================================================

  /**
   * Add activity to feed
   */
  async addActivity(activityData: Omit<ActivityItem, 'id' | 'createdAt'>): Promise<ActivityItem> {
    const activity = await prisma.activityFeed.create({
      data: {
        userId: activityData.userId,
        actorId: activityData.actorId,
        action: activityData.action,
        objectType: activityData.objectType,
        objectId: activityData.objectId,
        title: activityData.title,
        description: activityData.description,
        metadata: activityData.metadata,
        isPublic: activityData.isPublic,
        tenantId: activityData.tenantId,
        organizationId: activityData.organizationId
      },
      include: {
        actor: {
          select: { id: true, name: true, email: true, avatar: true }
        }
      }
    });

    return {
      ...activity,
      actor: {
        id: activity.actor.id,
        name: activity.actor.name,
        email: activity.actor.email,
        avatar: activity.actor.avatar,
        role: 'User'
      }
    } as any;
  }

  /**
   * Get activity feed for user
   */
  async getActivityFeed(userId: string, filters: any = {}, limit: number = 50, offset: number = 0): Promise<ActivityItem[]> {
    const activities = await prisma.activityFeed.findMany({
      where: {
        OR: [
          { userId },
          { isPublic: true }
        ],
        ...filters
      },
      include: {
        actor: {
          select: { id: true, name: true, email: true, avatar: true }
        }
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
      skip: offset
    });

    return activities.map(activity => ({
      ...activity,
      actor: {
        id: activity.actor.id,
        name: activity.actor.name,
        email: activity.actor.email,
        avatar: activity.actor.avatar,
        role: 'User'
      }
    })) as any;
  }

  // ============================================================================
  // MENTIONS SYSTEM
  // ============================================================================

  /**
   * Create a mention
   */
  async createMention(mentionData: Omit<Mention, 'id' | 'createdAt'>): Promise<Mention> {
    const mention = await prisma.mention.create({
      data: {
        mentionedUserId: mentionData.mentionedUserId,
        mentionerId: mentionData.mentionerId,
        contextType: mentionData.contextType,
        contextId: mentionData.contextId,
        content: mentionData.content,
        isRead: mentionData.isRead
      },
      include: {
        mentionedUser: {
          select: { id: true, name: true, email: true, avatar: true }
        },
        mentioner: {
          select: { id: true, name: true, email: true, avatar: true }
        }
      }
    });

    return {
      ...mention,
      mentionedUser: {
        id: mention.mentionedUser.id,
        name: mention.mentionedUser.name,
        email: mention.mentionedUser.email,
        avatar: mention.mentionedUser.avatar,
        status: 'online' as const
      },
      mentioner: {
        id: mention.mentioner.id,
        name: mention.mentioner.name,
        email: mention.mentioner.email,
        avatar: mention.mentioner.avatar,
        status: 'online' as const
      }
    } as any;
  }

  /**
   * Get mentions for user
   */
  async getUserMentions(userId: string, limit: number = 50, offset: number = 0): Promise<Mention[]> {
    const mentions = await prisma.mention.findMany({
      where: {
        mentionedUserId: userId
      },
      include: {
        mentionedUser: {
          select: { id: true, name: true, email: true, avatar: true }
        },
        mentioner: {
          select: { id: true, name: true, email: true, avatar: true }
        }
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
      skip: offset
    });

    return mentions.map(mention => ({
      ...mention,
      mentionedUser: {
        id: mention.mentionedUser.id,
        name: mention.mentionedUser.name,
        email: mention.mentionedUser.email,
        avatar: mention.mentionedUser.avatar,
        status: 'online' as const
      },
      mentioner: {
        id: mention.mentioner.id,
        name: mention.mentioner.name,
        email: mention.mentioner.email,
        avatar: mention.mentioner.avatar,
        status: 'online' as const
      }
    })) as any;
  }

  /**
   * Mark mention as read
   */
  async markMentionAsRead(mentionId: string): Promise<void> {
    await prisma.mention.update({
      where: { id: mentionId },
      data: {
        isRead: true,
        readAt: new Date()
      }
    });
  }

  // ============================================================================
  // MESSAGE TEMPLATES
  // ============================================================================

  /**
   * Create message template
   */
  async createMessageTemplate(templateData: Omit<MessageTemplate, 'id' | 'createdAt' | 'updatedAt' | 'usageCount'>): Promise<MessageTemplate> {
    const template = await prisma.messageTemplate.create({
      data: {
        name: templateData.name,
        description: templateData.description,
        category: templateData.category,
        content: templateData.content,
        variables: templateData.variables,
        isActive: templateData.isActive,
        isPublic: templateData.isPublic,
        createdBy: templateData.createdBy,
        tenantId: templateData.tenantId,
        organizationId: templateData.organizationId
      }
    });

    return template as any;
  }

  /**
   * Get message templates
   */
  async getMessageTemplates(filters: any = {}): Promise<MessageTemplate[]> {
    const templates = await prisma.messageTemplate.findMany({
      where: {
        isActive: true,
        ...filters
      },
      orderBy: { createdAt: 'desc' }
    });

    return templates as any;
  }

  /**
   * Use message template
   */
  async useMessageTemplate(templateId: string, userId: string, contextType: string, contextId?: string, variables?: any): Promise<void> {
    // Record usage
    await prisma.templateUsage.create({
      data: {
        templateId,
        userId,
        contextType,
        contextId,
        variables
      }
    });

    // Update template usage count
    await prisma.messageTemplate.update({
      where: { id: templateId },
      data: {
        usageCount: { increment: 1 },
        lastUsedAt: new Date()
      }
    });
  }

  /**
   * Update message template
   */
  async updateMessageTemplate(templateId: string, updates: Partial<MessageTemplate>): Promise<MessageTemplate> {
    const template = await prisma.messageTemplate.update({
      where: { id: templateId },
      data: {
        ...updates,
        updatedAt: new Date()
      }
    });

    return template as any;
  }

  /**
   * Delete message template
   */
  async deleteMessageTemplate(templateId: string): Promise<void> {
    await prisma.messageTemplate.delete({
      where: { id: templateId }
    });
  }

  // ============================================================================
  // UTILITY METHODS
  // ============================================================================

  /**
   * Extract mentions from text
   */
  extractMentions(text: string): string[] {
    const mentionRegex = /@(\w+)/g;
    const matches = text.match(mentionRegex);
    return matches ? matches.map(match => match.slice(1)) : [];
  }

  /**
   * Process message content for mentions
   */
  async processMentions(content: string, contextType: string, contextId: string, mentionerId: string): Promise<void> {
    const mentions = this.extractMentions(content);
    
    for (const username of mentions) {
      // Find user by username/email
      const user = await prisma.user.findFirst({
        where: {
          OR: [
            { name: { contains: username, mode: 'insensitive' } },
            { email: { contains: username, mode: 'insensitive' } }
          ]
        }
      });

      if (user) {
        await this.createMention({
          mentionedUserId: user.id,
          mentionerId,
          contextType,
          contextId,
          content,
          isRead: false
        });
      }
    }
  }

  /**
   * Get communication statistics
   */
  async getCommunicationStats(userId: string, tenantId?: string): Promise<any> {
    const [chatRooms, messages, comments, mentions, activities] = await Promise.all([
      prisma.chatRoom.count({
        where: {
          participants: {
            some: { userId }
          },
          ...(tenantId && { tenantId })
        }
      }),
      prisma.chatMessage.count({
        where: {
          userId,
          ...(tenantId && {
            room: { tenantId }
          })
        }
      }),
      prisma.comment.count({
        where: {
          userId
        }
      }),
      prisma.mention.count({
        where: {
          mentionedUserId: userId,
          isRead: false
        }
      }),
      prisma.activityFeed.count({
        where: {
          userId,
          ...(tenantId && { tenantId })
        }
      })
    ]);

    return {
      chatRooms,
      messages,
      comments,
      unreadMentions: mentions,
      activities
    };
  }
}

export const communicationService = new CommunicationService();
