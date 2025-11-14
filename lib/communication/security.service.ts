/**
 * Message Encryption & Security System
 * 
 * End-to-end encryption and security features for communication
 */

import { PrismaClient } from '@prisma/client';
import crypto from 'crypto';

const prisma = new PrismaClient();

export interface EncryptionKey {
  id: string;
  userId: string;
  publicKey: string;
  privateKey: string;
  algorithm: string;
  createdAt: Date;
  isActive: boolean;
}

export interface EncryptedMessage {
  id: string;
  encryptedContent: string;
  encryptionKey: string;
  algorithm: string;
  iv: string;
  signature: string;
  senderId: string;
  recipientId?: string;
  roomId?: string;
  createdAt: Date;
}

export interface SecurityPolicy {
  id: string;
  tenantId?: string;
  organizationId?: string;
  name: string;
  description: string;
  rules: SecurityRule[];
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface SecurityRule {
  type: 'content_filter' | 'attachment_scan' | 'rate_limit' | 'encryption_required';
  condition: string;
  action: 'allow' | 'block' | 'warn' | 'encrypt';
  parameters: Record<string, any>;
}

export class SecurityService {
  private readonly ALGORITHM = 'aes-256-gcm';
  private readonly KEY_LENGTH = 32;
  private readonly IV_LENGTH = 16;
  private readonly TAG_LENGTH = 16;

  // Encryption/Decryption
  async generateUserKeys(userId: string): Promise<EncryptionKey> {
    const { publicKey, privateKey } = crypto.generateKeyPairSync('rsa', {
      modulusLength: 2048,
      publicKeyEncoding: { type: 'spki', format: 'pem' },
      privateKeyEncoding: { type: 'pkcs8', format: 'pem' }
    });

    const keyId = crypto.randomUUID();
    
    const encryptionKey: EncryptionKey = {
      id: keyId,
      userId,
      publicKey,
      privateKey,
      algorithm: 'RSA',
      createdAt: new Date(),
      isActive: true
    };

    // Store in database
    await prisma.encryptionKey.create({
      data: {
        id: keyId,
        userId,
        publicKey,
        privateKey,
        algorithm: 'RSA',
        isActive: true
      }
    });

    return encryptionKey;
  }

  async encryptMessage(content: string, recipientId: string, senderId: string): Promise<EncryptedMessage> {
    // Generate random encryption key for this message
    const messageKey = crypto.randomBytes(this.KEY_LENGTH);
    const iv = crypto.randomBytes(this.IV_LENGTH);
    
    // Encrypt the content
    const cipher = crypto.createCipher(this.ALGORITHM, messageKey);
    cipher.setAAD(Buffer.from(senderId + recipientId));
    
    let encryptedContent = cipher.update(content, 'utf8', 'hex');
    encryptedContent += cipher.final('hex');
    
    const tag = cipher.getAuthTag();
    
    // Encrypt the message key with recipient's public key
    const recipientKey = await this.getUserPublicKey(recipientId);
    const encryptedKey = crypto.publicEncrypt(recipientKey, messageKey);
    
    // Create digital signature
    const signature = await this.signMessage(encryptedContent, senderId);
    
    const encryptedMessage: EncryptedMessage = {
      id: crypto.randomUUID(),
      encryptedContent,
      encryptionKey: encryptedKey.toString('hex'),
      algorithm: this.ALGORITHM,
      iv: iv.toString('hex'),
      signature,
      senderId,
      recipientId,
      createdAt: new Date()
    };

    return encryptedMessage;
  }

  async decryptMessage(encryptedMessage: EncryptedMessage, recipientId: string): Promise<string> {
    try {
      // Get recipient's private key
      const recipientKey = await this.getUserPrivateKey(recipientId);
      
      // Decrypt the message key
      const messageKey = crypto.privateDecrypt(recipientKey, Buffer.from(encryptedMessage.encryptionKey, 'hex'));
      
      // Decrypt the content
      const decipher = crypto.createDecipher(this.ALGORITHM, messageKey);
      decipher.setAAD(Buffer.from(encryptedMessage.senderId + recipientId));
      decipher.setAuthTag(Buffer.from(encryptedMessage.signature, 'hex'));
      
      let decryptedContent = decipher.update(encryptedMessage.encryptedContent, 'hex', 'utf8');
      decryptedContent += decipher.final('utf8');
      
      // Verify signature
      const isValidSignature = await this.verifySignature(
        encryptedMessage.encryptedContent,
        encryptedMessage.signature,
        encryptedMessage.senderId
      );
      
      if (!isValidSignature) {
        throw new Error('Invalid message signature');
      }
      
      return decryptedContent;
    } catch (error) {
      throw new Error('Failed to decrypt message');
    }
  }

  private async getUserPublicKey(userId: string): Promise<string> {
    const key = await prisma.encryptionKey.findFirst({
      where: { userId, isActive: true },
      select: { publicKey: true }
    });
    
    if (!key) {
      throw new Error('User encryption key not found');
    }
    
    return key.publicKey;
  }

