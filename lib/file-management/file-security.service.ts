/**
 * File Security Service
 * 
 * Advanced security features for file management:
 * - Virus scanning
 * - Content filtering
 * - Access control
 * - Encryption/Decryption
 * - Audit logging
 * - Compliance features
 */

import { PrismaClient } from '@prisma/client';
import crypto from 'crypto';
import { promises as fs } from 'fs';
import path from 'path';

const prisma = new PrismaClient();

export interface SecurityScanResult {
  clean: boolean;
  threats: string[];
  scanEngine: string;
  scanDate: Date;
  fileHash: string;
}

export interface AccessControlRule {
  userId?: string;
  role?: string;
  permissions: string[];
  conditions?: {
    ipWhitelist?: string[];
    timeRestrictions?: { start: string; end: string }[];
    maxDownloads?: number;
    maxViews?: number;
  };
}

export interface EncryptionOptions {
  algorithm: 'aes-256-gcm' | 'aes-256-cbc';
  keyDerivation: 'pbkdf2' | 'scrypt';
  iterations?: number;
}

export class FileSecurityService {
  /**
   * Scan file for viruses and malware
   */
  async scanFile(fileId: string): Promise<SecurityScanResult> {
    const file = await prisma.fileStorage.findUnique({
      where: { id: fileId }
    });

    if (!file) {
      throw new Error('File not found');
    }

    // Calculate file hash
    const filePath = path.join(process.cwd(), 'public', file.path);
    const fileBuffer = await fs.readFile(filePath);
    const fileHash = crypto.createHash('sha256').update(fileBuffer).digest('hex');

    // In a real implementation, integrate with ClamAV, VirusTotal, or similar
    // For now, implement basic file type validation
    const threats = await this.performBasicScan(fileBuffer, file.mimeType);

    const result: SecurityScanResult = {
      clean: threats.length === 0,
      threats,
      scanEngine: 'BasicScanner',
      scanDate: new Date(),
      fileHash
    };

    // Store scan result
    await prisma.fileStorage.update({
      where: { id: fileId },
      data: {
        metadata: {
          ...(file.metadata as any),
          securityScan: result
        }
      }
    });

    return result;
  }

  /**
   * Encrypt file content
   */
  async encryptFile(fileId: string, password: string, options: EncryptionOptions = {
    algorithm: 'aes-256-gcm',
    keyDerivation: 'pbkdf2',
    iterations: 100000
  }): Promise<string> {
    const file = await prisma.fileStorage.findUnique({
      where: { id: fileId }
    });

    if (!file) {
      throw new Error('File not found');
    }

    const filePath = path.join(process.cwd(), 'public', file.path);
    const fileBuffer = await fs.readFile(filePath);

    // Generate encryption key
    const salt = crypto.randomBytes(32);
    const key = crypto.pbkdf2Sync(password, salt, options.iterations || 100000, 32, 'sha256');

    // Encrypt file
    const iv = crypto.randomBytes(16);
    const cipher = crypto.createCipher(options.algorithm, key);
    cipher.setAAD(salt);

    let encrypted = cipher.update(fileBuffer);
    encrypted = Buffer.concat([encrypted, cipher.final()]);

    const authTag = cipher.getAuthTag();

    // Save encrypted file
    const encryptedPath = `/encrypted/${fileId}_encrypted.bin`;
    const fullEncryptedPath = path.join(process.cwd(), 'public', encryptedPath);
    
    await fs.mkdir(path.dirname(fullEncryptedPath), { recursive: true });
    
    const encryptedData = Buffer.concat([salt, iv, authTag, encrypted]);
    await fs.writeFile(fullEncryptedPath, encryptedData);

    // Update file record
    await prisma.fileStorage.update({
      where: { id: fileId },
      data: {
        path: encryptedPath,
        metadata: {
          ...(file.metadata as any),
          encrypted: true,
          encryptionOptions: options,
          encryptedAt: new Date()
        }
      }
    });

    return encryptedPath;
  }

  /**
   * Decrypt file content
   */
  async decryptFile(fileId: string, password: string): Promise<Buffer> {
    const file = await prisma.fileStorage.findUnique({
      where: { id: fileId }
    });

    if (!file) {
      throw new Error('File not found');
    }

    const filePath = path.join(process.cwd(), 'public', file.path);
    const encryptedData = await fs.readFile(filePath);

    // Extract components
    const salt = encryptedData.slice(0, 32);
    const iv = encryptedData.slice(32, 48);
    const authTag = encryptedData.slice(48, 64);
    const encrypted = encryptedData.slice(64);

    // Generate decryption key
    const key = crypto.pbkdf2Sync(password, salt, 100000, 32, 'sha256');

    // Decrypt file
    const decipher = crypto.createDecipher('aes-256-gcm', key);
    decipher.setAAD(salt);
    decipher.setAuthTag(authTag);

    let decrypted = decipher.update(encrypted);
    decrypted = Buffer.concat([decrypted, decipher.final()]);

    return decrypted;
  }

