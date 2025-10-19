/**
 * JWT Service
 *
 * Handles JWT token creation, validation, and management
 */

import jwt from 'jsonwebtoken';
import { PrismaClient } from '@prisma/client';
import { logger } from '@/lib/logger';

const prisma = new PrismaClient();

export interface JWTPayload {
  userId: string;
  email: string;
  role: string;
  tenantId?: string;
  organizationId?: string;
  iat?: number;
  exp?: number;
}

export interface AuthUser {
  id: string;
  email: string;
  name: string | null;
  role: string;
  tenantId: string | null;
  isActive: boolean;
  emailVerified: Date | null;
  image?: string | null;
  lastLoginAt?: Date | null;
}

class JWTService {
  private readonly secret: string;
  private readonly expiresIn: string;

  constructor() {
    this.secret = process.env.AUTH_SECRET || 'your-super-secret-jwt-key-here';
    this.expiresIn = process.env.AUTH_ACCESS_TOKEN_EXPIRY || '24h';

    if (!this.secret || this.secret === 'your-super-secret-jwt-key-here') {
      throw new Error(
        'AUTH_SECRET environment variable must be set for production'
      );
    }
  }

  /**
   * Generate access token
   */
  generateAccessToken(payload: Omit<JWTPayload, 'iat' | 'exp'>): string {
    return jwt.sign(payload, this.secret, {
      expiresIn: this.expiresIn,
      issuer: 'saas-starter',
      audience: 'saas-starter-users',
    } as jwt.SignOptions);
  }

  /**
   * Generate refresh token
   */
  generateRefreshToken(payload: Omit<JWTPayload, 'iat' | 'exp'>): string {
    return jwt.sign(payload, this.secret, {
      expiresIn: process.env.AUTH_REFRESH_TOKEN_EXPIRY || '7d',
      issuer: 'saas-starter',
      audience: 'saas-starter-refresh',
    } as jwt.SignOptions);
  }

  /**
   * Verify and decode token
   */
  verifyToken(token: string): JWTPayload {
    try {
      const decoded = jwt.verify(token, this.secret, {
        issuer: 'saas-starter',
        audience: ['saas-starter-users', 'saas-starter-refresh'],
      }) as JWTPayload;

      return decoded;
    } catch (error) {
      throw new Error('Invalid or expired token');
    }
  }

  /**
   * Extract token from Authorization header
   */
  extractTokenFromHeader(authHeader: string | null): string | null {
    if (!authHeader) return null;

    const parts = authHeader.split(' ');
    if (parts.length !== 2 || parts[0] !== 'Bearer') {
      return null;
    }

    return parts[1] || null;
  }

  /**
   * Get user from token
   */
  async getUserFromToken(token: string): Promise<AuthUser | null> {
    try {
      // Verifying token - debug logging removed
      const payload = this.verifyToken(token);
      // Token payload - debug logging removed

      const user = await prisma.user.findUnique({
        where: { id: payload.userId },
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          tenantId: true,
          isActive: true,
          emailVerified: true,
        },
      });

      if (!user || !user.isActive) {
        return null;
      }

      return user;
    } catch (error) {
      return null;
    }
  }

  /**
   * Check if user has required role
   */
  hasRole(userRole: string, requiredRole: string): boolean {
    // Use the centralized role hierarchy system
    // This uses constants that sync with database via migration scripts
    // For better performance, we use a sync version with fallback
    const { hasRoleLevelSync } = require('@/lib/rbac/role-hierarchy');

    try {
      return hasRoleLevelSync(userRole, requiredRole);
    } catch (error) {
      logger.error('Error in hasRole:', error as Error);
      // Fallback: if roles can't be checked, deny access
      return false;
    }
  }

  /**
   * Check if user has access to organization
   */
  async hasOrganizationAccess(
    userId: string,
    organizationId: string
  ): Promise<boolean> {
    try {
      // Check if user is owner or member of the organization
      const organization = await prisma.organization.findUnique({
        where: { id: organizationId },
        select: { settings: true },
      });

      if (!organization || !organization.settings) {
        return false;
      }

      const settings = JSON.parse(organization.settings);
      const members = settings.members || [];

      return members.some((member: any) => member.id === userId);
    } catch (error) {
      return false;
    }
  }

  /**
   * Check if user has access to tenant
   */
  async hasTenantAccess(userId: string, tenantId: string): Promise<boolean> {
    try {
      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { tenantId: true, role: true },
      });

      if (!user) return false;

      // Super admin can access all tenants (use lowercase slug)
      if (user.role === 'super_admin') return true;

      // User can only access their own tenant
      return user.tenantId === tenantId;
    } catch (error) {
      return false;
    }
  }
}

export const jwtService = new JWTService();
export default jwtService;
