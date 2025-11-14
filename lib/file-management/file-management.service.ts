/**
 * File Management Service
 * 
 * A comprehensive service for handling all file operations in a production-ready manner.
 * Features: Upload, storage, sharing, analytics, version control, and more.
 */

import { PrismaClient } from '@prisma/client';
import { v4 as uuidv4 } from 'uuid';
import { createHash } from 'crypto';
import { promises as fs } from 'fs';
import path from 'path';
import sharp from 'sharp';

const prisma = new PrismaClient();

export interface FileUploadOptions {
  userId: string;
  tenantId?: string;
  organizationId?: string;
  category?: string;
  tags?: string[];
  isPublic?: boolean;
  metadata?: Record<string, any>;
}

export interface FileShareOptions {
  permissions: string[];
  password?: string;
  expiresAt?: Date;
  maxDownloads?: number;
  maxViews?: number;
  allowComments?: boolean;
}

export interface FileSearchOptions {
  query?: string;
  category?: string;
  tags?: string[];
  userId?: string;
  tenantId?: string;
  organizationId?: string;
  isPublic?: boolean;
  isStarred?: boolean;
  dateFrom?: Date;
  dateTo?: Date;
  sizeMin?: number;
  sizeMax?: number;
  mimeTypes?: string[];
  sortBy?: 'name' | 'size' | 'createdAt' | 'updatedAt' | 'downloads';
  sortOrder?: 'asc' | 'desc';
  page?: number;
  limit?: number;
}

export class FileManagementService {
  /**
   * Upload a file to the system
   */
  async uploadFile(
    file: Buffer,
    filename: string,
    mimeType: string,
    options: FileUploadOptions
  ): Promise<any> {
    try {
      // Generate unique file ID and path
      const fileId = uuidv4();
      const fileHash = createHash('md5').update(file).digest('hex');
      const extension = path.extname(filename);
      const baseName = path.basename(filename, extension);
      
      // Create file path
      const filePath = `/uploads/${options.userId}/${fileId}${extension}`;
      const fullPath = path.join(process.cwd(), 'public', filePath);
      
      // Ensure directory exists
      await fs.mkdir(path.dirname(fullPath), { recursive: true });
      
      // Save file
      await fs.writeFile(fullPath, file);
      
      // Generate thumbnail for images
      let thumbnailPath: string | null = null;
      if (mimeType.startsWith('image/')) {
        try {
          thumbnailPath = await this.generateThumbnail(file, fileId);
        } catch (error) {
          console.warn('Failed to generate thumbnail:', error);
        }
      }
      
      // Determine file category
      const category = this.getFileCategory(mimeType);
      
      // Create database record
      const fileRecord = await prisma.fileStorage.create({
        data: {
          id: fileId,
          name: baseName,
          originalName: filename,
          mimeType,
          size: file.length,
          path: filePath,
          url: `/api/files/${fileId}`,
          thumbnail: thumbnailPath,
          category,
          tags: options.tags || [],
          userId: options.userId,
          tenantId: options.tenantId,
          organizationId: options.organizationId,
          isPublic: options.isPublic || false,
          metadata: options.metadata || {}
        }
      });
      
      // Create analytics record
      await prisma.fileAnalytics.create({
        data: {
          fileId: fileRecord.id,
          views: 0,
          downloads: 0,
          shares: 0,
          comments: 0
        }
      });
      
      return fileRecord;
    } catch (error) {
      console.error('File upload error:', error);
      throw new Error('Failed to upload file');
    }
  }
  
  /**
   * Get file by ID
   */
  async getFile(fileId: string, userId?: string): Promise<any> {
    const file = await prisma.fileStorage.findUnique({
      where: { id: fileId },
      include: {
        user: {
          select: { id: true, name: true, email: true }
        },
        downloads: {
          take: 10,
          orderBy: { downloadedAt: 'desc' },
          include: {
            user: {
              select: { id: true, name: true, email: true }
            }
          }
        },
        shares: {
          where: { isActive: true },
          orderBy: { createdAt: 'desc' }
        },
        versions: {
          orderBy: { version: 'desc' }
        },
        comments: {
          include: {
            user: {
              select: { id: true, name: true, email: true }
            },
            replies: {
              include: {
                user: {
                  select: { id: true, name: true, email: true }
                }
              }
            }
          },
          orderBy: { createdAt: 'asc' }
        }
      }
    });
    
    if (!file) {
      throw new Error('File not found');
    }
    
    // Check permissions
    if (!file.isPublic && file.userId !== userId) {
      throw new Error('Access denied');
    }
    
    return file;
  }
  
