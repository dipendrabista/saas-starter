/**
 * PermissionGate Component
 * 
 * Conditionally render children based on permission
 */

'use client';

import React from 'react';
import { usePermission } from '@/hooks/rbac/usePermission';

interface PermissionGateProps {
  resource: string;
  action: string;
  context?: {
    tenantId?: string;
    organizationId?: string;
    projectId?: string;
    resourceId?: string;
  };
  children: React.ReactNode;
  fallback?: React.ReactNode;
  loadingFallback?: React.ReactNode;
  showError?: boolean;
}

export function PermissionGate({
  resource,
  action,
  context,
  children,
  fallback = null,
  loadingFallback,
  showError = false,
}: PermissionGateProps) {
  const { hasPermission, loading, error } = usePermission(resource, action, {
    context,
  });

  if (loading) {
    if (loadingFallback) {
      return <>{loadingFallback}</>;
    }
    return (
      <div className="animate-pulse bg-accent h-10 w-32 rounded"></div>
    );
  }

  if (error && showError) {
    return (
      <div className="text-sm text-red-600 dark:text-red-400 p-2 bg-red-500/10 rounded">
        Error checking permission: {error}
      </div>
    );
  }

  if (!hasPermission) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
}

/**
 * Multiple permissions (ANY)
 */
interface PermissionGateAnyProps {
  permissions: Array<{ resource: string; action: string }>;
  context?: {
    tenantId?: string;
    organizationId?: string;
    projectId?: string;
  };
  children: React.ReactNode;
  fallback?: React.ReactNode;
  loadingFallback?: React.ReactNode;
}

export function PermissionGateAny({
  permissions,
  context,
  children,
  fallback = null,
  loadingFallback,
}: PermissionGateAnyProps) {
  const [hasAny, setHasAny] = React.useState(false);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    const checkPermissions = async () => {
      setLoading(true);
      
      for (const perm of permissions) {
        const response = await fetch('/api/rbac/check', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({
            resource: perm.resource,
            action: perm.action,
            context,
          }),
        });

        const data = await response.json();
        if (data.allowed) {
          setHasAny(true);
          setLoading(false);
          return;
        }
      }

      setHasAny(false);
      setLoading(false);
    };

    checkPermissions();
  }, [permissions, context]);

  if (loading) {
    if (loadingFallback) return <>{loadingFallback}</>;
    return (
      <div className="animate-pulse bg-accent h-10 w-32 rounded"></div>
    );
  }

  if (!hasAny) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
}

/**
 * Multiple permissions (ALL)
 */
interface PermissionGateAllProps {
  permissions: Array<{ resource: string; action: string }>;
  context?: {
    tenantId?: string;
    organizationId?: string;
    projectId?: string;
  };
  children: React.ReactNode;
  fallback?: React.ReactNode;
  loadingFallback?: React.ReactNode;
}

export function PermissionGateAll({
  permissions,
  context,
  children,
  fallback = null,
  loadingFallback,
}: PermissionGateAllProps) {
  const [hasAll, setHasAll] = React.useState(false);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    const checkPermissions = async () => {
      setLoading(true);

      for (const perm of permissions) {
        const response = await fetch('/api/rbac/check', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({
            resource: perm.resource,
            action: perm.action,
            context,
          }),
        });

        const data = await response.json();
        if (!data.allowed) {
          setHasAll(false);
          setLoading(false);
          return;
        }
      }

      setHasAll(true);
      setLoading(false);
    };

    checkPermissions();
  }, [permissions, context]);

  if (loading) {
    if (loadingFallback) return <>{loadingFallback}</>;
    return (
      <div className="animate-pulse bg-accent h-10 w-32 rounded"></div>
    );
  }

  if (!hasAll) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
}

