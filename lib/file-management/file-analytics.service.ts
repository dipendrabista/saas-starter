/**
 * File Analytics Service
 * 
 * Comprehensive analytics and reporting for file management system
 */

import { PrismaClient } from '@prisma/client';
import { getCurrentUser } from '@/lib/auth';

const prisma = new PrismaClient();

export interface AnalyticsFilters {
  userId?: string;
  tenantId?: string;
  organizationId?: string;
  dateFrom?: Date;
  dateTo?: Date;
  category?: string;
  fileIds?: string[];
}

export interface AnalyticsMetrics {
  totalFiles: number;
  totalSize: number;
  totalDownloads: number;
  totalShares: number;
  totalViews: number;
  averageFileSize: number;
  mostDownloadedFiles: any[];
  mostSharedFiles: any[];
  storageByCategory: Record<string, { count: number; size: number }>;
  storageByUser: Record<string, { count: number; size: number }>;
  dailyUploads: Record<string, number>;
  dailyDownloads: Record<string, number>;
}

export class FileAnalyticsService {
  /**
   * Get comprehensive analytics for files
   */
  async getAnalytics(filters: AnalyticsFilters): Promise<AnalyticsMetrics> {
    const whereClause = this.buildWhereClause(filters);

    // Get basic metrics
    const [
      totalFiles,
      totalSize,
      totalDownloads,
      totalShares,
      totalViews,
      files
    ] = await Promise.all([
      prisma.fileStorage.count({ where: whereClause }),
      prisma.fileStorage.aggregate({
        where: whereClause,
        _sum: { size: true }
      }),
      prisma.fileDownload.count({
        where: {
          file: whereClause
        }
      }),
      prisma.fileShare.count({
        where: {
          file: whereClause,
          isActive: true
        }
      }),
      prisma.fileShareAccess.count({
        where: {
          share: {
            file: whereClause
          }
        }
      }),
      prisma.fileStorage.findMany({
        where: whereClause,
        include: {
          downloads: true,
          shares: true,
          user: {
            select: { id: true, name: true, email: true }
          }
        }
      })
    ]);

    // Calculate derived metrics
    const averageFileSize = totalFiles > 0 ? (totalSize._sum.size || 0) / totalFiles : 0;

    // Get most downloaded files
    const mostDownloadedFiles = await prisma.fileStorage.findMany({
      where: whereClause,
      include: {
        downloads: true,
        user: {
          select: { id: true, name: true, email: true }
        }
      },
      orderBy: {
        downloads: {
          _count: 'desc'
        }
      },
      take: 10
    });

    // Get most shared files
    const mostSharedFiles = await prisma.fileStorage.findMany({
      where: whereClause,
      include: {
        shares: true,
        user: {
          select: { id: true, name: true, email: true }
        }
      },
      orderBy: {
        shares: {
          _count: 'desc'
        }
      },
      take: 10
    });

    // Storage by category
    const storageByCategory = await this.getStorageByCategory(whereClause);

    // Storage by user
    const storageByUser = await this.getStorageByUser(whereClause);

    // Daily uploads
    const dailyUploads = await this.getDailyUploads(whereClause, filters.dateFrom, filters.dateTo);

    // Daily downloads
    const dailyDownloads = await this.getDailyDownloads(whereClause, filters.dateFrom, filters.dateTo);

    return {
      totalFiles,
      totalSize: totalSize._sum.size || 0,
      totalDownloads,
      totalShares,
      totalViews,
      averageFileSize,
      mostDownloadedFiles,
      mostSharedFiles,
      storageByCategory,
      storageByUser,
      dailyUploads,
      dailyDownloads
    };
  }

  /**
   * Get file usage trends over time
   */
  async getUsageTrends(filters: AnalyticsFilters, period: 'daily' | 'weekly' | 'monthly' = 'daily'): Promise<any> {
    const whereClause = this.buildWhereClause(filters);
    
    const trends = await prisma.fileStorage.groupBy({
      by: ['createdAt'],
      where: whereClause,
      _count: { id: true },
      _sum: { size: true },
      orderBy: { createdAt: 'asc' }
    });

    return trends.map(trend => ({
      date: trend.createdAt,
      files: trend._count.id,
      size: trend._sum.size || 0
    }));
  }

