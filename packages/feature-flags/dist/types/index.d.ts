/**
 * Feature Flag Types
 *
 * Core type definitions for the feature flag system
 */
export interface FeatureFlagCondition {
    type: 'user_role' | 'tenant_subscription' | 'user_created_after' | 'tenant_created_after' | 'custom';
    operator: 'equals' | 'not_equals' | 'greater_than' | 'less_than' | 'contains' | 'in' | 'not_in';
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
export interface FeatureFlagResult {
    isEnabled: boolean;
    isLoading: boolean;
    error: string | null;
    lastChecked: Date | null;
}
export interface UseFeatureFlagOptions {
    fallback?: boolean;
    refetchInterval?: number;
    context?: FeatureFlagEvaluationContext;
}
export interface FeatureFlag {
    id: string;
    name: string;
    description?: string;
    isEnabled: boolean;
    scope: 'global' | 'tenant' | 'user';
    rolloutPercentage: number;
    conditions?: string;
    createdAt: string;
    updatedAt: string;
    tenantFlags?: Array<{
        id: string;
        tenantId: string;
        isEnabled: boolean;
        rolloutPercentage: number;
        tenant: {
            id: string;
            name: string;
            subdomain: string;
        };
    }>;
    userFlags?: Array<{
        id: string;
        userId: string;
        isEnabled: boolean;
        user: {
            id: string;
            name: string;
            email: string;
        };
    }>;
}
export interface FeatureFlagStats {
    totalFlags: number;
    enabledFlags: number;
    tenantFlags: number;
    userFlags: number;
    globalFlags: number;
}
export interface FeatureGateProps {
    flag: string;
    fallback?: boolean;
    context?: FeatureFlagEvaluationContext;
    children: React.ReactNode;
    fallbackContent?: React.ReactNode;
    loadingContent?: React.ReactNode;
    errorContent?: React.ReactNode;
    showLoading?: boolean;
    showError?: boolean;
}
export interface FeatureFlagServiceConfig {
    prismaClient: any;
    logger?: {
        info: (message: string, context?: any) => void;
        error: (message: string, error: Error, context?: any) => void;
        warn: (message: string, context?: any) => void;
        debug: (message: string, context?: any) => void;
    };
}
export interface FeatureFlagClientConfig {
    apiBaseUrl?: string;
    cacheTtl?: number;
    retryAttempts?: number;
    retryDelay?: number;
}
export interface FeatureFlagCacheEntry {
    result: boolean;
    timestamp: number;
    context: FeatureFlagEvaluationContext;
}
export interface FeatureFlagCacheStats {
    size: number;
    keys: string[];
    oldestEntry: Date | null;
    newestEntry: Date | null;
}
//# sourceMappingURL=index.d.ts.map