  private async getUserPrivateKey(userId: string): Promise<string> {
    const key = await prisma.encryptionKey.findFirst({
      where: { userId, isActive: true },
      select: { privateKey: true }
    });
    
    if (!key) {
      throw new Error('User encryption key not found');
    }
    
    return key.privateKey;
  }

  private async signMessage(content: string, userId: string): Promise<string> {
    const privateKey = await this.getUserPrivateKey(userId);
    const signature = crypto.sign('sha256', Buffer.from(content), privateKey);
    return signature.toString('hex');
  }

  private async verifySignature(content: string, signature: string, userId: string): Promise<boolean> {
    try {
      const publicKey = await this.getUserPublicKey(userId);
      const verifier = crypto.createVerify('sha256');
      verifier.update(content);
      return verifier.verify(publicKey, Buffer.from(signature, 'hex'));
    } catch (error) {
      return false;
    }
  }

  // Content Security
  async scanContent(content: string, userId: string): Promise<{
    isSafe: boolean;
    threats: string[];
    action: 'allow' | 'block' | 'warn';
  }> {
    const threats: string[] = [];
    let action: 'allow' | 'block' | 'warn' = 'allow';

    // Check for malicious patterns
    const maliciousPatterns = [
      { pattern: /<script[^>]*>.*?<\/script>/gi, threat: 'XSS Script Injection' },
      { pattern: /javascript:/gi, threat: 'JavaScript Injection' },
      { pattern: /on\w+\s*=/gi, threat: 'Event Handler Injection' },
      { pattern: /<iframe[^>]*>/gi, threat: 'Iframe Injection' },
      { pattern: /<object[^>]*>/gi, threat: 'Object Injection' },
      { pattern: /<embed[^>]*>/gi, threat: 'Embed Injection' },
      { pattern: /<link[^>]*>/gi, threat: 'Link Injection' },
      { pattern: /<meta[^>]*>/gi, threat: 'Meta Injection' }
    ];

    for (const { pattern, threat } of maliciousPatterns) {
      if (pattern.test(content)) {
        threats.push(threat);
        action = 'block';
      }
    }

    // Check for spam patterns
    const spamPatterns = [
      { pattern: /(.)\1{10,}/g, threat: 'Character Repetition Spam' },
      { pattern: /\b(?:free|win|prize|click|here|now)\b.*\b(?:free|win|prize|click|here|now)\b/gi, threat: 'Spam Keywords' },
      { pattern: /https?:\/\/[^\s]{50,}/g, threat: 'Suspicious Long URLs' }
    ];

    for (const { pattern, threat } of spamPatterns) {
      if (pattern.test(content)) {
        threats.push(threat);
        if (action === 'allow') action = 'warn';
      }
    }

    // Check user's reputation
    const userReputation = await this.getUserReputation(userId);
    if (userReputation < 0.5 && threats.length > 0) {
      action = 'block';
    }

    return {
      isSafe: threats.length === 0,
      threats,
      action
    };
  }

  async scanAttachment(fileData: Buffer, fileName: string, mimeType: string): Promise<{
    isSafe: boolean;
    threats: string[];
    action: 'allow' | 'block' | 'warn';
  }> {
    const threats: string[] = [];
    let action: 'allow' | 'block' | 'warn' = 'allow';

    // Check file type
    const dangerousTypes = [
      'application/x-executable',
      'application/x-msdownload',
      'application/x-msdos-program',
      'application/x-winexe',
      'application/x-javascript',
      'text/javascript'
    ];

    if (dangerousTypes.includes(mimeType)) {
      threats.push('Dangerous File Type');
      action = 'block';
    }

    // Check file extension
    const dangerousExtensions = ['.exe', '.bat', '.cmd', '.scr', '.pif', '.js', '.jar', '.vbs'];
    const fileExtension = fileName.toLowerCase().substring(fileName.lastIndexOf('.'));
    
    if (dangerousExtensions.includes(fileExtension)) {
      threats.push('Dangerous File Extension');
      action = 'block';
    }

    // Check file size
    const maxSize = 50 * 1024 * 1024; // 50MB
    if (fileData.length > maxSize) {
      threats.push('File Too Large');
      action = 'block';
    }

    // Check for malware signatures (simplified)
    const malwareSignatures = [
      Buffer.from('MZ'), // PE executable
      Buffer.from('PK\x03\x04'), // ZIP file
      Buffer.from('Rar!') // RAR file
    ];

    for (const signature of malwareSignatures) {
      if (fileData.includes(signature)) {
        threats.push('Suspicious File Signature');
        if (action === 'allow') action = 'warn';
        break;
      }
    }

    return {
      isSafe: threats.length === 0,
      threats,
      action
    };
  }