  /**
   * Search files with advanced filtering
   */
  async searchFiles(options: FileSearchOptions): Promise<{
    files: any[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    const {
      query,
      category,
      tags,
      userId,
      tenantId,
      organizationId,
      isPublic,
      isStarred,
      dateFrom,
      dateTo,
      sizeMin,
      sizeMax,
      mimeTypes,
      sortBy = 'createdAt',
      sortOrder = 'desc',
      page = 1,
      limit = 20
    } = options;
    
    const skip = (page - 1) * limit;
    
    // Build where clause
    const where: any = {
      status: 'ACTIVE',
      deletedAt: null
    };
    
    if (query) {
      where.OR = [
        { name: { contains: query, mode: 'insensitive' } },
        { originalName: { contains: query, mode: 'insensitive' } },
        { tags: { has: query } }
      ];
    }
    
    if (category) where.category = category;
    if (tags && tags.length > 0) where.tags = { hasSome: tags };
    if (userId) where.userId = userId;
    if (tenantId) where.tenantId = tenantId;
    if (organizationId) where.organizationId = organizationId;
    if (isPublic !== undefined) where.isPublic = isPublic;
    if (isStarred !== undefined) where.isStarred = isStarred;
    
    if (dateFrom || dateTo) {
      where.createdAt = {};
      if (dateFrom) where.createdAt.gte = dateFrom;
      if (dateTo) where.createdAt.lte = dateTo;
    }
    
    if (sizeMin || sizeMax) {
      where.size = {};
      if (sizeMin) where.size.gte = sizeMin;
      if (sizeMax) where.size.lte = sizeMax;
    }
    
    if (mimeTypes && mimeTypes.length > 0) {
      where.mimeType = { in: mimeTypes };
    }
    
    // Build order by clause
    const orderBy: any = {};
    orderBy[sortBy] = sortOrder;
    
    // Execute queries
    const [files, total] = await Promise.all([
      prisma.fileStorage.findMany({
        where,
        orderBy,
        skip,
        take: limit,
        include: {
          user: {
            select: { id: true, name: true, email: true }
          },
          downloads: {
            take: 5,
            orderBy: { downloadedAt: 'desc' }
          },
          shares: {
            where: { isActive: true },
            take: 3
          }
        }
      }),
      prisma.fileStorage.count({ where })
    ]);
    
    return {
      files,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit)
    };
  }
  
  /**
   * Create a share link for a file
   */
  async createShareLink(fileId: string, userId: string, options: FileShareOptions): Promise<any> {
    const file = await this.getFile(fileId, userId);
    
    const shareToken = uuidv4();
    const shareUrl = `${process.env.NEXT_PUBLIC_APP_URL}/share/${shareToken}`;
    
    const shareLink = await prisma.fileShare.create({
      data: {
        fileId,
        shareToken,
        shareUrl,
        permissions: options.permissions,
        password: options.password,
        expiresAt: options.expiresAt,
        maxDownloads: options.maxDownloads,
        maxViews: options.maxViews,
        allowComments: options.allowComments || false,
        createdBy: userId
      }
    });
    
    return shareLink;
  }
  
