/**
 * Feature Flag Service
 * 
 * Core service for managing feature flags in a multi-tenant SaaS application.
 * Supports global, tenant-level, and user-level feature flags with advanced conditions.
 */

import {
  FeatureFlagCondition,
  CreateFeatureFlagData,
  UpdateFeatureFlagData,
  TenantFeatureFlagData,
  UserFeatureFlagData,
  FeatureFlagEvaluationContext,
  FeatureFlagServiceConfig,
  FeatureFlagStats,
} from '../types';

export class FeatureFlagService {
  private prisma: any;
  private logger: any;

  constructor(config: FeatureFlagServiceConfig) {
    this.prisma = config.prismaClient;
    this.logger = config.logger || {
      info: console.log,
      error: console.error,
      warn: console.warn,
      debug: console.debug,
    };
  }

  /**
   * Create a new feature flag
   */
  async createFeatureFlag(data: CreateFeatureFlagData): Promise<any> {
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
        details: { featureFlagId: featureFlag.id, name: featureFlag.name }
      });

      return featureFlag;
    } catch (error) {
      this.logger.error('Failed to create feature flag', error as Error, {
        context: 'FeatureFlagService.createFeatureFlag',
        details: { data }
      });
      throw error;
    }
  }

  /**
   * Update a feature flag
   */
  async updateFeatureFlag(flagId: string, data: UpdateFeatureFlagData): Promise<any> {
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
        details: { featureFlagId: flagId, updates: data }
      });

      return featureFlag;
    } catch (error) {
      this.logger.error('Failed to update feature flag', error as Error, {
        context: 'FeatureFlagService.updateFeatureFlag',
        details: { flagId, data }
      });
      throw error;
    }
  }

  /**
   * Delete a feature flag
   */
  async deleteFeatureFlag(flagId: string): Promise<void> {
    try {
      await this.prisma.featureFlag.delete({
        where: { id: flagId },
      });

      this.logger.info('Feature flag deleted', {
        context: 'FeatureFlagService.deleteFeatureFlag',
        details: { featureFlagId: flagId }
      });
    } catch (error) {
      this.logger.error('Failed to delete feature flag', error as Error, {
        context: 'FeatureFlagService.deleteFeatureFlag',
        details: { flagId }
      });
      throw error;
    }
  }

  /**
   * Get all feature flags
   */
  async getAllFeatureFlags(): Promise<any[]> {
    try {
      const featureFlags = await this.prisma.featureFlag.findMany({
        orderBy: { createdAt: 'desc' },
        include: {
          tenantFlags: {
            include: {
              tenant: {
                select: { id: true, name: true, subdomain: true }
              }
            }
          },
          userFlags: {
            include: {
              user: {
                select: { id: true, name: true, email: true }
              }
            }
          }
        }
      });

      return featureFlags;
    } catch (error) {
      this.logger.error('Failed to get all feature flags', error as Error, {
        context: 'FeatureFlagService.getAllFeatureFlags'
      });
      throw error;
    }
  }

  /**
   * Get feature flag by name
   */
  async getFeatureFlagByName(name: string): Promise<any | null> {
    try {
      const featureFlag = await this.prisma.featureFlag.findUnique({
        where: { name },
        include: {
          tenantFlags: true,
          userFlags: true
        }
      });

      return featureFlag;
    } catch (error) {
      this.logger.error('Failed to get feature flag by name', error as Error, {
        context: 'FeatureFlagService.getFeatureFlagByName',
        details: { name }
      });
      throw error;
    }
  }

  /**
   * Set tenant-specific feature flag
   */
  async setTenantFeatureFlag(
    flagId: string,
    tenantId: string,
    data: TenantFeatureFlagData
  ): Promise<any> {
    try {
      const tenantFlag = await this.prisma.tenantFeatureFlag.upsert({
        where: {
          featureFlagId_tenantId: {
            featureFlagId: flagId,
            tenantId: tenantId,
          },
        },
        update: {
          isEnabled: data.isEnabled,
          rolloutPercentage: data.rolloutPercentage,
          conditions: data.conditions ? JSON.stringify(data.conditions) : null,
          updatedAt: new Date(),
        },
        create: {
          featureFlagId: flagId,
          tenantId: tenantId,
          isEnabled: data.isEnabled || false,
          rolloutPercentage: data.rolloutPercentage || 0,
          conditions: data.conditions ? JSON.stringify(data.conditions) : null,
        },
      });

      this.logger.info('Tenant feature flag set', {
        context: 'FeatureFlagService.setTenantFeatureFlag',
        details: { flagId, tenantId, data }
      });

      return tenantFlag;
    } catch (error) {
      this.logger.error('Failed to set tenant feature flag', error as Error, {
        context: 'FeatureFlagService.setTenantFeatureFlag',
        details: { flagId, tenantId, data }
      });
      throw error;
    }
  }

  /**
   * Set user-specific feature flag
   */
  async setUserFeatureFlag(
    flagId: string,
    userId: string,
    data: UserFeatureFlagData
  ): Promise<any> {
    try {
      const userFlag = await this.prisma.userFeatureFlag.upsert({
        where: {
          featureFlagId_userId: {
            featureFlagId: flagId,
            userId: userId,
          },
        },
        update: {
          isEnabled: data.isEnabled,
          conditions: data.conditions ? JSON.stringify(data.conditions) : null,
          updatedAt: new Date(),
        },
        create: {
          featureFlagId: flagId,
          userId: userId,
          isEnabled: data.isEnabled || false,
          conditions: data.conditions ? JSON.stringify(data.conditions) : null,
        },
      });

      this.logger.info('User feature flag set', {
        context: 'FeatureFlagService.setUserFeatureFlag',
        details: { flagId, userId, data }
      });

      return userFlag;
    } catch (error) {
      this.logger.error('Failed to set user feature flag', error as Error, {
        context: 'FeatureFlagService.setUserFeatureFlag',
        details: { flagId, userId, data }
      });
      throw error;
    }
  }

  /**
   * Evaluate if a feature flag is enabled for a given context
   */
  async isFeatureEnabled(
    flagName: string,
    context: FeatureFlagEvaluationContext
  ): Promise<boolean> {
    try {
      const featureFlag = await this.getFeatureFlagByName(flagName);
      
      if (!featureFlag) {
        this.logger.warn('Feature flag not found', {
          context: 'FeatureFlagService.isFeatureEnabled',
          details: { flagName }
        });
        return false;
      }

      // Check global flag first
      if (!featureFlag.isEnabled) {
        return false;
      }

      // Check rollout percentage
      if (featureFlag.rolloutPercentage < 100) {
        const hash = this.hashString(`${context.userId || context.tenantId || 'default'}-${flagName}`);
        const percentage = hash % 100;
        if (percentage >= featureFlag.rolloutPercentage) {
          return false;
        }
      }

      // Check global conditions
      if (featureFlag.conditions) {
        const conditions = JSON.parse(featureFlag.conditions) as FeatureFlagCondition[];
        if (!this.evaluateConditions(conditions, context)) {
          return false;
        }
      }

      // Check tenant-specific flag
      if (context.tenantId) {
        const tenantFlag = featureFlag.tenantFlags.find((tf: any) => tf.tenantId === context.tenantId);
        if (tenantFlag) {
          if (!tenantFlag.isEnabled) {
            return false;
          }

          // Check tenant rollout percentage
          if (tenantFlag.rolloutPercentage < 100) {
            const hash = this.hashString(`${context.tenantId}-${flagName}`);
            const percentage = hash % 100;
            if (percentage >= tenantFlag.rolloutPercentage) {
              return false;
            }
          }

          // Check tenant conditions
          if (tenantFlag.conditions) {
            const conditions = JSON.parse(tenantFlag.conditions) as FeatureFlagCondition[];
            if (!this.evaluateConditions(conditions, context)) {
              return false;
            }
          }
        }
      }

      // Check user-specific flag
      if (context.userId) {
        const userFlag = featureFlag.userFlags.find((uf: any) => uf.userId === context.userId);
        if (userFlag) {
          if (!userFlag.isEnabled) {
            return false;
          }

          // Check user conditions
          if (userFlag.conditions) {
            const conditions = JSON.parse(userFlag.conditions) as FeatureFlagCondition[];
            if (!this.evaluateConditions(conditions, context)) {
              return false;
            }
          }
        }
      }

      return true;
    } catch (error) {
      this.logger.error('Failed to evaluate feature flag', error as Error, {
        context: 'FeatureFlagService.isFeatureEnabled',
        details: { flagName, context }
      });
      return false;
    }
  }

  /**
   * Get all enabled features for a context
   */
  async getEnabledFeatures(context: FeatureFlagEvaluationContext): Promise<string[]> {
    try {
      const featureFlags = await this.prisma.featureFlag.findMany({
        where: { isEnabled: true },
        include: {
          tenantFlags: true,
          userFlags: true
        }
      });

      const enabledFeatures: string[] = [];

      for (const flag of featureFlags) {
        const isEnabled = await this.isFeatureEnabled(flag.name, context);
        if (isEnabled) {
          enabledFeatures.push(flag.name);
        }
      }

      return enabledFeatures;
    } catch (error) {
      this.logger.error('Failed to get enabled features', error as Error, {
        context: 'FeatureFlagService.getEnabledFeatures',
        details: { context }
      });
      return [];
    }
  }

  /**
   * Evaluate conditions against context
   */
  private evaluateConditions(
    conditions: FeatureFlagCondition[],
    context: FeatureFlagEvaluationContext
  ): boolean {
    for (const condition of conditions) {
      if (!this.evaluateCondition(condition, context)) {
        return false;
      }
    }
    return true;
  }

  /**
   * Evaluate a single condition
   */
  private evaluateCondition(
    condition: FeatureFlagCondition,
    context: FeatureFlagEvaluationContext
  ): boolean {
    let actualValue: any;

    switch (condition.type) {
      case 'user_role':
        actualValue = context.userRole;
        break;
      case 'tenant_subscription':
        actualValue = context.tenantSubscription;
        break;
      case 'user_created_after':
        actualValue = context.userCreatedAt;
        break;
      case 'tenant_created_after':
        actualValue = context.tenantCreatedAt;
        break;
      case 'custom':
        actualValue = context.customContext?.[condition.field || ''];
        break;
      default:
        return true;
    }

    return this.compareValues(actualValue, condition.operator, condition.value);
  }

  /**
   * Compare values based on operator
   */
  private compareValues(actual: any, operator: string, expected: any): boolean {
    switch (operator) {
      case 'equals':
        return actual === expected;
      case 'not_equals':
        return actual !== expected;
      case 'greater_than':
        return actual > expected;
      case 'less_than':
        return actual < expected;
      case 'contains':
        return String(actual).includes(String(expected));
      case 'in':
        return Array.isArray(expected) && expected.includes(actual);
      case 'not_in':
        return Array.isArray(expected) && !expected.includes(actual);
      default:
        return true;
    }
  }

  /**
   * Simple hash function for consistent rollout
   */
  private hashString(str: string): number {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    return Math.abs(hash);
  }

  /**
   * Get feature flag statistics
   */
  async getFeatureFlagStats(): Promise<FeatureFlagStats> {
    try {
      const [totalFlags, enabledFlags, tenantFlags, userFlags, globalFlags] = await Promise.all([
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
      this.logger.error('Failed to get feature flag stats', error as Error, {
        context: 'FeatureFlagService.getFeatureFlagStats'
      });
      throw error;
    }
  }
}
