/**
 * Maintenance Service
 * 
 * Handles all maintenance mode operations including:
 * - Enable/disable maintenance mode
 * - Check maintenance status
 * - User/IP bypass functionality
 * - Scheduled maintenance
 * - Notifications
 */

import { PrismaClient } from '@prisma/client';
import { logger } from '@/lib/logger';

export interface MaintenanceModeData {
  modeType: 'full' | 'partial' | 'scheduled';
  startTime?: Date;
  endTime?: Date;
  message: string;
  allowedIps?: string[];
  allowedUsers?: string[];
  createdBy: string;
}

export interface MaintenanceInfo {
  id: string;
  tenantId: string;
  isActive: boolean;
  modeType: string;
  startTime?: Date;
  endTime?: Date;
  message: string;
  allowedIps: string[];
  allowedUsers: string[];
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
}

export class MaintenanceService {
  private prisma: PrismaClient;

  constructor() {
    this.prisma = new PrismaClient();
  }

  /**
   * Check if maintenance mode is active for a tenant
   */
  async isMaintenanceMode(tenantId: string): Promise<boolean> {
    try {
      const maintenance = await this.prisma.maintenanceMode.findFirst({
        where: {
          tenantId,
          isActive: true,
          OR: [
            { endTime: null },
            { endTime: { gt: new Date() } }
          ]
        }
      });
      
      return !!maintenance;
    } catch (error) {
      logger.error('Failed to check maintenance mode', error as Error, {
        context: 'MaintenanceService.isMaintenanceMode',
        details: { tenantId }
      });
      return false;
    }
  }

  /**
   * Get current maintenance info for a tenant
   */
  async getMaintenanceInfo(tenantId: string): Promise<MaintenanceInfo | null> {
    try {
      const maintenance = await this.prisma.maintenanceMode.findFirst({
        where: { 
          tenantId,
          isActive: true 
        },
        orderBy: { createdAt: 'desc' }
      });

      if (!maintenance) return null;

      return {
        id: maintenance.id,
        tenantId: maintenance.tenantId,
        isActive: maintenance.isActive,
        modeType: maintenance.modeType,
        startTime: maintenance.startTime,
        endTime: maintenance.endTime,
        message: maintenance.message,
        allowedIps: maintenance.allowedIps ? maintenance.allowedIps.split(',').filter(Boolean) : [],
        allowedUsers: maintenance.allowedUsers ? maintenance.allowedUsers.split(',').filter(Boolean) : [],
        createdBy: maintenance.createdBy,
        createdAt: maintenance.createdAt,
        updatedAt: maintenance.updatedAt
      };
    } catch (error) {
      logger.error('Failed to get maintenance info', error as Error, {
        context: 'MaintenanceService.getMaintenanceInfo',
        details: { tenantId }
      });
      return null;
    }
  }

  /**
   * Enable maintenance mode for a tenant
   */
  async enableMaintenanceMode(tenantId: string, data: MaintenanceModeData): Promise<MaintenanceInfo> {
    try {
      // Disable any existing maintenance mode for this tenant
      await this.prisma.maintenanceMode.updateMany({
        where: { 
          tenantId,
          isActive: true 
        },
        data: { 
          isActive: false,
          updatedAt: new Date()
        }
      });

      // Create new maintenance mode
      const maintenance = await this.prisma.maintenanceMode.create({
        data: {
          tenantId,
          isActive: true,
          modeType: data.modeType,
          startTime: data.startTime || new Date(),
          endTime: data.endTime,
          message: data.message,
          allowedIps: (data.allowedIps || []).join(','),
          allowedUsers: (data.allowedUsers || []).join(','),
          createdBy: data.createdBy
        }
      });

      logger.info('Maintenance mode enabled', {
        context: 'MaintenanceService.enableMaintenanceMode',
        details: { 
          maintenanceId: maintenance.id,
          tenantId,
          modeType: data.modeType,
          createdBy: data.createdBy
        }
      });

      return {
        id: maintenance.id,
        tenantId: maintenance.tenantId,
        isActive: maintenance.isActive,
        modeType: maintenance.modeType,
        startTime: maintenance.startTime,
        endTime: maintenance.endTime,
        message: maintenance.message,
        allowedIps: maintenance.allowedIps ? maintenance.allowedIps.split(',').filter(Boolean) : [],
        allowedUsers: maintenance.allowedUsers ? maintenance.allowedUsers.split(',').filter(Boolean) : [],
        createdBy: maintenance.createdBy,
        createdAt: maintenance.createdAt,
        updatedAt: maintenance.updatedAt
      };
    } catch (error) {
      logger.error('Failed to enable maintenance mode', error as Error, {
        context: 'MaintenanceService.enableMaintenanceMode',
        details: { tenantId, data }
      });
      throw error;
    }
  }

