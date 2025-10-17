/**
 * React Hooks for Audit Logging
 *
 * Provides easy-to-use hooks for audit logging in React components
 */

import { useCallback, useContext, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useTenant } from '@/hooks/useTenant';
import { audit, AuditContext, AuditEventData } from './service';
import { AUDIT_EVENTS } from './types';

/**
 * Hook for audit logging in React components
 */
export function useAudit() {
  const { user } = useAuth();
  const { tenant } = useTenant();

  const createContext = useCallback((): AuditContext => {
    return {
      userId: user?.id || 'anonymous',
      userEmail: user?.email || 'anonymous@example.com',
      userName: user?.name || 'Anonymous User',
      userRole: user?.role || 'member',
      tenantId: tenant?.id,
      projectId: tenant?.projectId,
      organizationId: tenant?.organizationId,
      ipAddress: typeof window !== 'undefined' ? 'client' : 'server',
      userAgent: typeof window !== 'undefined' ? navigator.userAgent : 'server',
    };
  }, [user, tenant]);

  const logEvent = useCallback(
    async (eventData: AuditEventData, metadata?: Record<string, any>) => {
      const context = createContext();
      await audit.logEvent(context, eventData, metadata);
    },
    [createContext]
  );

  const logAuth = useCallback(
    async (
      action: string,
      success: boolean,
      metadata?: Record<string, any>
    ) => {
      const context = createContext();
      await audit.logAuth(context, action, success, metadata);
    },
    [createContext]
  );

  const logUser = useCallback(
    async (
      action: string,
      targetUserId: string,
      targetUserName: string,
      metadata?: Record<string, any>
    ) => {
      const context = createContext();
      await audit.logUser(
        context,
        action,
        targetUserId,
        targetUserName,
        metadata
      );
    },
    [createContext]
  );

  const logTenant = useCallback(
    async (
      action: string,
      tenantId: string,
      tenantName: string,
      metadata?: Record<string, any>
    ) => {
      const context = createContext();
      await audit.logTenant(context, action, tenantId, tenantName, metadata);
    },
    [createContext]
  );

  const logFile = useCallback(
    async (
      action: string,
      fileId: string,
      fileName: string,
      metadata?: Record<string, any>
    ) => {
      const context = createContext();
      await audit.logFile(context, action, fileId, fileName, metadata);
    },
    [createContext]
  );

  const logBilling = useCallback(
    async (
      action: string,
      subscriptionId?: string,
      metadata?: Record<string, any>
    ) => {
      const context = createContext();
      await audit.logBilling(context, action, subscriptionId, metadata);
    },
    [createContext]
  );

  const logSystem = useCallback(
    async (action: string, metadata?: Record<string, any>) => {
      const context = createContext();
      await audit.logSystem(context, action, metadata);
    },
    [createContext]
  );

  const logSecurity = useCallback(
    async (action: string, metadata?: Record<string, any>) => {
      const context = createContext();
      await audit.logSecurity(context, action, metadata);
    },
    [createContext]
  );

  return {
    logEvent,
    logAuth,
    logUser,
    logTenant,
    logFile,
    logBilling,
    logSystem,
    logSecurity,
    context: createContext(),
  };
}

/**
 * Hook for logging page views
 */
export function usePageAudit(pageName: string, metadata?: Record<string, any>) {
  const { logEvent } = useAudit();

  useEffect(() => {
    logEvent({
      action: 'page.viewed',
      resource: 'page',
      metadata: {
        pageName,
        ...metadata,
      },
    });
  }, [pageName, logEvent, metadata]);
}

/**
 * Hook for logging user interactions
 */
