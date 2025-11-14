/**
 * File Notification Service
 * 
 * Notification system for file-related events
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export interface NotificationTemplate {
  id: string;
  name: string;
  type: 'file_uploaded' | 'file_shared' | 'file_modified' | 'file_deleted' | 'file_commented' | 'file_locked' | 'file_unlocked';
  subject: string;
  body: string;
  isActive: boolean;
}

export interface NotificationSettings {
  userId: string;
  emailNotifications: boolean;
  pushNotifications: boolean;
  inAppNotifications: boolean;
  fileUploaded: boolean;
  fileShared: boolean;
  fileModified: boolean;
  fileDeleted: boolean;
  fileCommented: boolean;
  fileLocked: boolean;
  fileUnlocked: boolean;
}

export class FileNotificationService {
  /**
   * Send notification for file upload
   */
  async notifyFileUploaded(fileId: string, uploadedBy: string, recipients: string[]): Promise<void> {
    const file = await prisma.fileStorage.findUnique({
      where: { id: fileId },
      include: {
        user: {
          select: { id: true, name: true, email: true }
        }
      }
    });

    if (!file) return;

    for (const recipientId of recipients) {
      if (recipientId === uploadedBy) continue; // Don't notify self

      const settings = await this.getNotificationSettings(recipientId);
      if (!settings.fileUploaded) continue;

      await this.createNotification({
        userId: recipientId,
        type: 'file_uploaded',
        title: 'New File Uploaded',
        message: `${file.user.name} uploaded "${file.name}"`,
        data: {
          fileId,
          fileName: file.name,
          uploadedBy: file.user.name,
          uploadedById: uploadedBy
        },
        channels: this.getNotificationChannels(settings)
      });
    }
  }

  /**
   * Send notification for file sharing
   */
  async notifyFileShared(fileId: string, sharedBy: string, shareUrl: string, recipients: string[]): Promise<void> {
    const file = await prisma.fileStorage.findUnique({
      where: { id: fileId },
      include: {
        user: {
          select: { id: true, name: true, email: true }
        }
      }
    });

    if (!file) return;

    for (const recipientId of recipients) {
      if (recipientId === sharedBy) continue;

      const settings = await this.getNotificationSettings(recipientId);
      if (!settings.fileShared) continue;

      await this.createNotification({
        userId: recipientId,
        type: 'file_shared',
        title: 'File Shared with You',
        message: `${file.user.name} shared "${file.name}" with you`,
        data: {
          fileId,
          fileName: file.name,
          sharedBy: file.user.name,
          sharedById: sharedBy,
          shareUrl
        },
        channels: this.getNotificationChannels(settings)
      });
    }
  }

  /**
   * Send notification for file modification
   */
  async notifyFileModified(fileId: string, modifiedBy: string, changes: string[]): Promise<void> {
    const file = await prisma.fileStorage.findUnique({
      where: { id: fileId },
      include: {
        user: {
          select: { id: true, name: true, email: true }
        }
      }
    });

    if (!file) return;

    // Notify file owner if different from modifier
    if (file.userId !== modifiedBy) {
      const settings = await this.getNotificationSettings(file.userId);
      if (settings.fileModified) {
        await this.createNotification({
          userId: file.userId,
          type: 'file_modified',
          title: 'File Modified',
          message: `"${file.name}" has been modified`,
          data: {
            fileId,
            fileName: file.name,
            modifiedBy,
            changes
          },
          channels: this.getNotificationChannels(settings)
        });
      }
    }
  }

  /**
   * Send notification for file deletion
   */
  async notifyFileDeleted(fileId: string, deletedBy: string, fileName: string): Promise<void> {
    // Get all users who had access to this file
    const fileShares = await prisma.fileShare.findMany({
      where: { fileId },
      include: {
        file: {
          include: {
            user: {
              select: { id: true, name: true, email: true }
            }
          }
        }
      }
    });

    const recipients = new Set<string>();
    
    // Add file owner
    if (fileShares.length > 0) {
      recipients.add(fileShares[0].file.userId);
    }

    // Add users who had shared access
    fileShares.forEach(share => {
      // In a real implementation, you'd get users from share permissions
    });

    for (const recipientId of recipients) {
      if (recipientId === deletedBy) continue;

      const settings = await this.getNotificationSettings(recipientId);
      if (!settings.fileDeleted) continue;

      await this.createNotification({
        userId: recipientId,
        type: 'file_deleted',
        title: 'File Deleted',
        message: `"${fileName}" has been deleted`,
        data: {
          fileId,
          fileName,
          deletedBy
        },
        channels: this.getNotificationChannels(settings)
      });
    }
  }

  /**
   * Send notification for file comment
   */
  async notifyFileCommented(fileId: string, commentId: string, commentedBy: string, comment: string): Promise<void> {
    const file = await prisma.fileStorage.findUnique({
      where: { id: fileId },
      include: {
        user: {
          select: { id: true, name: true, email: true }
        },
        comments: {
          include: {
            user: {
              select: { id: true, name: true, email: true }
            }
          }
        }
      }
    });

    if (!file) return;

    const recipients = new Set<string>();
    
    // Add file owner
    recipients.add(file.userId);
    
    // Add other commenters
    file.comments.forEach(comment => {
      if (comment.userId !== commentedBy) {
        recipients.add(comment.userId);
      }
    });

    for (const recipientId of recipients) {
      const settings = await this.getNotificationSettings(recipientId);
      if (!settings.fileCommented) continue;

      await this.createNotification({
        userId: recipientId,
        type: 'file_commented',
        title: 'New Comment on File',
        message: `New comment on "${file.name}"`,
        data: {
          fileId,
          fileName: file.name,
          commentId,
          commentedBy,
          comment: comment.substring(0, 100) + (comment.length > 100 ? '...' : '')
        },
        channels: this.getNotificationChannels(settings)
      });
    }
  }

  /**
   * Send notification for file lock/unlock
   */
  async notifyFileLocked(fileId: string, lockedBy: string, lockType: string): Promise<void> {
    const file = await prisma.fileStorage.findUnique({
      where: { id: fileId },
      include: {
        user: {
          select: { id: true, name: true, email: true }
        }
      }
    });

    if (!file || file.userId === lockedBy) return;

    const settings = await this.getNotificationSettings(file.userId);
    if (!settings.fileLocked) return;

    await this.createNotification({
      userId: file.userId,
      type: 'file_locked',
      title: 'File Locked',
      message: `"${file.name}" has been locked for ${lockType}`,
      data: {
        fileId,
        fileName: file.name,
        lockedBy,
        lockType
      },
      channels: this.getNotificationChannels(settings)
    });
  }

  /**
   * Create notification record
   */
  private async createNotification(notification: {
    userId: string;
    type: string;
    title: string;
    message: string;
    data: any;
    channels: string[];
  }): Promise<void> {
    await prisma.notification.create({
      data: {
        userId: notification.userId,
        type: notification.type,
        title: notification.title,
        message: notification.message,
        data: notification.data,
        channels: notification.channels,
        isRead: false,
        createdAt: new Date()
      }
    });

    // Send via configured channels
    for (const channel of notification.channels) {
      switch (channel) {
        case 'email':
          await this.sendEmailNotification(notification);
          break;
        case 'push':
          await this.sendPushNotification(notification);
          break;
        case 'in_app':
          // Already created in database
          break;
      }
    }
  }

  /**
   * Get notification settings for user
   */
  private async getNotificationSettings(userId: string): Promise<NotificationSettings> {
    const settings = await prisma.userNotificationSettings.findUnique({
      where: { userId }
    });

    return settings || {
      userId,
      emailNotifications: true,
      pushNotifications: true,
      inAppNotifications: true,
      fileUploaded: true,
      fileShared: true,
      fileModified: true,
      fileDeleted: true,
      fileCommented: true,
      fileLocked: true,
      fileUnlocked: true
    };
  }

  /**
   * Get notification channels based on settings
   */
  private getNotificationChannels(settings: NotificationSettings): string[] {
    const channels: string[] = [];
    
    if (settings.inAppNotifications) channels.push('in_app');
    if (settings.emailNotifications) channels.push('email');
    if (settings.pushNotifications) channels.push('push');
    
    return channels;
  }

  /**
   * Send email notification
   */
  private async sendEmailNotification(notification: any): Promise<void> {
    // In a real implementation, integrate with email service
    console.log('Sending email notification:', notification);
  }

  /**
   * Send push notification
   */
  private async sendPushNotification(notification: any): Promise<void> {
    // In a real implementation, integrate with push notification service
    console.log('Sending push notification:', notification);
  }

  /**
   * Get user notifications
   */
  async getUserNotifications(userId: string, limit: number = 50): Promise<any[]> {
    return await prisma.notification.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: limit
    });
  }

  /**
   * Mark notification as read
   */
  async markAsRead(notificationId: string, userId: string): Promise<void> {
    await prisma.notification.updateMany({
      where: {
        id: notificationId,
        userId
      },
      data: {
        isRead: true,
        readAt: new Date()
      }
    });
  }

  /**
   * Mark all notifications as read
   */
  async markAllAsRead(userId: string): Promise<void> {
    await prisma.notification.updateMany({
      where: {
        userId,
        isRead: false
      },
      data: {
        isRead: true,
        readAt: new Date()
      }
    });
  }
}

export const fileNotificationService = new FileNotificationService();
