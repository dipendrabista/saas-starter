/**
 * File Duplicate Detection Service
 * 
 * Advanced duplicate detection using content hashing and similarity analysis
 */

import { PrismaClient } from '@prisma/client';
import crypto from 'crypto';
import { promises as fs } from 'fs';
import path from 'path';

const prisma = new PrismaClient();

export interface DuplicateDetectionOptions {
  method: 'hash' | 'content' | 'similarity';
  threshold?: number; // 0-1 similarity threshold
  includeMetadata?: boolean;
}

export interface DuplicateResult {
  fileId: string;
  duplicates: {
    fileId: string;
    similarity: number;
    reason: string;
  }[];
}

export class FileDuplicateDetectionService {
  /**
   * Detect duplicates for a specific file
   */
  async detectDuplicates(fileId: string, options: DuplicateDetectionOptions = { method: 'hash' }): Promise<DuplicateResult> {
    const file = await prisma.fileStorage.findUnique({
      where: { id: fileId }
    });

    if (!file) {
      throw new Error('File not found');
    }

    const duplicates: { fileId: string; similarity: number; reason: string }[] = [];

    switch (options.method) {
      case 'hash':
        duplicates.push(...await this.detectByHash(file));
        break;
      case 'content':
        duplicates.push(...await this.detectByContent(file));
        break;
      case 'similarity':
        duplicates.push(...await this.detectBySimilarity(file, options.threshold || 0.8));
        break;
    }

    // Store duplicate records
    for (const duplicate of duplicates) {
      await prisma.fileDuplicate.upsert({
        where: {
          originalFileId_duplicateFileId: {
            originalFileId: fileId,
            duplicateFileId: duplicate.fileId
          }
        },
        update: {
          similarity: duplicate.similarity
        },
        create: {
          originalFileId: fileId,
          duplicateFileId: duplicate.fileId,
          similarity: duplicate.similarity
        }
      });
    }

    return {
      fileId,
      duplicates
    };
  }

  /**
   * Detect duplicates by file hash
   */
  private async detectByHash(file: any): Promise<{ fileId: string; similarity: number; reason: string }[]> {
    const duplicates: { fileId: string; similarity: number; reason: string }[] = [];

    // Calculate file hash
    const filePath = path.join(process.cwd(), 'public', file.path);
    const fileBuffer = await fs.readFile(filePath);
    const fileHash = crypto.createHash('sha256').update(fileBuffer).digest('hex');

    // Find files with same hash
    const sameHashFiles = await prisma.fileStorage.findMany({
      where: {
        id: { not: file.id },
        metadata: {
          path: ['fileHash'],
          equals: fileHash
        }
      }
    });

    for (const duplicateFile of sameHashFiles) {
      duplicates.push({
        fileId: duplicateFile.id,
        similarity: 1.0,
        reason: 'Exact hash match'
      });
    }

    return duplicates;
  }

  /**
   * Detect duplicates by content analysis
   */
  private async detectByContent(file: any): Promise<{ fileId: string; similarity: number; reason: string }[]> {
    const duplicates: { fileId: string; similarity: number; reason: string }[] = [];

    // For images, use perceptual hashing
    if (file.mimeType.startsWith('image/')) {
      const perceptualHash = await this.calculatePerceptualHash(file);
      
      const similarImages = await prisma.fileStorage.findMany({
        where: {
          id: { not: file.id },
          mimeType: { startsWith: 'image/' },
          metadata: {
            path: ['perceptualHash'],
            not: null
          }
        }
      });

      for (const similarFile of similarImages) {
        const similarity = this.calculateHammingDistance(perceptualHash, similarFile.metadata?.perceptualHash);
        if (similarity > 0.8) {
          duplicates.push({
            fileId: similarFile.id,
            similarity,
            reason: 'Perceptual similarity'
          });
        }
      }
    }

    // For text files, use content similarity
    if (file.mimeType.startsWith('text/')) {
      const contentHash = await this.calculateContentHash(file);
      
      const similarTexts = await prisma.fileStorage.findMany({
        where: {
          id: { not: file.id },
          mimeType: { startsWith: 'text/' },
          metadata: {
            path: ['contentHash'],
            not: null
          }
        }
      });

      for (const similarFile of similarTexts) {
        const similarity = this.calculateContentSimilarity(contentHash, similarFile.metadata?.contentHash);
        if (similarity > 0.7) {
          duplicates.push({
            fileId: similarFile.id,
            similarity,
            reason: 'Content similarity'
          });
        }
      }
    }

    return duplicates;
  }

  /**
   * Detect duplicates by similarity analysis
   */
  private async detectBySimilarity(file: any, threshold: number): Promise<{ fileId: string; similarity: number; reason: string }[]> {
    const duplicates: { fileId: string; similarity: number; reason: string }[] = [];

    // Find files with similar names
    const similarNameFiles = await prisma.fileStorage.findMany({
      where: {
        id: { not: file.id },
        OR: [
          { name: { contains: file.name, mode: 'insensitive' } },
          { originalName: { contains: file.originalName, mode: 'insensitive' } }
        ]
      }
    });

    for (const similarFile of similarNameFiles) {
      const nameSimilarity = this.calculateStringSimilarity(file.name, similarFile.name);
      if (nameSimilarity > threshold) {
        duplicates.push({
          fileId: similarFile.id,
          similarity: nameSimilarity,
          reason: 'Name similarity'
        });
      }
    }

    // Find files with similar sizes
    const sizeThreshold = file.size * 0.1; // 10% size difference
    const similarSizeFiles = await prisma.fileStorage.findMany({
      where: {
        id: { not: file.id },
        size: {
          gte: file.size - sizeThreshold,
          lte: file.size + sizeThreshold
        }
      }
    });

    for (const similarFile of similarSizeFiles) {
      const sizeSimilarity = 1 - Math.abs(file.size - similarFile.size) / Math.max(file.size, similarFile.size);
      if (sizeSimilarity > threshold) {
        duplicates.push({
          fileId: similarFile.id,
          similarity: sizeSimilarity,
          reason: 'Size similarity'
        });
      }
    }

    return duplicates;
  }