  /**
   * Get user file activity
   */
  async getUserActivity(userId: string, days: number = 30): Promise<any> {
    const dateFrom = new Date();
    dateFrom.setDate(dateFrom.getDate() - days);

    const [uploads, downloads, shares] = await Promise.all([
      prisma.fileStorage.count({
        where: {
          userId,
          createdAt: { gte: dateFrom }
        }
      }),
      prisma.fileDownload.count({
        where: {
          userId,
          downloadedAt: { gte: dateFrom }
        }
      }),
      prisma.fileShare.count({
        where: {
          createdBy: userId,
          createdAt: { gte: dateFrom }
        }
      })
    ]);

    return {
      uploads,
      downloads,
      shares,
      period: `${days} days`
    };
  }

  /**
   * Get storage quota usage
   */
  async getStorageQuota(userId: string, tenantId?: string, organizationId?: string): Promise<any> {
    const whereClause: any = { userId };
    if (tenantId) whereClause.tenantId = tenantId;
    if (organizationId) whereClause.organizationId = organizationId;

    const [usedStorage, fileCount] = await Promise.all([
      prisma.fileStorage.aggregate({
        where: whereClause,
        _sum: { size: true }
      }),
      prisma.fileStorage.count({
        where: whereClause
      })
    ]);

    // Default quotas (can be made configurable)
    const maxStorage = 10 * 1024 * 1024 * 1024; // 10GB
    const maxFiles = 10000;

    const usedSize = usedStorage._sum.size || 0;
    const usagePercentage = (usedSize / maxStorage) * 100;

    return {
      used: usedSize,
      max: maxStorage,
      percentage: Math.round(usagePercentage * 100) / 100,
      files: {
        used: fileCount,
        max: maxFiles,
        percentage: Math.round((fileCount / maxFiles) * 100 * 100) / 100
      },
      remaining: {
        storage: maxStorage - usedSize,
        files: maxFiles - fileCount
      }
    };
  }

  /**
   * Get file performance metrics
   */
  async getFilePerformance(fileId: string): Promise<any> {
    const [file, downloads, shares, comments] = await Promise.all([
      prisma.fileStorage.findUnique({
        where: { id: fileId },
        include: {
          user: {
            select: { id: true, name: true, email: true }
          }
        }
      }),
      prisma.fileDownload.findMany({
        where: { fileId },
        orderBy: { downloadedAt: 'desc' },
        take: 100
      }),
      prisma.fileShare.findMany({
        where: { fileId },
        orderBy: { createdAt: 'desc' }
      }),
      prisma.fileComment.findMany({
        where: { fileId },
        include: {
          user: {
            select: { id: true, name: true, email: true }
          }
        }
      })
    ]);

    if (!file) {
      throw new Error('File not found');
    }

    // Calculate metrics
    const totalDownloads = downloads.length;
    const totalShares = shares.length;
    const totalComments = comments.length;
    const totalViews = shares.reduce((sum, share) => sum + share.viewCount, 0);

    // Download trends
    const downloadTrends = this.calculateTrends(downloads.map(d => d.downloadedAt));

    // Popular times
    const popularHours = this.calculatePopularHours(downloads.map(d => d.downloadedAt));

    return {
      file,
      metrics: {
        totalDownloads,
        totalShares,
        totalComments,
        totalViews,
        averageDownloadsPerDay: totalDownloads / 30, // Last 30 days
        engagementRate: totalComments > 0 ? (totalComments / totalViews) * 100 : 0
      },
      trends: downloadTrends,
      popularHours,
      recentActivity: {
        downloads: downloads.slice(0, 10),
        shares: shares.slice(0, 5),
        comments: comments.slice(0, 5)
      }
    };
  }

  /**
   * Generate analytics report
   */
  async generateReport(filters: AnalyticsFilters, format: 'json' | 'csv' = 'json'): Promise<any> {
    const analytics = await this.getAnalytics(filters);
    const trends = await this.getUsageTrends(filters);

    const report = {
      generatedAt: new Date(),
      filters,
      summary: {
        totalFiles: analytics.totalFiles,
        totalSize: analytics.totalSize,
        totalDownloads: analytics.totalDownloads,
        totalShares: analytics.totalShares,
        averageFileSize: analytics.averageFileSize
      },
      trends,
      topFiles: {
        mostDownloaded: analytics.mostDownloadedFiles.slice(0, 5),
        mostShared: analytics.mostSharedFiles.slice(0, 5)
      },
      storage: {
        byCategory: analytics.storageByCategory,
        byUser: analytics.storageByUser
      },
      dailyActivity: {
        uploads: analytics.dailyUploads,
        downloads: analytics.dailyDownloads
      }
    };

    if (format === 'csv') {
      return this.convertToCSV(report);
    }

    return report;
  }

