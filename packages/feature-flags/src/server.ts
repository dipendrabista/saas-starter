/**
 * @saas-starter/feature-flags/server
 * 
 * Server-side only exports for the feature flag system.
 * This entry point is safe to use in API routes and server components.
 */

// Core service (server-safe)
export { FeatureFlagService } from './core/FeatureFlagService';

// Types
export type {
  FeatureFlagCondition,
  CreateFeatureFlagData,
  UpdateFeatureFlagData,
  TenantFeatureFlagData,
  UserFeatureFlagData,
  FeatureFlagEvaluationContext,
  FeatureFlag,
  FeatureFlagStats,
  FeatureFlagServiceConfig,
} from './types';

// Utilities (server-safe)
export {
  validateConditions,
  createCondition,
  createUserRoleCondition,
  createTenantSubscriptionCondition,
  createDateCondition,
  createCustomCondition,
  buildEvaluationContext,
  hashString,
  shouldShowFeature,
  formatFeatureFlagName,
  generateFeatureFlagSlug,
  validateFeatureFlagName,
  parseConditions,
  stringifyConditions,
  getScopeDisplayName,
  getStatusDisplayName,
  calculateFeatureFlagImpact,
} from './utils';

// Version
export const VERSION = '1.0.0';