  /**
   * Calculate perceptual hash for images
   */
  private async calculatePerceptualHash(file: any): Promise<string> {
    // Simplified perceptual hash calculation
    // In a real implementation, use libraries like 'blockhash' or 'phash'
    const filePath = path.join(process.cwd(), 'public', file.path);
    const fileBuffer = await fs.readFile(filePath);
    return crypto.createHash('md5').update(fileBuffer).digest('hex').substring(0, 16);
  }

  /**
   * Calculate content hash for text files
   */
  private async calculateContentHash(file: any): Promise<string> {
    const filePath = path.join(process.cwd(), 'public', file.path);
    const content = await fs.readFile(filePath, 'utf-8');
    
    // Normalize content (remove whitespace, convert to lowercase)
    const normalized = content.toLowerCase().replace(/\s+/g, ' ').trim();
    return crypto.createHash('md5').update(normalized).digest('hex');
  }

  /**
   * Calculate Hamming distance between two hashes
   */
  private calculateHammingDistance(hash1: string, hash2: string): number {
    if (hash1.length !== hash2.length) return 0;
    
    let distance = 0;
    for (let i = 0; i < hash1.length; i++) {
      if (hash1[i] !== hash2[i]) distance++;
    }
    
    return 1 - (distance / hash1.length);
  }

  /**
   * Calculate content similarity between two hashes
   */
  private calculateContentSimilarity(hash1: string, hash2: string): number {
    if (hash1 === hash2) return 1.0;
    
    // Simple similarity based on common characters
    let common = 0;
    const minLength = Math.min(hash1.length, hash2.length);
    
    for (let i = 0; i < minLength; i++) {
      if (hash1[i] === hash2[i]) common++;
    }
    
    return common / Math.max(hash1.length, hash2.length);
  }

  /**
   * Calculate string similarity using Levenshtein distance
   */
  private calculateStringSimilarity(str1: string, str2: string): number {
    const matrix = Array(str2.length + 1).fill(null).map(() => Array(str1.length + 1).fill(null));
    
    for (let i = 0; i <= str1.length; i++) matrix[0][i] = i;
    for (let j = 0; j <= str2.length; j++) matrix[j][0] = j;
    
    for (let j = 1; j <= str2.length; j++) {
      for (let i = 1; i <= str1.length; i++) {
        const indicator = str1[i - 1] === str2[j - 1] ? 0 : 1;
        matrix[j][i] = Math.min(
          matrix[j][i - 1] + 1,
          matrix[j - 1][i] + 1,
          matrix[j - 1][i - 1] + indicator
        );
      }
    }
    
    const distance = matrix[str2.length][str1.length];
    const maxLength = Math.max(str1.length, str2.length);
    return maxLength === 0 ? 1 : 1 - (distance / maxLength);
  }

  /**
   * Get all duplicates for a file
   */
  async getFileDuplicates(fileId: string): Promise<any[]> {
    return await prisma.fileDuplicate.findMany({
      where: {
        OR: [
          { originalFileId: fileId },
          { duplicateFileId: fileId }
        ]
      },
      include: {
        originalFile: {
          select: { id: true, name: true, originalName: true, size: true, mimeType: true }
        },
        duplicateFile: {
          select: { id: true, name: true, originalName: true, size: true, mimeType: true }
        }
      },
      orderBy: { similarity: 'desc' }
    });
  }

  /**
   * Remove duplicate record
   */
  async removeDuplicate(duplicateId: string): Promise<void> {
    await prisma.fileDuplicate.delete({
      where: { id: duplicateId }
    });
  }

  /**
   * Clean up old duplicate records
   */
  async cleanupOldDuplicates(daysOld: number = 30): Promise<number> {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysOld);

    const result = await prisma.fileDuplicate.deleteMany({
      where: {
        detectedAt: { lt: cutoffDate }
      }
    });

    return result.count;
  }

  /**
   * Get duplicate statistics
   */
  async getDuplicateStatistics(): Promise<any> {
    const [totalDuplicates, duplicateGroups, storageWasted] = await Promise.all([
      prisma.fileDuplicate.count(),
      prisma.fileDuplicate.groupBy({
        by: ['originalFileId'],
        _count: { duplicateFileId: true }
      }),
      prisma.fileDuplicate.aggregate({
        _sum: {
          duplicateFile: {
            size: true
          }
        }
      })
    ]);

    return {
      totalDuplicates,
      duplicateGroups: duplicateGroups.length,
      averageDuplicatesPerFile: totalDuplicates > 0 ? totalDuplicates / duplicateGroups.length : 0,
      storageWasted: storageWasted._sum.duplicateFile?.size || 0
    };
  }
}

export const fileDuplicateDetectionService = new FileDuplicateDetectionService();
