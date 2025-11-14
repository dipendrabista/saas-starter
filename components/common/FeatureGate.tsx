/**
 * Feature Gate Component
 * 
 * Wrapper around the @saas-starter/feature-flags package components
 */

// Re-export everything from the package
export {
  FeatureGate,
  FeatureGateWithStates,
  FeatureGateDebug,
  withFeatureGate,
  useFeatureGate,
} from '@saas-starter/feature-flags/client';

// Re-export types
export type {
  FeatureGateProps,
} from '@saas-starter/feature-flags/client';