/**
 * Push Notifications System
 * 
 * Advanced notification system for real-time communication alerts
 */

import { PrismaClient } from '@prisma/client';
import webpush from 'web-push';

const prisma = new PrismaClient();

export interface NotificationPayload {
  title: string;
  body: string;
  icon?: string;
  badge?: string;
  image?: string;
  data?: any;
  actions?: NotificationAction[];
  requireInteraction?: boolean;
  silent?: boolean;
  tag?: string;
  timestamp?: number;
}

export interface NotificationAction {
  action: string;
  title: string;
  icon?: string;
}

export interface PushSubscription {
  endpoint: string;
  keys: {
    p256dh: string;
    auth: string;
  };
}

export class NotificationService {
  private vapidKeys: { publicKey: string; privateKey: string };

  constructor() {
    // Initialize VAPID keys (in production, these should be stored securely)
    this.vapidKeys = webpush.generateVAPIDKeys();
    
    webpush.setVapidDetails(
      'mailto:admin@example.com',
      this.vapidKeys.publicKey,
      this.vapidKeys.privateKey
    );
  }

  // User subscription management
  async subscribeUser(userId: string, subscription: PushSubscription): Promise<void> {
    await prisma.pushSubscription.upsert({
      where: { userId },
      update: {
        endpoint: subscription.endpoint,
        p256dh: subscription.keys.p256dh,
        auth: subscription.keys.auth,
        updatedAt: new Date()
      },
      create: {
        userId,
        endpoint: subscription.endpoint,
        p256dh: subscription.keys.p256dh,
        auth: subscription.keys.auth
      }
    });
  }

  async unsubscribeUser(userId: string): Promise<void> {
    await prisma.pushSubscription.deleteMany({
      where: { userId }
    });
  }

  // Send notifications
  async sendToUser(userId: string, payload: NotificationPayload): Promise<void> {
    const subscription = await prisma.pushSubscription.findUnique({
      where: { userId }
    });

    if (subscription) {
      try {
        await webpush.sendNotification(
          {
            endpoint: subscription.endpoint,
            keys: {
              p256dh: subscription.p256dh,
              auth: subscription.auth
            }
          },
          JSON.stringify(payload)
        );
      } catch (error) {
        console.error('Failed to send push notification:', error);
        // Remove invalid subscription
        await this.unsubscribeUser(userId);
      }
    }
  }

  async sendToMultipleUsers(userIds: string[], payload: NotificationPayload): Promise<void> {
    const promises = userIds.map(userId => this.sendToUser(userId, payload));
    await Promise.allSettled(promises);
  }

  async sendToRoom(roomId: string, payload: NotificationPayload, excludeUserId?: string): Promise<void> {
    const participants = await prisma.chatParticipant.findMany({
      where: { 
        roomId, 
        isActive: true,
        notificationsEnabled: true,
        ...(excludeUserId && { userId: { not: excludeUserId } })
      },
      select: { userId: true }
    });

    const userIds = participants.map(p => p.userId);
    await this.sendToMultipleUsers(userIds, payload);
  }

  // Specific notification types
  async notifyNewMessage(message: any, roomName: string): Promise<void> {
    const payload: NotificationPayload = {
      title: `New message in ${roomName}`,
      body: message.content.length > 100 
        ? message.content.substring(0, 100) + '...' 
        : message.content,
      icon: '/icons/chat-icon.png',
      badge: '/icons/badge-icon.png',
      data: {
        type: 'new_message',
        roomId: message.roomId,
        messageId: message.id,
        userId: message.userId
      },
      tag: `message-${message.roomId}`,
      timestamp: Date.now()
    };

    await this.sendToRoom(message.roomId, payload, message.userId);
  }

  async notifyMention(mention: any, mentionerName: string): Promise<void> {
    const payload: NotificationPayload = {
      title: `${mentionerName} mentioned you`,
      body: mention.content || 'You were mentioned in a conversation',
      icon: '/icons/mention-icon.png',
      data: {
        type: 'mention',
        mentionId: mention.id,
        contextType: mention.contextType,
        contextId: mention.contextId,
        mentionerId: mention.mentionerId
      },
      tag: `mention-${mention.id}`,
      timestamp: Date.now()
    };

    await this.sendToUser(mention.mentionedUserId, payload);
  }

