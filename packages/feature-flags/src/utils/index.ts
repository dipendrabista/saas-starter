/**
 * Feature Flag Utilities
 * 
 * Utility functions for feature flag management and evaluation
 */

import { FeatureFlagCondition, FeatureFlagEvaluationContext } from '../types';

/**
 * Validate feature flag conditions
 */
export function validateConditions(conditions: FeatureFlagCondition[]): boolean {
  for (const condition of conditions) {
    if (!condition.type || !condition.operator || condition.value === undefined) {
      return false;
    }

    // Validate operator based on type
    const validOperators = ['equals', 'not_equals', 'greater_than', 'less_than', 'contains', 'in', 'not_in'];
    if (!validOperators.includes(condition.operator)) {
      return false;
    }

    // Validate type-specific requirements
    if (condition.type === 'custom' && !condition.field) {
      return false;
    }
  }

  return true;
}

/**
 * Create a simple condition
 */
export function createCondition(
  type: FeatureFlagCondition['type'],
  operator: FeatureFlagCondition['operator'],
  value: any,
  field?: string
): FeatureFlagCondition {
  return {
    type,
    operator,
    value,
    field,
  };
}

/**
 * Create user role condition
 */
export function createUserRoleCondition(role: string): FeatureFlagCondition {
  return createCondition('user_role', 'equals', role);
}

/**
 * Create tenant subscription condition
 */
export function createTenantSubscriptionCondition(subscriptions: string[]): FeatureFlagCondition {
  return createCondition('tenant_subscription', 'in', subscriptions);
}

/**
 * Create date-based condition
 */
export function createDateCondition(
  type: 'user_created_after' | 'tenant_created_after',
  date: Date
): FeatureFlagCondition {
  return createCondition(type, 'greater_than', date.toISOString());
}

/**
 * Create custom condition
 */
export function createCustomCondition(
  field: string,
  operator: FeatureFlagCondition['operator'],
  value: any
): FeatureFlagCondition {
  return createCondition('custom', operator, value, field);
}

/**
 * Build evaluation context from user data
 */
export function buildEvaluationContext(userData: {
  id?: string;
  tenantId?: string;
  role?: string;
  tenant?: {
    subscription?: string;
    createdAt?: string;
  };
  createdAt?: string;
  customData?: Record<string, any>;
}): FeatureFlagEvaluationContext {
  return {
    userId: userData.id,
    tenantId: userData.tenantId,
    userRole: userData.role,
    tenantSubscription: userData.tenant?.subscription,
    userCreatedAt: userData.createdAt ? new Date(userData.createdAt) : undefined,
    tenantCreatedAt: userData.tenant?.createdAt ? new Date(userData.tenant.createdAt) : undefined,
    customContext: userData.customData,
  };
}

/**
 * Generate consistent hash for rollout percentage
 */
export function hashString(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32-bit integer
  }
  return Math.abs(hash);
}

/**
 * Check if user should see feature based on rollout percentage
 */
export function shouldShowFeature(
  userId: string,
  flagName: string,
  rolloutPercentage: number
): boolean {
  if (rolloutPercentage >= 100) return true;
  if (rolloutPercentage <= 0) return false;

  const hash = hashString(`${userId}-${flagName}`);
  const percentage = hash % 100;
  return percentage < rolloutPercentage;
}

/**
 * Format feature flag name for display
 */
export function formatFeatureFlagName(name: string): string {
  return name
    .split('_')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

/**
 * Generate feature flag slug from name
 */
export function generateFeatureFlagSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
}

/**
 * Validate feature flag name
 */
export function validateFeatureFlagName(name: string): { isValid: boolean; error?: string } {
  if (!name || name.trim().length === 0) {
    return { isValid: false, error: 'Feature flag name is required' };
  }

  if (name.length > 100) {
    return { isValid: false, error: 'Feature flag name must be less than 100 characters' };
  }

  if (!/^[a-zA-Z0-9_-]+$/.test(name)) {
    return { isValid: false, error: 'Feature flag name can only contain letters, numbers, underscores, and hyphens' };
  }

  return { isValid: true };
}

/**
 * Parse conditions from JSON string
 */
export function parseConditions(conditionsJson: string): FeatureFlagCondition[] {
  try {
    const conditions = JSON.parse(conditionsJson);
    if (!Array.isArray(conditions)) {
      throw new Error('Conditions must be an array');
    }
    return conditions;
  } catch (error) {
    throw new Error(`Invalid conditions JSON: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Stringify conditions to JSON
 */
export function stringifyConditions(conditions: FeatureFlagCondition[]): string {
  return JSON.stringify(conditions);
}

/**
 * Get feature flag scope display name
 */
export function getScopeDisplayName(scope: string): string {
  switch (scope) {
    case 'global':
      return 'Global';
    case 'tenant':
      return 'Tenant';
    case 'user':
      return 'User';
    default:
      return scope;
  }
}

/**
 * Get feature flag status display name
 */
export function getStatusDisplayName(isEnabled: boolean): string {
  return isEnabled ? 'Enabled' : 'Disabled';
}

/**
 * Calculate feature flag impact
 */
export function calculateFeatureFlagImpact(
  totalUsers: number,
  rolloutPercentage: number,
  tenantCount?: number
): {
  affectedUsers: number;
  affectedTenants?: number;
  percentage: number;
} {
  const affectedUsers = Math.floor((totalUsers * rolloutPercentage) / 100);
  const affectedTenants = tenantCount ? Math.floor((tenantCount * rolloutPercentage) / 100) : undefined;

  return {
    affectedUsers,
    affectedTenants,
    percentage: rolloutPercentage,
  };
}
