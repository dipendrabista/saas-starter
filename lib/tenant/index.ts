/**
 * Tenant Module
 * 
 * Main entry point for the multitenancy system.
 * Provides tenant management, detection, and data isolation.
 */

export { tenantService, TenantService } from './service';
export { 
  extractTenantFromRequest,
  addTenantContextToResponse,
  isTenantRoute,
  isSuperAdminRoute,
  getTenantQueryConditions,
  validateTenantAccess,
  createTenantAwareResponse,
  createTenantErrorResponse,
} from './middleware';

export type {
  Tenant,
  CreateTenantData,
  UpdateTenantData,
  TenantContext,
  TenantDetectionResult,
  TenantSettings,
  TenantStats,
  TenantInvitation,
  CreateTenantInvitationData,
  TenantBilling,
  TenantAnalytics,
} from './types';