  /**
   * Disable maintenance mode for a tenant
   */
  async disableMaintenanceMode(tenantId: string, disabledBy: string): Promise<void> {
    try {
      const result = await this.prisma.maintenanceMode.updateMany({
        where: { 
          tenantId,
          isActive: true 
        },
        data: { 
          isActive: false,
          endTime: new Date(),
          updatedAt: new Date()
        }
      });

      logger.info('Maintenance mode disabled', {
        context: 'MaintenanceService.disableMaintenanceMode',
        details: { 
          tenantId,
          disabledBy,
          affectedRows: result.count
        }
      });
    } catch (error) {
      logger.error('Failed to disable maintenance mode', error as Error, {
        context: 'MaintenanceService.disableMaintenanceMode',
        details: { tenantId, disabledBy }
      });
      throw error;
    }
  }

  /**
   * Check if user can bypass maintenance mode
   */
  async canBypassMaintenance(tenantId: string, userId: string, userIp: string): Promise<boolean> {
    try {
      const maintenance = await this.getMaintenanceInfo(tenantId);
      if (!maintenance) return true;

      // Check if user is in allowed users list
      if (maintenance.allowedUsers.includes(userId)) {
        return true;
      }

      // Check if IP is in allowed IPs list
      if (maintenance.allowedIps.includes(userIp)) {
        return true;
      }

      return false;
    } catch (error) {
      logger.error('Failed to check bypass permission', error as Error, {
        context: 'MaintenanceService.canBypassMaintenance',
        details: { tenantId, userId, userIp }
      });
      return false;
    }
  }

  /**
   * Schedule maintenance mode for future activation
   */
  async scheduleMaintenance(tenantId: string, data: MaintenanceModeData): Promise<MaintenanceInfo> {
    try {
      const maintenance = await this.prisma.maintenanceMode.create({
        data: {
          tenantId,
          isActive: false, // Will be activated at startTime
          modeType: data.modeType,
          startTime: data.startTime,
          endTime: data.endTime,
          message: data.message,
          allowedIps: (data.allowedIps || []).join(','),
          allowedUsers: (data.allowedUsers || []).join(','),
          createdBy: data.createdBy
        }
      });

      logger.info('Maintenance scheduled', {
        context: 'MaintenanceService.scheduleMaintenance',
        details: { 
          maintenanceId: maintenance.id,
          tenantId,
          startTime: data.startTime,
          endTime: data.endTime
        }
      });

      return {
        id: maintenance.id,
        tenantId: maintenance.tenantId,
        isActive: maintenance.isActive,
        modeType: maintenance.modeType,
        startTime: maintenance.startTime,
        endTime: maintenance.endTime,
        message: maintenance.message,
        allowedIps: maintenance.allowedIps ? maintenance.allowedIps.split(',').filter(Boolean) : [],
        allowedUsers: maintenance.allowedUsers ? maintenance.allowedUsers.split(',').filter(Boolean) : [],
        createdBy: maintenance.createdBy,
        createdAt: maintenance.createdAt,
        updatedAt: maintenance.updatedAt
      };
    } catch (error) {
      logger.error('Failed to schedule maintenance', error as Error, {
        context: 'MaintenanceService.scheduleMaintenance',
        details: { tenantId, data }
      });
      throw error;
    }
  }