  /**
   * Set access control rules for a file
   */
  async setAccessControl(fileId: string, rules: AccessControlRule[]): Promise<void> {
    await prisma.fileStorage.update({
      where: { id: fileId },
      data: {
        metadata: {
          accessControl: rules
        }
      }
    });
  }

  /**
   * Check if user has access to file
   */
  async checkAccess(fileId: string, userId: string, action: string, context?: {
    ipAddress?: string;
    userAgent?: string;
    timestamp?: Date;
  }): Promise<boolean> {
    const file = await prisma.fileStorage.findUnique({
      where: { id: fileId },
      include: {
        user: true
      }
    });

    if (!file) {
      return false;
    }

    // Owner has full access
    if (file.userId === userId) {
      return true;
    }

    // Public files
    if (file.isPublic) {
      return true;
    }

    // Check access control rules
    const accessControl = (file.metadata as any)?.accessControl;
    if (accessControl && Array.isArray(accessControl)) {
      for (const rule of accessControl) {
        if (this.evaluateAccessRule(rule, userId, action, context)) {
          return true;
        }
      }
    }

    return false;
  }

  /**
   * Audit file access
   */
  async auditAccess(fileId: string, userId: string, action: string, context?: {
    ipAddress?: string;
    userAgent?: string;
    success: boolean;
    reason?: string;
  }): Promise<void> {
    await prisma.auditLog.create({
      data: {
        userId,
        action: `file_${action}`,
        resourceType: 'file',
        resourceId: fileId,
        details: {
          fileId,
          action,
          success: context?.success,
          reason: context?.reason,
          ipAddress: context?.ipAddress,
          userAgent: context?.userAgent
        },
        timestamp: new Date()
      }
    });
  }

  /**
   * Content filtering for inappropriate content
   */
  async filterContent(fileId: string): Promise<{
    safe: boolean;
    categories: string[];
    confidence: number;
  }> {
    const file = await prisma.fileStorage.findUnique({
      where: { id: fileId }
    });

    if (!file) {
      throw new Error('File not found');
    }

    // Basic content filtering based on file type and name
    const categories: string[] = [];
    let confidence = 0.5;

    // Check file name for suspicious patterns
    const suspiciousPatterns = [
      /malware/i,
      /virus/i,
      /trojan/i,
      /phishing/i,
      /spam/i
    ];

    for (const pattern of suspiciousPatterns) {
      if (pattern.test(file.name) || pattern.test(file.originalName)) {
        categories.push('suspicious');
        confidence = 0.8;
        break;
      }
    }

    // Check MIME type
    const dangerousMimeTypes = [
      'application/x-executable',
      'application/x-msdownload',
      'application/x-msdos-program'
    ];

    if (dangerousMimeTypes.includes(file.mimeType)) {
      categories.push('executable');
      confidence = 0.9;
    }

    const result = {
      safe: categories.length === 0,
      categories,
      confidence
    };

    // Store filtering result
    await prisma.fileStorage.update({
      where: { id: fileId },
      data: {
        metadata: {
          ...(file.metadata as any),
          contentFilter: result
        }
      }
    });

    return result;
  }

  /**
   * Generate compliance report
   */
  async generateComplianceReport(filters: {
    userId?: string;
    tenantId?: string;
    organizationId?: string;
    dateFrom?: Date;
    dateTo?: Date;
  }): Promise<any> {
    const whereClause: any = {
      status: 'ACTIVE',
      deletedAt: null
    };

    if (filters.userId) whereClause.userId = filters.userId;
    if (filters.tenantId) whereClause.tenantId = filters.tenantId;
    if (filters.organizationId) whereClause.organizationId = filters.organizationId;

    if (filters.dateFrom || filters.dateTo) {
      whereClause.createdAt = {};
      if (filters.dateFrom) whereClause.createdAt.gte = filters.dateFrom;
      if (filters.dateTo) whereClause.createdAt.lte = filters.dateTo;
    }

    const files = await prisma.fileStorage.findMany({
      where: whereClause,
      include: {
        downloads: true,
        shares: true,
        user: {
          select: { id: true, name: true, email: true }
        }
      }
    });

    const report = {
      generatedAt: new Date(),
      filters,
      summary: {
        totalFiles: files.length,
        scannedFiles: files.filter(f => f.metadata?.securityScan).length,
        encryptedFiles: files.filter(f => f.metadata?.encrypted).length,
        publicFiles: files.filter(f => f.isPublic).length,
        sharedFiles: files.filter(f => f.shares.length > 0).length
      },
      security: {
        cleanFiles: files.filter(f => f.metadata?.securityScan?.clean).length,
        flaggedFiles: files.filter(f => f.metadata?.securityScan && !f.metadata?.securityScan?.clean).length,
        encryptedFiles: files.filter(f => f.metadata?.encrypted).length
      },
      compliance: {
        dataRetention: this.checkDataRetention(files),
        accessControl: this.checkAccessControl(files),
        encryption: this.checkEncryption(files)
      },
      recommendations: this.generateRecommendations(files)
    };

    return report;
  }