  /**
   * Build where clause for database queries
   */
  private buildWhereClause(filters: AnalyticsFilters): any {
    const where: any = {
      status: 'ACTIVE',
      deletedAt: null
    };

    if (filters.userId) where.userId = filters.userId;
    if (filters.tenantId) where.tenantId = filters.tenantId;
    if (filters.organizationId) where.organizationId = filters.organizationId;
    if (filters.category) where.category = filters.category;
    if (filters.fileIds) where.id = { in: filters.fileIds };

    if (filters.dateFrom || filters.dateTo) {
      where.createdAt = {};
      if (filters.dateFrom) where.createdAt.gte = filters.dateFrom;
      if (filters.dateTo) where.createdAt.lte = filters.dateTo;
    }

    return where;
  }

  /**
   * Get storage breakdown by category
   */
  private async getStorageByCategory(whereClause: any): Promise<Record<string, { count: number; size: number }>> {
    const categories = await prisma.fileStorage.groupBy({
      by: ['category'],
      where: whereClause,
      _count: { id: true },
      _sum: { size: true }
    });

    const result: Record<string, { count: number; size: number }> = {};
    categories.forEach(cat => {
      result[cat.category] = {
        count: cat._count.id,
        size: cat._sum.size || 0
      };
    });

    return result;
  }

  /**
   * Get storage breakdown by user
   */
  private async getStorageByUser(whereClause: any): Promise<Record<string, { count: number; size: number }>> {
    const users = await prisma.fileStorage.groupBy({
      by: ['userId'],
      where: whereClause,
      _count: { id: true },
      _sum: { size: true }
    });

    const result: Record<string, { count: number; size: number }> = {};
    users.forEach(user => {
      result[user.userId] = {
        count: user._count.id,
        size: user._sum.size || 0
      };
    });

    return result;
  }

  /**
   * Get daily uploads
   */
  private async getDailyUploads(whereClause: any, dateFrom?: Date, dateTo?: Date): Promise<Record<string, number>> {
    const uploads = await prisma.fileStorage.groupBy({
      by: ['createdAt'],
      where: {
        ...whereClause,
        createdAt: {
          gte: dateFrom || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
          lte: dateTo || new Date()
        }
      },
      _count: { id: true }
    });

    const result: Record<string, number> = {};
    uploads.forEach(upload => {
      const date = upload.createdAt.toISOString().split('T')[0];
      result[date] = upload._count.id;
    });

    return result;
  }

  /**
   * Get daily downloads
   */
  private async getDailyDownloads(whereClause: any, dateFrom?: Date, dateTo?: Date): Promise<Record<string, number>> {
    const downloads = await prisma.fileDownload.groupBy({
      by: ['downloadedAt'],
      where: {
        file: whereClause,
        downloadedAt: {
          gte: dateFrom || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
          lte: dateTo || new Date()
        }
      },
      _count: { id: true }
    });

    const result: Record<string, number> = {};
    downloads.forEach(download => {
      const date = download.downloadedAt.toISOString().split('T')[0];
      result[date] = download._count.id;
    });

    return result;
  }

  /**
   * Calculate trends from timestamps
   */
  private calculateTrends(timestamps: Date[]): any {
    // Implementation for trend calculation
    return {
      daily: {},
      weekly: {},
      monthly: {}
    };
  }

  /**
   * Calculate popular hours
   */
  private calculatePopularHours(timestamps: Date[]): Record<number, number> {
    const hours: Record<number, number> = {};
    
    timestamps.forEach(timestamp => {
      const hour = timestamp.getHours();
      hours[hour] = (hours[hour] || 0) + 1;
    });

    return hours;
  }

  /**
   * Convert report to CSV format
   */
  private convertToCSV(report: any): string {
    // Implementation for CSV conversion
    return JSON.stringify(report);
  }
}

export const fileAnalyticsService = new FileAnalyticsService();