  async notifyRoomInvite(invite: any, inviterName: string, roomName: string): Promise<void> {
    const payload: NotificationPayload = {
      title: `${inviterName} invited you to ${roomName}`,
      body: 'You have been invited to join a chat room',
      icon: '/icons/invite-icon.png',
      data: {
        type: 'room_invite',
        roomId: invite.roomId,
        inviterId: invite.inviterId
      },
      actions: [
        { action: 'accept', title: 'Accept' },
        { action: 'decline', title: 'Decline' }
      ],
      requireInteraction: true,
      tag: `invite-${invite.roomId}`,
      timestamp: Date.now()
    };

    await this.sendToUser(invite.userId, payload);
  }

  async notifySystemAlert(userId: string, title: string, message: string, type: 'info' | 'warning' | 'error' = 'info'): Promise<void> {
    const payload: NotificationPayload = {
      title,
      body: message,
      icon: `/icons/${type}-icon.png`,
      data: {
        type: 'system_alert',
        alertType: type
      },
      tag: `system-${type}`,
      timestamp: Date.now()
    };

    await this.sendToUser(userId, payload);
  }

  async notifyScheduledMessage(userId: string, message: any, scheduledTime: Date): Promise<void> {
    const payload: NotificationPayload = {
      title: 'Scheduled Message',
      body: `Your scheduled message: "${message.content}"`,
      icon: '/icons/schedule-icon.png',
      data: {
        type: 'scheduled_message',
        messageId: message.id,
        scheduledTime: scheduledTime.toISOString()
      },
      tag: `scheduled-${message.id}`,
      timestamp: Date.now()
    };

    await this.sendToUser(userId, payload);
  }

  // Notification preferences
  async updateNotificationPreferences(userId: string, preferences: {
    chatNotifications?: boolean;
    mentionNotifications?: boolean;
    inviteNotifications?: boolean;
    systemNotifications?: boolean;
    quietHours?: { start: string; end: string };
  }): Promise<void> {
    await prisma.communicationSettings.upsert({
      where: { userId },
      update: {
        chatNotifications: preferences.chatNotifications,
        mentionNotifications: preferences.mentionNotifications,
        ...preferences
      },
      create: {
        userId,
        chatNotifications: preferences.chatNotifications ?? true,
        mentionNotifications: preferences.mentionNotifications ?? true,
        ...preferences
      }
    });
  }

  async getNotificationPreferences(userId: string): Promise<any> {
    return await prisma.communicationSettings.findUnique({
      where: { userId }
    });
  }

  // Check if user should receive notifications
  async shouldNotifyUser(userId: string, notificationType: string): Promise<boolean> {
    const settings = await this.getNotificationPreferences(userId);
    if (!settings) return true;

    // Check quiet hours
    if (settings.quietHours) {
      const now = new Date();
      const currentTime = now.getHours() * 60 + now.getMinutes();
      const [startHour, startMin] = settings.quietHours.start.split(':').map(Number);
      const [endHour, endMin] = settings.quietHours.end.split(':').map(Number);
      const startTime = startHour * 60 + startMin;
      const endTime = endHour * 60 + endMin;

      if (currentTime >= startTime && currentTime <= endTime) {
        return false;
      }
    }

    // Check specific notification settings
    switch (notificationType) {
      case 'chat':
        return settings.chatNotifications;
      case 'mention':
        return settings.mentionNotifications;
      case 'invite':
        return settings.allowGroupInvites;
      case 'system':
        return true; // Always allow system notifications
      default:
        return true;
    }
  }

  // Batch notification processing
  async processBatchNotifications(notifications: Array<{
    userId: string;
    payload: NotificationPayload;
    type: string;
  }>): Promise<void> {
    const validNotifications = [];

    for (const notification of notifications) {
      const shouldNotify = await this.shouldNotifyUser(notification.userId, notification.type);
      if (shouldNotify) {
        validNotifications.push(notification);
      }
    }

    const promises = validNotifications.map(n => this.sendToUser(n.userId, n.payload));
    await Promise.allSettled(promises);
  }

  // Analytics
  async getNotificationStats(userId: string, days: number = 30): Promise<{
    totalSent: number;
    totalDelivered: number;
    totalFailed: number;
    byType: Record<string, number>;
  }> {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const stats = await prisma.notificationLog.findMany({
      where: {
        userId,
        createdAt: { gte: startDate }
      }
    });

    const result = {
      totalSent: stats.length,
      totalDelivered: stats.filter(s => s.status === 'delivered').length,
      totalFailed: stats.filter(s => s.status === 'failed').length,
      byType: {} as Record<string, number>
    };

    stats.forEach(stat => {
      result.byType[stat.type] = (result.byType[stat.type] || 0) + 1;
    });

    return result;
  }

  // Get VAPID public key for client-side subscription
  getVapidPublicKey(): string {
    return this.vapidKeys.publicKey;
  }
}

export default NotificationService;
