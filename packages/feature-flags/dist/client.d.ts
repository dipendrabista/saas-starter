/**
 * @saas-starter/feature-flags/client
 *
 * Client-side only exports for the feature flag system.
 * This entry point is safe to use in React components and client-side code.
 */
export { useFeatureFlag, useFeatureFlags, useEnabledFeatures, configureFeatureFlagClient, getFeatureFlagConfig, clearFeatureFlagCache, getFeatureFlagCacheStats, } from './hooks/useFeatureFlag';
export { FeatureGate, FeatureGateWithStates, FeatureGateDebug, withFeatureGate, useFeatureGate, } from './components/FeatureGate';
export type { FeatureFlagResult, UseFeatureFlagOptions, FeatureGateProps, FeatureFlagClientConfig, FeatureFlagCacheEntry, FeatureFlagCacheStats, } from './types';
export declare const VERSION = "1.0.0";
//# sourceMappingURL=client.d.ts.map