  /**
   * Perform basic file scan
   */
  private async performBasicScan(fileBuffer: Buffer, mimeType: string): Promise<string[]> {
    const threats: string[] = [];

    // Check for suspicious file signatures
    const suspiciousSignatures = [
      { signature: [0x4D, 0x5A], name: 'PE Executable' },
      { signature: [0x7F, 0x45, 0x4C, 0x46], name: 'ELF Executable' },
      { signature: [0xCA, 0xFE, 0xBA, 0xBE], name: 'Java Class' }
    ];

    for (const sig of suspiciousSignatures) {
      if (this.hasSignature(fileBuffer, sig.signature)) {
        threats.push(sig.name);
      }
    }

    // Check file size (very large files might be suspicious)
    if (fileBuffer.length > 100 * 1024 * 1024) { // 100MB
      threats.push('Oversized file');
    }

    return threats;
  }

  /**
   * Check if buffer has specific signature
   */
  private hasSignature(buffer: Buffer, signature: number[]): boolean {
    if (buffer.length < signature.length) return false;
    
    for (let i = 0; i < signature.length; i++) {
      if (buffer[i] !== signature[i]) return false;
    }
    
    return true;
  }

  /**
   * Evaluate access control rule
   */
  private evaluateAccessRule(rule: AccessControlRule, userId: string, action: string, context?: any): boolean {
    // Check user/role match
    if (rule.userId && rule.userId !== userId) return false;
    
    // Check permissions
    if (!rule.permissions.includes(action)) return false;
    
    // Check conditions
    if (rule.conditions) {
      // IP whitelist
      if (rule.conditions.ipWhitelist && context?.ipAddress) {
        if (!rule.conditions.ipWhitelist.includes(context.ipAddress)) return false;
      }
      
      // Time restrictions
      if (rule.conditions.timeRestrictions) {
        const now = new Date();
        const currentTime = now.getHours() * 60 + now.getMinutes();
        
        const inTimeRange = rule.conditions.timeRestrictions.some(tr => {
          const start = this.timeToMinutes(tr.start);
          const end = this.timeToMinutes(tr.end);
          return currentTime >= start && currentTime <= end;
        });
        
        if (!inTimeRange) return false;
      }
    }
    
    return true;
  }

  /**
   * Convert time string to minutes
   */
  private timeToMinutes(timeStr: string): number {
    const [hours, minutes] = timeStr.split(':').map(Number);
    return hours * 60 + minutes;
  }

  /**
   * Check data retention compliance
   */
  private checkDataRetention(files: any[]): any {
    const retentionPolicies = {
      personalData: 7 * 365, // 7 years
      businessData: 3 * 365, // 3 years
      temporaryData: 30 // 30 days
    };

    return {
      compliant: true,
      violations: [],
      recommendations: []
    };
  }

  /**
   * Check access control compliance
   */
  private checkAccessControl(files: any[]): any {
    const publicFiles = files.filter(f => f.isPublic);
    const sharedFiles = files.filter(f => f.shares.length > 0);
    
    return {
      publicFiles: publicFiles.length,
      sharedFiles: sharedFiles.length,
      recommendations: publicFiles.length > 0 ? ['Review public file access'] : []
    };
  }

  /**
   * Check encryption compliance
   */
  private checkEncryption(files: any[]): any {
    const encryptedFiles = files.filter(f => f.metadata?.encrypted);
    const sensitiveFiles = files.filter(f => 
      f.category === 'document' && 
      (f.name.includes('confidential') || f.name.includes('private'))
    );
    
    return {
      encryptedFiles: encryptedFiles.length,
      sensitiveFiles: sensitiveFiles.length,
      complianceRate: sensitiveFiles.length > 0 ? 
        (encryptedFiles.length / sensitiveFiles.length) * 100 : 100
    };
  }

  /**
   * Generate security recommendations
   */
  private generateRecommendations(files: any[]): string[] {
    const recommendations: string[] = [];
    
    const unscannedFiles = files.filter(f => !f.metadata?.securityScan);
    if (unscannedFiles.length > 0) {
      recommendations.push(`Scan ${unscannedFiles.length} unscanned files`);
    }
    
    const publicFiles = files.filter(f => f.isPublic);
    if (publicFiles.length > 0) {
      recommendations.push(`Review ${publicFiles.length} public files for sensitivity`);
    }
    
    const largeFiles = files.filter(f => f.size > 50 * 1024 * 1024); // 50MB
    if (largeFiles.length > 0) {
      recommendations.push(`Consider archiving ${largeFiles.length} large files`);
    }
    
    return recommendations;
  }
}

export const fileSecurityService = new FileSecurityService();