export function useInteractionAudit() {
  const { logEvent } = useAudit();

  const logClick = useCallback(
    async (element: string, metadata?: Record<string, any>) => {
      await logEvent({
        action: 'interaction.click',
        resource: 'ui',
        metadata: {
          element,
          ...metadata,
        },
      });
    },
    [logEvent]
  );

  const logFormSubmit = useCallback(
    async (
      formName: string,
      success: boolean,
      metadata?: Record<string, any>
    ) => {
      await logEvent({
        action: success ? 'form.submitted' : 'form.submit_failed',
        resource: 'form',
        metadata: {
          formName,
          success,
          ...metadata,
        },
      });
    },
    [logEvent]
  );

  const logSearch = useCallback(
    async (query: string, results: number, metadata?: Record<string, any>) => {
      await logEvent({
        action: 'search.performed',
        resource: 'search',
        metadata: {
          query,
          results,
          ...metadata,
        },
      });
    },
    [logEvent]
  );

  const logDownload = useCallback(
    async (
      fileName: string,
      fileSize?: number,
      metadata?: Record<string, any>
    ) => {
      await logEvent({
        action: 'file.downloaded',
        resource: 'file',
        metadata: {
          fileName,
          fileSize,
          ...metadata,
        },
      });
    },
    [logEvent]
  );

  const logUpload = useCallback(
    async (
      fileName: string,
      fileSize?: number,
      metadata?: Record<string, any>
    ) => {
      await logEvent({
        action: 'file.uploaded',
        resource: 'file',
        metadata: {
          fileName,
          fileSize,
          ...metadata,
        },
      });
    },
    [logEvent]
  );

  return {
    logClick,
    logFormSubmit,
    logSearch,
    logDownload,
    logUpload,
  };
}

/**
 * Hook for logging authentication events
 */
export function useAuthAudit() {
  const { logAuth } = useAudit();

  const logLogin = useCallback(
    async (success: boolean, metadata?: Record<string, any>) => {
      await logAuth(AUDIT_EVENTS.AUTH.LOGIN, success, metadata);
    },
    [logAuth]
  );

  const logLogout = useCallback(
    async (metadata?: Record<string, any>) => {
      await logAuth(AUDIT_EVENTS.AUTH.LOGOUT, true, metadata);
    },
    [logAuth]
  );

  const logLoginFailed = useCallback(
    async (reason: string, metadata?: Record<string, any>) => {
      await logAuth(AUDIT_EVENTS.AUTH.LOGIN_FAILED, false, {
        reason,
        ...metadata,
      });
    },
    [logAuth]
  );

  const logPasswordReset = useCallback(
    async (success: boolean, metadata?: Record<string, any>) => {
      await logAuth(
        success
          ? AUDIT_EVENTS.AUTH.PASSWORD_RESET_COMPLETE
          : AUDIT_EVENTS.AUTH.PASSWORD_RESET_REQUEST,
        success,
        metadata
      );
    },
    [logAuth]
  );

  return {
    logLogin,
    logLogout,
    logLoginFailed,
    logPasswordReset,
  };
}

/**
 * Hook for logging user management events
 */
export function useUserAudit() {
  const { logUser } = useAudit();

  const logUserCreated = useCallback(
    async (
      targetUserId: string,
      targetUserName: string,
      metadata?: Record<string, any>
    ) => {
      await logUser(
        AUDIT_EVENTS.USER.CREATED,
        targetUserId,
        targetUserName,
        metadata
      );
    },
    [logUser]
  );

  const logUserUpdated = useCallback(
    async (
      targetUserId: string,
      targetUserName: string,
      metadata?: Record<string, any>
    ) => {
      await logUser(
        AUDIT_EVENTS.USER.UPDATED,
        targetUserId,
        targetUserName,
        metadata
      );
    },
    [logUser]
  );

  const logUserDeleted = useCallback(
    async (
      targetUserId: string,
      targetUserName: string,
      metadata?: Record<string, any>
    ) => {
      await logUser(
        AUDIT_EVENTS.USER.DELETED,
        targetUserId,
        targetUserName,
        metadata
      );
    },
    [logUser]
  );

  const logUserActivated = useCallback(
    async (
      targetUserId: string,
      targetUserName: string,
      metadata?: Record<string, any>
    ) => {
      await logUser(
        AUDIT_EVENTS.USER.ACTIVATED,
        targetUserId,
        targetUserName,
        metadata
      );
    },
    [logUser]
  );

  const logUserDeactivated = useCallback(
    async (
      targetUserId: string,
      targetUserName: string,
      metadata?: Record<string, any>
    ) => {
      await logUser(
        AUDIT_EVENTS.USER.DEACTIVATED,
        targetUserId,
        targetUserName,
        metadata
      );
    },
    [logUser]
  );

  const logRoleAssigned = useCallback(
    async (
      targetUserId: string,
      targetUserName: string,
      roleName: string,
      metadata?: Record<string, any>
    ) => {
      await logUser(
        AUDIT_EVENTS.USER.ROLE_ASSIGNED,
        targetUserId,
        targetUserName,
        {
          roleName,
          ...metadata,
        }
      );
    },
    [logUser]
  );

  const logRoleRemoved = useCallback(
    async (
      targetUserId: string,
      targetUserName: string,
      roleName: string,
      metadata?: Record<string, any>
    ) => {
      await logUser(
        AUDIT_EVENTS.USER.ROLE_REMOVED,
        targetUserId,
        targetUserName,
        {
          roleName,
          ...metadata,
        }
      );
    },
    [logUser]
  );

  return {
    logUserCreated,
    logUserUpdated,
    logUserDeleted,
    logUserActivated,
    logUserDeactivated,
    logRoleAssigned,
    logRoleRemoved,
  };
}