  /**
   * Get maintenance history for a tenant
   */
  async getMaintenanceHistory(tenantId: string, limit: number = 10): Promise<MaintenanceInfo[]> {
    try {
      const maintenanceList = await this.prisma.maintenanceMode.findMany({
        where: { tenantId },
        orderBy: { createdAt: 'desc' },
        take: limit
      });

      return maintenanceList.map(maintenance => ({
        id: maintenance.id,
        tenantId: maintenance.tenantId,
        isActive: maintenance.isActive,
        modeType: maintenance.modeType,
        startTime: maintenance.startTime,
        endTime: maintenance.endTime,
        message: maintenance.message,
        allowedIps: maintenance.allowedIps ? maintenance.allowedIps.split(',').filter(Boolean) : [],
        allowedUsers: maintenance.allowedUsers ? maintenance.allowedUsers.split(',').filter(Boolean) : [],
        createdBy: maintenance.createdBy,
        createdAt: maintenance.createdAt,
        updatedAt: maintenance.updatedAt
      }));
    } catch (error) {
      logger.error('Failed to get maintenance history', error as Error, {
        context: 'MaintenanceService.getMaintenanceHistory',
        details: { tenantId, limit }
      });
      return [];
    }
  }

  /**
   * Send maintenance notification
   */
  async sendMaintenanceNotification(maintenanceId: string, userIds: string[]): Promise<void> {
    try {
      const maintenance = await this.prisma.maintenanceMode.findUnique({
        where: { id: maintenanceId }
      });

      if (!maintenance) {
        throw new Error('Maintenance mode not found');
      }

      // Get users to notify
      const users = await this.prisma.user.findMany({
        where: {
          id: { in: userIds },
          tenantId: maintenance.tenantId
        },
        select: { id: true, email: true, name: true }
      });

      // Send email notifications (placeholder - integrate with your email service)
      for (const user of users) {
        await this.sendEmailNotification(user.email, maintenance);
      }

      // Log notification
      await this.prisma.maintenanceNotification.create({
        data: {
          maintenanceId,
          notificationType: 'email',
          sentAt: new Date(),
          recipientCount: users.length,
          status: 'sent'
        }
      });

      logger.info('Maintenance notification sent', {
        context: 'MaintenanceService.sendMaintenanceNotification',
        details: { 
          maintenanceId,
          recipientCount: users.length
        }
      });
    } catch (error) {
      logger.error('Failed to send maintenance notification', error as Error, {
        context: 'MaintenanceService.sendMaintenanceNotification',
        details: { maintenanceId, userIds }
      });
      throw error;
    }
  }

  /**
   * Check for scheduled maintenance that should be activated
   */
  async checkScheduledMaintenance(): Promise<void> {
    try {
      const now = new Date();
      
      // Find scheduled maintenance that should be activated
      const scheduledMaintenance = await this.prisma.maintenanceMode.findMany({
        where: {
          isActive: false,
          modeType: 'scheduled',
          startTime: { lte: now }
        }
      });

      for (const maintenance of scheduledMaintenance) {
        await this.prisma.maintenanceMode.update({
          where: { id: maintenance.id },
          data: { 
            isActive: true,
            updatedAt: new Date()
          }
        });

        logger.info('Scheduled maintenance activated', {
          context: 'MaintenanceService.checkScheduledMaintenance',
          details: { 
            maintenanceId: maintenance.id,
            tenantId: maintenance.tenantId
          }
        });
      }
    } catch (error) {
      logger.error('Failed to check scheduled maintenance', error as Error, {
        context: 'MaintenanceService.checkScheduledMaintenance'
      });
    }
  }

  /**
   * Check for expired maintenance that should be deactivated
   */
  async checkExpiredMaintenance(): Promise<void> {
    try {
      const now = new Date();
      
      // Find active maintenance that has expired
      const expiredMaintenance = await this.prisma.maintenanceMode.findMany({
        where: {
          isActive: true,
          endTime: { lte: now }
        }
      });

      for (const maintenance of expiredMaintenance) {
        await this.prisma.maintenanceMode.update({
          where: { id: maintenance.id },
          data: { 
            isActive: false,
            updatedAt: new Date()
          }
        });

        logger.info('Expired maintenance deactivated', {
          context: 'MaintenanceService.checkExpiredMaintenance',
          details: { 
            maintenanceId: maintenance.id,
            tenantId: maintenance.tenantId
          }
        });
      }
    } catch (error) {
      logger.error('Failed to check expired maintenance', error as Error, {
        context: 'MaintenanceService.checkExpiredMaintenance'
      });
    }
  }

