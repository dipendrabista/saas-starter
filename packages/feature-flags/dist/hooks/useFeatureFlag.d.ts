import { FeatureFlagResult, UseFeatureFlagOptions, FeatureFlagCacheStats } from '../types';
export interface FeatureFlagClientConfig {
    apiBaseUrl?: string;
    cacheTtl?: number;
    retryAttempts?: number;
    retryDelay?: number;
}
/**
 * Configure the feature flag client
 */
export declare function configureFeatureFlagClient(config: FeatureFlagClientConfig): void;
/**
 * Get current configuration
 */
export declare function getFeatureFlagConfig(): FeatureFlagClientConfig;
export declare function useFeatureFlag(flagName: string, options?: UseFeatureFlagOptions): FeatureFlagResult;
/**
 * Hook to check multiple feature flags at once
 */
export declare function useFeatureFlags(flagNames: string[], options?: UseFeatureFlagOptions): Record<string, FeatureFlagResult>;
/**
 * Hook to get all enabled features for the current context
 */
export declare function useEnabledFeatures(options?: UseFeatureFlagOptions): {
    features: string[];
    isLoading: boolean;
    error: string | null;
    refetch: () => Promise<void>;
};
/**
 * Clear feature flag cache
 */
export declare function clearFeatureFlagCache(flagName?: string): void;
/**
 * Get cache statistics
 */
export declare function getFeatureFlagCacheStats(): FeatureFlagCacheStats;
//# sourceMappingURL=useFeatureFlag.d.ts.map