  /**
   * Access a shared file
   */
  async accessSharedFile(shareToken: string, action: string, userId?: string, ipAddress?: string): Promise<any> {
    const share = await prisma.fileShare.findUnique({
      where: { shareToken },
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
    
    if (!share || !share.isActive) {
      throw new Error('Share link not found or inactive');
    }
    
    // Check expiration
    if (share.expiresAt && share.expiresAt < new Date()) {
      throw new Error('Share link has expired');
    }
    
    // Check limits
    if (action === 'download' && share.maxDownloads && share.downloadCount >= share.maxDownloads) {
      throw new Error('Download limit reached');
    }
    
    if (action === 'view' && share.maxViews && share.viewCount >= share.maxViews) {
      throw new Error('View limit reached');
    }
    
    // Record access
    await prisma.fileShareAccess.create({
      data: {
        shareId: share.id,
        userId,
        ipAddress,
        action
      }
    });
    
    // Update counters
    const updateData: any = {};
    if (action === 'download') {
      updateData.downloadCount = { increment: 1 };
    } else if (action === 'view') {
      updateData.viewCount = { increment: 1 };
    }
    
    if (Object.keys(updateData).length > 0) {
      await prisma.fileShare.update({
        where: { id: share.id },
        data: updateData
      });
    }
    
    return share.file;
  }
  
  /**
   * Add a comment to a file
   */
  async addComment(fileId: string, userId: string, content: string, parentId?: string): Promise<any> {
    const comment = await prisma.fileComment.create({
      data: {
        fileId,
        userId,
        content,
        parentId
      },
      include: {
        user: {
          select: { id: true, name: true, email: true }
        },
        replies: {
          include: {
            user: {
              select: { id: true, name: true, email: true }
            }
          }
        }
      }
    });
    
    // Update analytics
    await prisma.fileAnalytics.updateMany({
      where: { fileId },
      data: { comments: { increment: 1 } }
    });
    
    return comment;
  }
  
  /**
   * Create a file collection
   */
  async createCollection(
    name: string,
    userId: string,
    description?: string,
    tenantId?: string,
    organizationId?: string
  ): Promise<any> {
    const collectionPath = `/collections/${userId}/${uuidv4()}`;
    
    return await prisma.fileCollection.create({
      data: {
        name,
        description,
        path: collectionPath,
        userId,
        tenantId,
        organizationId
      }
    });
  }
  
  /**
   * Add file to collection
   */
  async addFileToCollection(collectionId: string, fileId: string): Promise<any> {
    return await prisma.fileCollectionItem.create({
      data: {
        collectionId,
        fileId
      },
      include: {
        file: true,
        collection: true
      }
    });
  }
  
  /**
   * Get file analytics
   */
  async getFileAnalytics(fileId: string, userId: string): Promise<any> {
    const file = await this.getFile(fileId, userId);
    
    const analytics = await prisma.fileAnalytics.findUnique({
      where: { fileId }
    });
    
    const downloads = await prisma.fileDownload.count({
      where: { fileId }
    });
    
    const shares = await prisma.fileShare.count({
      where: { fileId, isActive: true }
    });
    
    const comments = await prisma.fileComment.count({
      where: { fileId }
    });
    
    return {
      ...analytics,
      totalDownloads: downloads,
      activeShares: shares,
      totalComments: comments,
      file
    };
  }
  
  /**
   * Delete a file
   */
  async deleteFile(fileId: string, userId: string): Promise<void> {
    const file = await this.getFile(fileId, userId);
    
    if (file.userId !== userId) {
      throw new Error('Permission denied');
    }
    
    // Soft delete
    await prisma.fileStorage.update({
      where: { id: fileId },
      data: {
        status: 'DELETED',
        deletedAt: new Date()
      }
    });
    
    // TODO: Schedule actual file deletion from storage
  }
  
  /**
   * Generate thumbnail for image files
   */
  private async generateThumbnail(fileBuffer: Buffer, fileId: string): Promise<string> {
    const thumbnailPath = `/thumbnails/${fileId}.jpg`;
    const fullPath = path.join(process.cwd(), 'public', thumbnailPath);
    
    // Ensure directory exists
    await fs.mkdir(path.dirname(fullPath), { recursive: true });
    
    // Generate thumbnail
    await sharp(fileBuffer)
      .resize(300, 300, { fit: 'inside', withoutEnlargement: true })
      .jpeg({ quality: 80 })
      .toFile(fullPath);
    
    return thumbnailPath;
  }
  
  /**
   * Get file category from MIME type
   */
  private getFileCategory(mimeType: string): string {
    if (mimeType.startsWith('image/')) return 'image';
    if (mimeType.startsWith('video/')) return 'video';
    if (mimeType.startsWith('audio/')) return 'audio';
    if (mimeType.includes('pdf') || mimeType.includes('document') || mimeType.includes('text')) return 'document';
    if (mimeType.includes('zip') || mimeType.includes('rar') || mimeType.includes('tar')) return 'archive';
    
    const codeExtensions = ['js', 'ts', 'jsx', 'tsx', 'html', 'css', 'scss', 'sass', 'less', 'py', 'java', 'cpp', 'c', 'cs', 'php', 'rb', 'go', 'rs', 'swift', 'kt', 'dart', 'vue', 'svelte', 'astro'];
    const extension = mimeType.split('/')[1];
    if (codeExtensions.includes(extension)) return 'code';
    
    return 'other';
  }
}

export const fileManagementService = new FileManagementService();
