/**
 * File Locking Service
 * 
 * File locking mechanism to prevent concurrent editing conflicts
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export interface FileLock {
  id: string;
  fileId: string;
  userId: string;
  lockedAt: Date;
  expiresAt: Date;
  lockType: 'edit' | 'view' | 'download';
  reason?: string;
}

export class FileLockingService {
  /**
   * Lock a file for editing
   */
  async lockFile(fileId: string, userId: string, lockType: 'edit' | 'view' | 'download' = 'edit', duration: number = 30): Promise<FileLock> {
    // Check if file is already locked
    const existingLock = await prisma.fileLock.findFirst({
      where: {
        fileId,
        expiresAt: { gt: new Date() }
      }
    });

    if (existingLock && existingLock.userId !== userId) {
      throw new Error('File is currently locked by another user');
    }

    // Create or update lock
    const expiresAt = new Date(Date.now() + duration * 60 * 1000); // duration in minutes
    
    const lock = await prisma.fileLock.upsert({
      where: { fileId },
      update: {
        userId,
        lockedAt: new Date(),
        expiresAt,
        lockType,
        isActive: true
      },
      create: {
        fileId,
        userId,
        lockedAt: new Date(),
        expiresAt,
        lockType,
        isActive: true
      }
    });

    return lock;
  }

  /**
   * Unlock a file
   */
  async unlockFile(fileId: string, userId: string): Promise<void> {
    await prisma.fileLock.updateMany({
      where: {
        fileId,
        userId
      },
      data: {
        isActive: false,
        unlockedAt: new Date()
      }
    });
  }

  /**
   * Extend file lock
   */
  async extendLock(fileId: string, userId: string, additionalMinutes: number = 30): Promise<void> {
    await prisma.fileLock.updateMany({
      where: {
        fileId,
        userId,
        isActive: true
      },
      data: {
        expiresAt: new Date(Date.now() + additionalMinutes * 60 * 1000)
      }
    });
  }

  /**
   * Check if file is locked
   */
  async isFileLocked(fileId: string): Promise<{ locked: boolean; lock?: FileLock }> {
    const lock = await prisma.fileLock.findFirst({
      where: {
        fileId,
        isActive: true,
        expiresAt: { gt: new Date() }
      },
      include: {
        user: {
          select: { id: true, name: true, email: true }
        }
      }
    });

    return {
      locked: !!lock,
      lock: lock as any
    };
  }

  /**
   * Get all active locks for a user
   */
  async getUserLocks(userId: string): Promise<FileLock[]> {
    return await prisma.fileLock.findMany({
      where: {
        userId,
        isActive: true,
        expiresAt: { gt: new Date() }
      },
      include: {
        file: {
          select: { id: true, name: true, originalName: true }
        }
      }
    });
  }

  /**
   * Clean up expired locks
   */
  async cleanupExpiredLocks(): Promise<number> {
    const result = await prisma.fileLock.updateMany({
      where: {
        expiresAt: { lt: new Date() },
        isActive: true
      },
      data: {
        isActive: false,
        unlockedAt: new Date()
      }
    });

    return result.count;
  }
}

export const fileLockingService = new FileLockingService();
