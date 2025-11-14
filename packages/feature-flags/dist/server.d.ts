/**
 * @saas-starter/feature-flags/server
 *
 * Server-side only exports for the feature flag system.
 * This entry point is safe to use in API routes and server components.
 */
export { FeatureFlagService } from './core/FeatureFlagService';
export type { FeatureFlagCondition, CreateFeatureFlagData, UpdateFeatureFlagData, TenantFeatureFlagData, UserFeatureFlagData, FeatureFlagEvaluationContext, FeatureFlag, FeatureFlagStats, FeatureFlagServiceConfig, } from './types';
export { validateConditions, createCondition, createUserRoleCondition, createTenantSubscriptionCondition, createDateCondition, createCustomCondition, buildEvaluationContext, hashString, shouldShowFeature, formatFeatureFlagName, generateFeatureFlagSlug, validateFeatureFlagName, parseConditions, stringifyConditions, getScopeDisplayName, getStatusDisplayName, calculateFeatureFlagImpact, } from './utils';
export declare const VERSION = "1.0.0";
//# sourceMappingURL=server.d.ts.map