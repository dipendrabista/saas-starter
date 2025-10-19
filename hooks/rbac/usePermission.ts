/**
 * usePermission Hook
 * 
 * Check if current user has specific permission
 */

'use client';

import { useState, useEffect } from 'react';
import { logger } from '@/lib/logger';
import { useAuth } from '@/hooks/useAuth'; // Assuming you have this

interface UsePermissionOptions {
  resource: string;
  action: string;
  context?: {
    tenantId?: string;
    organizationId?: string;
    projectId?: string;
    resourceId?: string;
  };
  autoRefresh?: boolean; // Auto-refresh on mount
}

interface UsePermissionResult {
  hasPermission: boolean;
  loading: boolean;
  error: string | null;
  checkPermission: () => Promise<boolean>;
  refresh: () => Promise<void>;
}

export function usePermission(
  resource: string,
  action: string,
  options?: Omit<UsePermissionOptions, 'resource' | 'action'>
): UsePermissionResult {
  const { user } = useAuth();
  const [hasPermission, setHasPermission] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const checkPermission = async (): Promise<boolean> => {
    if (!user) {
      setHasPermission(false);
      return false;
    }

    try {
      setLoading(true);
      setError(null);

      // Get token from localStorage (Google OAuth) or cookies
      const accessToken = localStorage.getItem('access_token');

      const headers: HeadersInit = {
        'Content-Type': 'application/json',
      };

      if (accessToken) {
        headers['Authorization'] = `Bearer ${accessToken}`;
      }

      const response = await fetch('/api/rbac/check', {
        method: 'POST',
        credentials: 'include',
        headers,
        body: JSON.stringify({
          resource,
          action,
          context: options?.context,
        }),
      });

      if (!response.ok) {
        if (response.status === 403) {
          setHasPermission(false);
          return false;
        }
        throw new Error('Failed to check permission');
      }

      const data = await response.json();
      setHasPermission(data.allowed || false);
      return data.allowed || false;
    } catch (err: unknown) {
      logger.error('Error checking permission:', err);
      setError(err.message || 'Failed to check permission');
      setHasPermission(false);
      return false;
    } finally {
      setLoading(false);
    }
  };

  const refresh = async () => {
    await checkPermission();
  };

  useEffect(() => {
    if (options?.autoRefresh !== false) {
      checkPermission();
    }
  }, [user?.id, resource, action, options?.context?.tenantId]);

  return {
    hasPermission,
    loading,
    error,
    checkPermission,
    refresh,
  };
}

/**
 * Check multiple permissions at once
 */
export function usePermissions(
  checks: Array<{ resource: string; action: string }>,
  context?: {
    tenantId?: string;
    organizationId?: string;
    projectId?: string;
  }
): {
  permissions: Record<string, boolean>;
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
} {
  const { user } = useAuth();
  const [permissions, setPermissions] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const checkPermissions = async () => {
    if (!user) {
      setPermissions({});
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const accessToken = localStorage.getItem('access_token');
      const headers: HeadersInit = {
        'Content-Type': 'application/json',
      };

      if (accessToken) {
        headers['Authorization'] = `Bearer ${accessToken}`;
      }

      const results: Record<string, boolean> = {};

      // Check each permission
      for (const check of checks) {
        const response = await fetch('/api/rbac/check', {
          method: 'POST',
          credentials: 'include',
          headers,
          body: JSON.stringify({
            resource: check.resource,
            action: check.action,
            context,
          }),
        });

        const data = await response.json();
        const key = `${check.resource}:${check.action}`;
        results[key] = data.allowed || false;
      }

      setPermissions(results);
    } catch (err: unknown) {
      logger.error('Error checking permissions:', err);
      setError(err.message || 'Failed to check permissions');
    } finally {
      setLoading(false);
    }
  };

  const refresh = async () => {
    await checkPermissions();
  };

  useEffect(() => {
    checkPermissions();
  }, [user?.id, context?.tenantId]);

  return {
    permissions,
    loading,
    error,
    refresh,
  };
}

/**
 * Check if user has specific role
 */
export function useRole(
  roleSlug: string | string[],
  context?: {
    tenantId?: string;
    organizationId?: string;
    projectId?: string;
  }
): {
  hasRole: boolean;
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
} {
  const { user } = useAuth();
  const [hasRole, setHasRole] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const checkRole = async () => {
    if (!user) {
      setHasRole(false);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const accessToken = localStorage.getItem('access_token');
      const headers: HeadersInit = {
        'Content-Type': 'application/json',
      };

      if (accessToken) {
        headers['Authorization'] = `Bearer ${accessToken}`;
      }

      // Build query params
      const params = new URLSearchParams();
      if (context?.tenantId) params.append('tenantId', context.tenantId);
      if (context?.organizationId)
        params.append('organizationId', context.organizationId);
      if (context?.projectId) params.append('projectId', context.projectId);

      const response = await fetch(
        `/api/rbac/users/${user.id}/roles?${params}`,
        {
          credentials: 'include',
          headers,
        }
      );

      if (!response.ok) {
        throw new Error('Failed to fetch user roles');
      }

      const data = await response.json();
      const userRoleSlugs = data.roles.map((r: any) => r.slug);

      // Check if user has any of the required roles
      const requiredRoles = Array.isArray(roleSlug) ? roleSlug : [roleSlug];
      const hasAnyRole = requiredRoles.some((slug) =>
        userRoleSlugs.includes(slug)
      );

      setHasRole(hasAnyRole);
    } catch (err: unknown) {
      logger.error('Error checking role:', err);
      setError(err.message || 'Failed to check role');
      setHasRole(false);
    } finally {
      setLoading(false);
    }
  };

  const refresh = async () => {
    await checkRole();
  };

  useEffect(() => {
    checkRole();
  }, [user?.id, roleSlug, context?.tenantId]);

  return {
    hasRole,
    loading,
    error,
    refresh,
  };
}

/**
 * Get all permissions for current user
 */
export function useUserPermissions(context?: {
  tenantId?: string;
  organizationId?: string;
  projectId?: string;
}): {
  permissions: Array<{
    resource: string;
    action: string;
    name: string;
    displayName?: string;
    source: 'direct' | 'role';
    roleName?: string;
  }>;
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
} {
  const { user } = useAuth();
  const [permissions, setPermissions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPermissions = async () => {
    if (!user) {
      setPermissions([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const accessToken = localStorage.getItem('access_token');
      const headers: HeadersInit = {
        'Content-Type': 'application/json',
      };

      if (accessToken) {
        headers['Authorization'] = `Bearer ${accessToken}`;
      }

      // Build query params
      const params = new URLSearchParams();
      if (context?.tenantId) params.append('tenantId', context.tenantId);
      if (context?.organizationId)
        params.append('organizationId', context.organizationId);
      if (context?.projectId) params.append('projectId', context.projectId);

      const response = await fetch(
        `/api/rbac/users/${user.id}/permissions?${params}`,
        {
          credentials: 'include',
          headers,
        }
      );

      if (!response.ok) {
        throw new Error('Failed to fetch user permissions');
      }

      const data = await response.json();
      setPermissions(data.permissions || []);
    } catch (err: unknown) {
      logger.error('Error fetching permissions:', err);
      setError(err.message || 'Failed to fetch permissions');
    } finally {
      setLoading(false);
    }
  };

  const refresh = async () => {
    await fetchPermissions();
  };

  useEffect(() => {
    fetchPermissions();
  }, [user?.id, context?.tenantId]);

  return {
    permissions,
    loading,
    error,
    refresh,
  };
}

