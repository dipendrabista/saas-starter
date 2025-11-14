/**
 * Feature Flag Service
 *
 * Core service for managing feature flags in a multi-tenant SaaS application.
 * Supports global, tenant-level, and user-level feature flags with advanced conditions.
 */
import { CreateFeatureFlagData, UpdateFeatureFlagData, TenantFeatureFlagData, UserFeatureFlagData, FeatureFlagEvaluationContext, FeatureFlagServiceConfig, FeatureFlagStats } from '../types';
export declare class FeatureFlagService {
    private prisma;
    private logger;
    constructor(config: FeatureFlagServiceConfig);
    /**
     * Create a new feature flag
     */
    createFeatureFlag(data: CreateFeatureFlagData): Promise<any>;
    /**
     * Update a feature flag
     */
    updateFeatureFlag(flagId: string, data: UpdateFeatureFlagData): Promise<any>;
    /**
     * Delete a feature flag
     */
    deleteFeatureFlag(flagId: string): Promise<void>;
    /**
     * Get all feature flags
     */
    getAllFeatureFlags(): Promise<any[]>;
    /**
     * Get feature flag by name
     */
    getFeatureFlagByName(name: string): Promise<any | null>;
    /**
     * Set tenant-specific feature flag
     */
    setTenantFeatureFlag(flagId: string, tenantId: string, data: TenantFeatureFlagData): Promise<any>;
    /**
     * Set user-specific feature flag
     */
    setUserFeatureFlag(flagId: string, userId: string, data: UserFeatureFlagData): Promise<any>;
    /**
     * Evaluate if a feature flag is enabled for a given context
     */
    isFeatureEnabled(flagName: string, context: FeatureFlagEvaluationContext): Promise<boolean>;
    /**
     * Get all enabled features for a context
     */
    getEnabledFeatures(context: FeatureFlagEvaluationContext): Promise<string[]>;
    /**
     * Evaluate conditions against context
     */
    private evaluateConditions;
    /**
     * Evaluate a single condition
     */
    private evaluateCondition;
    /**
     * Compare values based on operator
     */
    private compareValues;
    /**
     * Simple hash function for consistent rollout
     */
    private hashString;
    /**
     * Get feature flag statistics
     */
    getFeatureFlagStats(): Promise<FeatureFlagStats>;
}
//# sourceMappingURL=FeatureFlagService.d.ts.map