  // Rate Limiting
  async checkRateLimit(userId: string, action: string): Promise<{
    allowed: boolean;
    remaining: number;
    resetTime: Date;
  }> {
    const limits = {
      'send_message': { max: 100, window: 60 * 1000 }, // 100 messages per minute
      'create_room': { max: 10, window: 60 * 60 * 1000 }, // 10 rooms per hour
      'upload_file': { max: 20, window: 60 * 1000 }, // 20 files per minute
      'search': { max: 200, window: 60 * 1000 } // 200 searches per minute
    };

    const limit = limits[action as keyof typeof limits];
    if (!limit) {
      return { allowed: true, remaining: Infinity, resetTime: new Date() };
    }

    const now = new Date();
    const windowStart = new Date(now.getTime() - limit.window);

    // Count recent actions
    const count = await prisma.rateLimitLog.count({
      where: {
        userId,
        action,
        createdAt: { gte: windowStart }
      }
    });

    const remaining = Math.max(0, limit.max - count);
    const resetTime = new Date(windowStart.getTime() + limit.window);

    if (count >= limit.max) {
      // Log the rate limit violation
      await prisma.rateLimitLog.create({
        data: {
          userId,
          action,
          createdAt: now,
          blocked: true
        }
      });

      return { allowed: false, remaining, resetTime };
    }

    // Log the action
    await prisma.rateLimitLog.create({
      data: {
        userId,
        action,
        createdAt: now,
        blocked: false
      }
    });

    return { allowed: true, remaining, resetTime };
  }

  // Security Policies
  async createSecurityPolicy(policy: Omit<SecurityPolicy, 'id' | 'createdAt' | 'updatedAt'>): Promise<SecurityPolicy> {
    const newPolicy = await prisma.securityPolicy.create({
      data: {
        ...policy,
        rules: JSON.stringify(policy.rules)
      }
    });

    return {
      ...newPolicy,
      rules: JSON.parse(newPolicy.rules as string)
    };
  }

  async applySecurityPolicy(userId: string, content: string, action: string): Promise<{
    allowed: boolean;
    reason?: string;
    policyApplied?: string;
  }> {
    // Get applicable policies
    const policies = await prisma.securityPolicy.findMany({
      where: {
        isActive: true,
        OR: [
          { tenantId: null }, // Global policies
          { tenantId: { not: null } } // Tenant-specific policies
        ]
      }
    });

    for (const policy of policies) {
      const rules = JSON.parse(policy.rules as string) as SecurityRule[];
      
      for (const rule of rules) {
        if (this.evaluateRule(rule, content, action, userId)) {
          return {
            allowed: rule.action === 'allow',
            reason: `Policy violation: ${rule.condition}`,
            policyApplied: policy.name
          };
        }
      }
    }

    return { allowed: true };
  }

  private evaluateRule(rule: SecurityRule, content: string, action: string, userId: string): boolean {
    switch (rule.type) {
      case 'content_filter':
        const regex = new RegExp(rule.condition, 'gi');
        return regex.test(content);
      
      case 'rate_limit':
        // This would be handled by the rate limiting system
        return false;
      
      case 'encryption_required':
        // Check if message is encrypted
        return action === 'send_message' && !this.isEncrypted(content);
      
      default:
        return false;
    }
  }

  private isEncrypted(content: string): boolean {
    // Simple check for encrypted content format
    return content.startsWith('encrypted:') || content.includes('-----BEGIN ENCRYPTED MESSAGE-----');
  }

  // User Reputation System
  async getUserReputation(userId: string): Promise<number> {
    const violations = await prisma.securityViolation.count({
      where: { userId, createdAt: { gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) } }
    });

    const messages = await prisma.chatMessage.count({
      where: { userId, createdAt: { gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) } }
    });

    // Calculate reputation score (0-1)
    const violationRate = violations / Math.max(messages, 1);
    const reputation = Math.max(0, 1 - violationRate * 2);
    
    return Math.min(1, reputation);
  }

  async recordSecurityViolation(userId: string, violation: string, severity: 'low' | 'medium' | 'high'): Promise<void> {
    await prisma.securityViolation.create({
      data: {
        userId,
        violation,
        severity,
        createdAt: new Date()
      }
    });
  }

  // Audit and Monitoring
  async getSecurityAuditLog(userId?: string, days: number = 30): Promise<Array<{
    id: string;
    userId: string;
    action: string;
    result: 'allowed' | 'blocked' | 'warned';
    reason?: string;
    timestamp: Date;
  }>> {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const logs = await prisma.securityAuditLog.findMany({
      where: {
        ...(userId && { userId }),
        createdAt: { gte: startDate }
      },
      orderBy: { createdAt: 'desc' },
      take: 1000
    });

    return logs.map(log => ({
      id: log.id,
      userId: log.userId,
      action: log.action,
      result: log.result as 'allowed' | 'blocked' | 'warned',
      reason: log.reason || undefined,
      timestamp: log.createdAt
    }));
  }

  async logSecurityEvent(userId: string, action: string, result: string, reason?: string): Promise<void> {
    await prisma.securityAuditLog.create({
      data: {
        userId,
        action,
        result,
        reason,
        createdAt: new Date()
      }
    });
  }
}

export default SecurityService;
