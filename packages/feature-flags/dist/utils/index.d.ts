/**
 * Feature Flag Utilities
 *
 * Utility functions for feature flag management and evaluation
 */
import { FeatureFlagCondition, FeatureFlagEvaluationContext } from '../types';
/**
 * Validate feature flag conditions
 */
export declare function validateConditions(conditions: FeatureFlagCondition[]): boolean;
/**
 * Create a simple condition
 */
export declare function createCondition(type: FeatureFlagCondition['type'], operator: FeatureFlagCondition['operator'], value: any, field?: string): FeatureFlagCondition;
/**
 * Create user role condition
 */
export declare function createUserRoleCondition(role: string): FeatureFlagCondition;
/**
 * Create tenant subscription condition
 */
export declare function createTenantSubscriptionCondition(subscriptions: string[]): FeatureFlagCondition;
/**
 * Create date-based condition
 */
export declare function createDateCondition(type: 'user_created_after' | 'tenant_created_after', date: Date): FeatureFlagCondition;
/**
 * Create custom condition
 */
export declare function createCustomCondition(field: string, operator: FeatureFlagCondition['operator'], value: any): FeatureFlagCondition;
/**
 * Build evaluation context from user data
 */
export declare function buildEvaluationContext(userData: {
    id?: string;
    tenantId?: string;
    role?: string;
    tenant?: {
        subscription?: string;
        createdAt?: string;
    };
    createdAt?: string;
    customData?: Record<string, any>;
}): FeatureFlagEvaluationContext;
/**
 * Generate consistent hash for rollout percentage
 */
export declare function hashString(str: string): number;
/**
 * Check if user should see feature based on rollout percentage
 */
export declare function shouldShowFeature(userId: string, flagName: string, rolloutPercentage: number): boolean;
/**
 * Format feature flag name for display
 */
export declare function formatFeatureFlagName(name: string): string;
/**
 * Generate feature flag slug from name
 */
export declare function generateFeatureFlagSlug(name: string): string;
/**
 * Validate feature flag name
 */
export declare function validateFeatureFlagName(name: string): {
    isValid: boolean;
    error?: string;
};
/**
 * Parse conditions from JSON string
 */
export declare function parseConditions(conditionsJson: string): FeatureFlagCondition[];
/**
 * Stringify conditions to JSON
 */
export declare function stringifyConditions(conditions: FeatureFlagCondition[]): string;
/**
 * Get feature flag scope display name
 */
export declare function getScopeDisplayName(scope: string): string;
/**
 * Get feature flag status display name
 */
export declare function getStatusDisplayName(isEnabled: boolean): string;
/**
 * Calculate feature flag impact
 */
export declare function calculateFeatureFlagImpact(totalUsers: number, rolloutPercentage: number, tenantCount?: number): {
    affectedUsers: number;
    affectedTenants?: number;
    percentage: number;
};
//# sourceMappingURL=index.d.ts.map