/**
 * Tenant Service
 *
 * Core service for managing tenants in the multitenancy system.
 * Handles tenant creation, updates, detection, and data isolation.
 */

import { PrismaClient } from '@prisma/client';
import {
  Tenant,
  CreateTenantData,
  UpdateTenantData,
  TenantDetectionResult,
  TenantStats,
  TenantSettings,
} from './types';

const prisma = new PrismaClient();

export class TenantService {
  /**
   * Create a new tenant
   */
  async createTenant(data: CreateTenantData): Promise<Tenant> {
    // Validate slug uniqueness
    const existingTenant = await prisma.tenant.findFirst({
      where: {
        OR: [
          { slug: data.slug },
          { subdomain: data.subdomain },
          { domain: data.domain },
        ],
      },
    });

    if (existingTenant) {
      throw new Error(
        'Tenant with this slug, subdomain, or domain already exists'
      );
    }

    const tenant = await prisma.tenant.create({
      data: {
        name: data.name,
        slug: data.slug,
        domain: data.domain,
        subdomain: data.subdomain,
        logo: data.logo,
        subscription: data.subscription || 'FREE',
        trialEndsAt: data.trialEndsAt,
      },
    });

    // Create default tenant settings
    const defaultSettings = [
      {
        tenantId: tenant.id,
        key: 'theme',
        value: 'light',
        type: 'STRING',
        category: 'UI',
      },
      {
        tenantId: tenant.id,
        key: 'maxUsers',
        value: '100',
        type: 'NUMBER',
        category: 'LIMITS',
      },
      {
        tenantId: tenant.id,
        key: 'maxStorage',
        value: '10',
        type: 'NUMBER',
        category: 'LIMITS',
      },
      {
        tenantId: tenant.id,
        key: 'features',
        value: JSON.stringify(['user-management', 'billing']),
        type: 'JSON',
        category: 'FEATURES',
      },
    ];

    await prisma.tenantSetting.createMany({
      data: defaultSettings,
    });

    return tenant;
  }

  /**
   * Get tenant by ID
   */
  async getTenantById(id: string): Promise<Tenant | null> {
    const tenant = await prisma.tenant.findUnique({
      where: { id },
    });

    return tenant;
  }

  /**
   * Get tenant by slug
   */
  async getTenantBySlug(slug: string): Promise<Tenant | null> {
    const tenant = await prisma.tenant.findUnique({
      where: { slug },
    });

    return tenant;
  }

  /**
   * Get tenant by subdomain
   */
  async getTenantBySubdomain(subdomain: string): Promise<Tenant | null> {
    const tenant = await prisma.tenant.findUnique({
      where: { subdomain },
    });

    return tenant;
  }

  /**
   * Get tenant by domain
   */
  async getTenantByDomain(domain: string): Promise<Tenant | null> {
    const tenant = await prisma.tenant.findUnique({
      where: { domain },
    });

    return tenant;
  }

  /**
   * Update tenant
   */
  async updateTenant(id: string, data: UpdateTenantData): Promise<Tenant> {
    // Check for conflicts if updating slug, subdomain, or domain
    if (data.slug || data.subdomain || data.domain) {
      const existingTenant = await prisma.tenant.findFirst({
        where: {
          AND: [
            { id: { not: id } },
            {
              OR: [
                data.slug ? { slug: data.slug } : {},
                data.subdomain ? { subdomain: data.subdomain } : {},
                data.domain ? { domain: data.domain } : {},
              ],
            },
          ],
        },
      });

      if (existingTenant) {
        throw new Error(
          'Tenant with this slug, subdomain, or domain already exists'
        );
      }
    }

    const updateData: unknown = { ...data };
    if (data.settings) {
      updateData.settings = JSON.stringify(data.settings);
    }

    const tenant = await prisma.tenant.update({
      where: { id },
      data: updateData,
    });

    return tenant;
  }

  /**
   * Delete tenant (soft delete by setting isActive to false)
   */
  async deleteTenant(id: string): Promise<void> {
    await prisma.tenant.update({
      where: { id },
      data: { isActive: false },
    });
  }

  /**
   * Get all tenants (for super admin)
   */
  async getAllTenants(skip = 0, take = 50): Promise<Tenant[]> {
    const tenants = await prisma.tenant.findMany({
      skip,
      take,
      orderBy: { createdAt: 'desc' },
    });

    return tenants;
  }