  /**
   * Private method to send email notification
   */
  private async sendEmailNotification(email: string, maintenance: any): Promise<void> {
    // TODO: Integrate with your email service (SendGrid, AWS SES, etc.)
    logger.info('Email notification sent', {
      context: 'MaintenanceService.sendEmailNotification',
      details: { 
        email,
        maintenanceId: maintenance.id,
        message: maintenance.message
      }
    });
  }

  /**
   * Get maintenance history with pagination
   */
  async getMaintenanceHistoryPaginated(tenantId: string, limit: number = 10, page: number = 1): Promise<{
    history: any[];
    totalPages: number;
    currentPage: number;
    totalCount: number;
  }> {
    try {
      const skip = (page - 1) * limit;

      // Get total count
      const totalCount = await this.prisma.maintenanceMode.count({
        where: { tenantId }
      });

      // Get paginated history
      const history = await this.prisma.maintenanceMode.findMany({
        where: { tenantId },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
        include: {
          tenant: {
            select: {
              id: true,
              name: true,
              subdomain: true
            }
          }
        }
      });

      const totalPages = Math.ceil(totalCount / limit);

      logger.info('Maintenance history fetched with pagination', {
        context: 'MaintenanceService.getMaintenanceHistoryPaginated',
        details: {
          tenantId,
          limit,
          page,
          totalCount,
          totalPages,
          returnedCount: history.length
        }
      });

      return {
        history,
        totalPages,
        currentPage: page,
        totalCount
      };
    } catch (error) {
      logger.error('Failed to get paginated maintenance history', error as Error, {
        context: 'MaintenanceService.getMaintenanceHistoryPaginated',
        details: { tenantId, limit, page }
      });
      throw error;
    }
  }

  /**
   * Update existing maintenance mode
   */
  async updateMaintenanceMode(tenantId: string, updateData: {
    modeType: 'full' | 'partial' | 'scheduled';
    message: string;
    allowedIps?: string[];
    allowedUsers?: string[];
  }): Promise<any> {
    try {
      // Find active maintenance mode for the tenant
      const existingMaintenance = await this.prisma.maintenanceMode.findFirst({
        where: {
          tenantId,
          isActive: true
        }
      });

      if (!existingMaintenance) {
        throw new Error('No active maintenance mode found for this tenant');
      }

      // Update the maintenance mode
      const updatedMaintenance = await this.prisma.maintenanceMode.update({
        where: { id: existingMaintenance.id },
        data: {
          modeType: updateData.modeType,
          message: updateData.message,
          allowedIps: updateData.allowedIps?.join(',') || '',
          allowedUsers: updateData.allowedUsers?.join(',') || '',
          updatedAt: new Date()
        }
      });

      logger.info('Maintenance mode updated', {
        context: 'MaintenanceService.updateMaintenanceMode',
        details: {
          tenantId,
          maintenanceId: updatedMaintenance.id,
          modeType: updateData.modeType,
          message: updateData.message,
          allowedUsersCount: updateData.allowedUsers?.length || 0,
          allowedIpsCount: updateData.allowedIps?.length || 0
        }
      });

      return updatedMaintenance;
    } catch (error) {
      logger.error('Failed to update maintenance mode', error as Error, {
        context: 'MaintenanceService.updateMaintenanceMode',
        details: { tenantId, updateData }
      });
      throw error;
    }
  }

  /**
   * Cleanup old maintenance records
   */
  async cleanupOldMaintenance(olderThanDays: number = 30): Promise<void> {
    try {
      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - olderThanDays);

      const result = await this.prisma.maintenanceMode.deleteMany({
        where: {
          isActive: false,
          createdAt: { lt: cutoffDate }
        }
      });

      logger.info('Old maintenance records cleaned up', {
        context: 'MaintenanceService.cleanupOldMaintenance',
        details: { 
          deletedCount: result.count,
          olderThanDays
        }
      });
    } catch (error) {
      logger.error('Failed to cleanup old maintenance records', error as Error, {
        context: 'MaintenanceService.cleanupOldMaintenance',
        details: { olderThanDays }
      });
    }
  }
}
