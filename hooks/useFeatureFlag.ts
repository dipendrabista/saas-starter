/**
 * Feature Flag Hook
 * 
 * Wrapper around the @saas-starter/feature-flags package hooks
 */

// Re-export everything from the package
export {
  useFeatureFlag,
  useFeatureFlags,
  useEnabledFeatures,
  configureFeatureFlagClient,
  getFeatureFlagConfig,
  clearFeatureFlagCache,
  getFeatureFlagCacheStats,
} from '@saas-starter/feature-flags/client';

// Re-export types
export type {
  FeatureFlagEvaluationContext,
  FeatureFlagResult,
  UseFeatureFlagOptions,
  FeatureFlagCacheEntry,
  FeatureFlagCacheStats,
} from '@saas-starter/feature-flags/client';