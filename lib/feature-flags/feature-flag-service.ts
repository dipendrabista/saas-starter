/**
 * Feature Flag Service
 * 
 * Direct implementation to avoid package import issues
 */

import { prisma } from '@/lib/db';
import { logger } from '@/lib/logger';

export interface FeatureFlagCondition {
  type: string;
  operator: string;
  value: any;
  field?: string;
}

export interface CreateFeatureFlagData {
  name: string;
  description?: string;
  isEnabled?: boolean;
  scope?: 'global' | 'tenant' | 'user';
  rolloutPercentage?: number;
  conditions?: FeatureFlagCondition[];
}

export interface UpdateFeatureFlagData {
  description?: string;
  isEnabled?: boolean;
  rolloutPercentage?: number;
  conditions?: FeatureFlagCondition[];
}

export interface TenantFeatureFlagData {
  isEnabled?: boolean;
  rolloutPercentage?: number;
  conditions?: FeatureFlagCondition[];
}

export interface UserFeatureFlagData {
  isEnabled?: boolean;
  conditions?: FeatureFlagCondition[];
}

export interface FeatureFlagEvaluationContext {
  userId?: string;
  tenantId?: string;
  userRole?: string;
  tenantSubscription?: string;
  userCreatedAt?: Date;
  tenantCreatedAt?: Date;
  customContext?: Record<string, any>;
}

export interface FeatureFlagStats {
  totalFlags: number;
  enabledFlags: number;
  tenantFlags: number;
  userFlags: number;
  globalFlags: number;
}

class FeatureFlagServiceClass {
  private prisma: any;
  private logger: any;

  constructor(config: { prismaClient: any; logger: any }) {
    this.prisma = config.prismaClient;
    this.logger = config.logger;
  }

  async createFeatureFlag(data: CreateFeatureFlagData) {
    try {
      const featureFlag = await this.prisma.featureFlag.create({
        data: {
          name: data.name,
          description: data.description,
          isEnabled: data.isEnabled || false,
          scope: data.scope || 'global',
          rolloutPercentage: data.rolloutPercentage || 0,
          conditions: data.conditions ? JSON.stringify(data.conditions) : null,
        },
      });

      this.logger.info('Feature flag created', {
        context: 'FeatureFlagService.createFeatureFlag',
        details: { featureFlagId: featureFlag.id, name: featureFlag.name },
      });

      return featureFlag;
    } catch (error) {
      this.logger.error('Failed to create feature flag', error, {
        context: 'FeatureFlagService.createFeatureFlag',
        details: { data },
      });
      throw error;
    }
  }

  async updateFeatureFlag(flagId: string, data: UpdateFeatureFlagData) {
    try {
      const featureFlag = await this.prisma.featureFlag.update({
        where: { id: flagId },
        data: {
          description: data.description,
          isEnabled: data.isEnabled,
          rolloutPercentage: data.rolloutPercentage,
          conditions: data.conditions ? JSON.stringify(data.conditions) : undefined,
          updatedAt: new Date(),
        },
      });

      this.logger.info('Feature flag updated', {
        context: 'FeatureFlagService.updateFeatureFlag',
        details: { featureFlagId: flagId, updates: data },
      });

      return featureFlag;
    } catch (error) {
      this.logger.error('Failed to update feature flag', error, {
        context: 'FeatureFlagService.updateFeatureFlag',
        details: { flagId, data },
      });
      throw error;
    }
  }

  async deleteFeatureFlag(flagId: string) {
    try {
      await this.prisma.featureFlag.delete({
        where: { id: flagId },
      });

      this.logger.info('Feature flag deleted', {
        context: 'FeatureFlagService.deleteFeatureFlag',
        details: { featureFlagId: flagId },
      });
    } catch (error) {
      this.logger.error('Failed to delete feature flag', error, {
        context: 'FeatureFlagService.deleteFeatureFlag',
        details: { flagId },
      });
      throw error;
    }
  }

  async getAllFeatureFlags() {
    try {
      return await this.prisma.featureFlag.findMany({
        orderBy: { createdAt: 'desc' },
        include: {
          tenantFlags: {
            include: {
              tenant: {
                select: {
                  id: true,
                  name: true,
                  subdomain: true,
                },
              },
            },
          },
          userFlags: {
            include: {
              user: {
                select: {
                  id: true,
                  name: true,
                  email: true,
                },
              },
            },
          },
        },
      });
    } catch (error) {
      this.logger.error('Failed to get all feature flags', error, {
        context: 'FeatureFlagService.getAllFeatureFlags',
      });
      throw error;
    }
  }

  async getFeatureFlagByName(name: string) {
    try {
      return await this.prisma.featureFlag.findUnique({
        where: { name },
        include: {
          tenantFlags: true,
          userFlags: true,
        },
      });
    } catch (error) {
      this.logger.error('Failed to get feature flag by name', error, {
        context: 'FeatureFlagService.getFeatureFlagByName',
        details: { name },
      });
      throw error;
    }
  }

  async getFeatureFlagStats() {
    try {
      const [
        totalFlags,
        enabledFlags,
        tenantFlags,
        userFlags,
        globalFlags,
      ] = await Promise.all([
        this.prisma.featureFlag.count(),
        this.prisma.featureFlag.count({ where: { isEnabled: true } }),
        this.prisma.tenantFeatureFlag.count(),
        this.prisma.userFeatureFlag.count(),
        this.prisma.featureFlag.count({ where: { scope: 'global' } }),
      ]);

      return {
        totalFlags,
        enabledFlags,
        tenantFlags,
        userFlags,
        globalFlags,
      };
    } catch (error) {
      this.logger.error('Failed to get feature flag stats', error, {
        context: 'FeatureFlagService.getFeatureFlagStats',
      });
      throw error;
    }
  }
}

// Create and export the service instance
export const FeatureFlagService = new FeatureFlagServiceClass({
  prismaClient: prisma,
  logger: logger,
});