/**
 * Hook for logging tenant management events
 */
export function useTenantAudit() {
  const { logTenant } = useAudit();

  const logTenantCreated = useCallback(
    async (
      tenantId: string,
      tenantName: string,
      metadata?: Record<string, any>
    ) => {
      await logTenant(
        AUDIT_EVENTS.TENANT.CREATED,
        tenantId,
        tenantName,
        metadata
      );
    },
    [logTenant]
  );

  const logTenantUpdated = useCallback(
    async (
      tenantId: string,
      tenantName: string,
      metadata?: Record<string, any>
    ) => {
      await logTenant(
        AUDIT_EVENTS.TENANT.UPDATED,
        tenantId,
        tenantName,
        metadata
      );
    },
    [logTenant]
  );

  const logTenantDeleted = useCallback(
    async (
      tenantId: string,
      tenantName: string,
      metadata?: Record<string, any>
    ) => {
      await logTenant(
        AUDIT_EVENTS.TENANT.DELETED,
        tenantId,
        tenantName,
        metadata
      );
    },
    [logTenant]
  );

  const logTenantActivated = useCallback(
    async (
      tenantId: string,
      tenantName: string,
      metadata?: Record<string, any>
    ) => {
      await logTenant(
        AUDIT_EVENTS.TENANT.ACTIVATED,
        tenantId,
        tenantName,
        metadata
      );
    },
    [logTenant]
  );

  const logTenantDeactivated = useCallback(
    async (
      tenantId: string,
      tenantName: string,
      metadata?: Record<string, any>
    ) => {
      await logTenant(
        AUDIT_EVENTS.TENANT.DEACTIVATED,
        tenantId,
        tenantName,
        metadata
      );
    },
    [logTenant]
  );

  return {
    logTenantCreated,
    logTenantUpdated,
    logTenantDeleted,
    logTenantActivated,
    logTenantDeactivated,
  };
}

/**
 * Hook for logging billing events
 */
export function useBillingAudit() {
  const { logBilling } = useAudit();

  const logSubscriptionCreated = useCallback(
    async (subscriptionId: string, metadata?: Record<string, any>) => {
      await logBilling(
        AUDIT_EVENTS.BILLING.SUBSCRIPTION_CREATED,
        subscriptionId,
        metadata
      );
    },
    [logBilling]
  );

  const logSubscriptionUpdated = useCallback(
    async (subscriptionId: string, metadata?: Record<string, any>) => {
      await logBilling(
        AUDIT_EVENTS.BILLING.SUBSCRIPTION_UPDATED,
        subscriptionId,
        metadata
      );
    },
    [logBilling]
  );

  const logSubscriptionCancelled = useCallback(
    async (subscriptionId: string, metadata?: Record<string, any>) => {
      await logBilling(
        AUDIT_EVENTS.BILLING.SUBSCRIPTION_CANCELLED,
        subscriptionId,
        metadata
      );
    },
    [logBilling]
  );

  const logPaymentSuccessful = useCallback(
    async (
      subscriptionId: string,
      amount: number,
      metadata?: Record<string, any>
    ) => {
      await logBilling(
        AUDIT_EVENTS.BILLING.PAYMENT_SUCCESSFUL,
        subscriptionId,
        {
          amount,
          ...metadata,
        }
      );
    },
    [logBilling]
  );

  const logPaymentFailed = useCallback(
    async (
      subscriptionId: string,
      reason: string,
      metadata?: Record<string, any>
    ) => {
      await logBilling(AUDIT_EVENTS.BILLING.PAYMENT_FAILED, subscriptionId, {
        reason,
        ...metadata,
      });
    },
    [logBilling]
  );

  return {
    logSubscriptionCreated,
    logSubscriptionUpdated,
    logSubscriptionCancelled,
    logPaymentSuccessful,
    logPaymentFailed,
  };
}