  /**
   * Get tenant statistics
   */
  async getTenantStats(tenantId: string): Promise<TenantStats> {
    const [userCount, activeUserCount, fileCount, totalStorage, lastActivity] =
      await Promise.all([
        prisma.user.count({
          where: { tenantId },
        }),
        prisma.user.count({
          where: {
            tenantId,
            isActive: true,
          },
        }),
        prisma.file.count({
          where: { tenantId },
        }),
        prisma.file.aggregate({
          where: { tenantId },
          _sum: { size: true },
        }),
        prisma.auditLog.findFirst({
          where: { tenantId },
          orderBy: { createdAt: 'desc' },
          select: { createdAt: true },
        }),
      ]);

    const tenant = await prisma.tenant.findUnique({
      where: { id: tenantId },
      select: { subscription: true, trialEndsAt: true },
    });

    const trialDaysRemaining = tenant?.trialEndsAt
      ? Math.max(
          0,
          Math.ceil(
            (tenant.trialEndsAt.getTime() - Date.now()) / (1000 * 60 * 60 * 24)
          )
        )
      : undefined;

    return {
      totalUsers: userCount,
      activeUsers: activeUserCount,
      totalFiles: fileCount,
      totalStorage: totalStorage._sum.size || 0,
      lastActivity: lastActivity?.createdAt || new Date(),
      subscriptionStatus: tenant?.subscription || 'FREE',
      trialDaysRemaining,
    };
  }

  /**
   * Get tenant settings
   */
  async getTenantSettings(tenantId: string): Promise<TenantSettings> {
    const tenant = await prisma.tenant.findUnique({
      where: { id: tenantId },
      select: { settings: true },
    });

    if (!tenant?.settings) {
      return {};
    }

    try {
      return JSON.parse(tenant.settings);
    } catch {
      return {};
    }
  }

  /**
   * Update tenant settings
   */
  async updateTenantSettings(
    tenantId: string,
    settings: TenantSettings
  ): Promise<void> {
    await prisma.tenant.update({
      where: { id: tenantId },
      data: { settings: JSON.stringify(settings) },
    });
  }

  /**
   * Detect tenant from request
   */
  async detectTenant(
    hostname: string,
    subdomain?: string,
    customDomain?: string
  ): Promise<TenantDetectionResult> {
    try {
      // Method 1: Check subdomain
      if (subdomain) {
        const tenant = await this.getTenantBySubdomain(subdomain);
        if (tenant && tenant.isActive) {
          return {
            tenant,
            detectionMethod: 'subdomain',
          };
        }
      }

      // Method 2: Check custom domain
      if (customDomain) {
        const tenant = await this.getTenantByDomain(customDomain);
        if (tenant && tenant.isActive) {
          return {
            tenant,
            detectionMethod: 'domain',
          };
        }
      }

      // Method 3: Extract subdomain from hostname
      const hostnameParts = hostname.split('.');
      if (hostnameParts.length > 2) {
        const potentialSubdomain = hostnameParts[0];
        if (potentialSubdomain !== 'www' && potentialSubdomain !== 'app') {
          const tenant = await this.getTenantBySubdomain(potentialSubdomain);
          if (tenant && tenant.isActive) {
            return {
              tenant,
              detectionMethod: 'subdomain',
            };
          }
        }
      }

      return {
        tenant: null,
        detectionMethod: 'none',
      };
    } catch (error) {
      return {
        tenant: null,
        detectionMethod: 'none',
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * Check if tenant has reached user limit
   */
  async checkUserLimit(
    tenantId: string
  ): Promise<{ canAddUser: boolean; currentCount: number; limit?: number }> {
    const settings = await this.getTenantSettings(tenantId);
    const currentCount = await prisma.user.count({
      where: { tenantId },
    });

    const limit = settings.limits?.maxUsers;

    return {
      canAddUser: limit ? currentCount < limit : true,
      currentCount,
      limit,
    };
  }

  /**
   * Check if tenant has reached storage limit
   */
  async checkStorageLimit(
    tenantId: string
  ): Promise<{ canAddStorage: boolean; currentUsage: number; limit?: number }> {
    const settings = await this.getTenantSettings(tenantId);
    const storageUsage = await prisma.file.aggregate({
      where: { tenantId },
      _sum: { size: true },
    });

    const currentUsage = storageUsage._sum.size || 0;
    const limit = settings.limits?.maxStorage
      ? settings.limits.maxStorage * 1024 * 1024 * 1024
      : undefined; // Convert GB to bytes

    return {
      canAddStorage: limit ? currentUsage < limit : true,
      currentUsage,
      limit,
    };
  }
}

// Export singleton instance
export const tenantService = new TenantService();
export default tenantService;
