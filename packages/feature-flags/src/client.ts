'use client';

/**
 * @saas-starter/feature-flags/client
 * 
 * Client-side only exports for the feature flag system.
 * This entry point is safe to use in React components and client-side code.
 */

// React hooks
export {
  useFeatureFlag,
  useFeatureFlags,
  useEnabledFeatures,
  configureFeatureFlagClient,
  getFeatureFlagConfig,
  clearFeatureFlagCache,
  getFeatureFlagCacheStats,
} from './hooks/useFeatureFlag';

// React components
export {
  FeatureGate,
  FeatureGateWithStates,
  FeatureGateDebug,
  withFeatureGate,
  useFeatureGate,
} from './components/FeatureGate';

// Types
export type {
  FeatureFlagResult,
  UseFeatureFlagOptions,
  FeatureGateProps,
  FeatureFlagClientConfig,
  FeatureFlagCacheEntry,
  FeatureFlagCacheStats,
} from './types';

// Version
export const VERSION = '1.0.0';
