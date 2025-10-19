/**
 * useRoles Hook
 *
 * Manage roles (list, create, update, delete)
 */

'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import toast from '@/lib/toast-enhanced';
import { logger } from '@/lib/logger';

interface Role {
  id: string;
  name: string;
  slug: string;
  description?: string;
  level?: number;
  color?: string;
  icon?: string;
  isSystem: boolean;
  isDefault?: boolean;
  isActive: boolean;
  permissionCount?: number;
  userCount?: number;
  permissions?: unknown[];
  tenantId?: string | null;
  organizationId?: string | null;
  projectId?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

interface UseRolesOptions {
  tenantId?: string;
  organizationId?: string;
  projectId?: string;
  includeInactive?: boolean;
  includeSystem?: boolean;
  autoFetch?: boolean;
}

export function useRoles(options?: UseRolesOptions) {
  const { user } = useAuth();
  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchRoles = async () => {
    if (!user) {
      setRoles([]);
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
      if (options?.tenantId) params.append('tenantId', options.tenantId);
      if (options?.organizationId)
        params.append('organizationId', options.organizationId);
      if (options?.projectId) params.append('projectId', options.projectId);
      if (options?.includeInactive) params.append('includeInactive', 'true');
      if (options?.includeSystem) params.append('includeSystem', 'true');

      const response = await fetch(`/api/rbac/roles?${params}`, {
        credentials: 'include',
        headers,
      });

      if (!response.ok) {
        throw new Error('Failed to fetch roles');
      }

      const data = await response.json();
      setRoles(data.data || []);
    } catch (err: unknown) {
      logger.error('Error fetching roles:', err);
      setError(err.message || 'Failed to fetch roles');
      toast.error('Failed to load roles');
    } finally {
      setLoading(false);
    }
  };

  const createRole = async (roleData: {
    name: string;
    description?: string;
    slug: string;
    level?: number;
    color?: string;
    icon?: string;
    isDefault?: boolean;
    permissionIds?: string[];
    metadata?: Record<string, any>;
  }) => {
    try {
      const accessToken = localStorage.getItem('access_token');
      const headers: HeadersInit = {
        'Content-Type': 'application/json',
      };

      if (accessToken) {
        headers['Authorization'] = `Bearer ${accessToken}`;
      }

      const response = await fetch('/api/rbac/roles', {
        method: 'POST',
        credentials: 'include',
        headers,
        body: JSON.stringify({
          ...roleData,
          tenantId: options?.tenantId || user?.tenantId,
          organizationId: options?.organizationId,
          projectId: options?.projectId,
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to create role');
      }

      const data = await response.json();
      toast.success('Role created successfully');
      await fetchRoles(); // Refresh list
      return data.data;
    } catch (err: unknown) {
      logger.error('Error creating role:', err);
      toast.error(err.message || 'Failed to create role');
      throw err;
    }
  };

  const updateRole = async (
    roleId: string,
    updates: {
      name?: string;
      description?: string;
      level?: number;
      color?: string;
      icon?: string;
      isDefault?: boolean;
      isActive?: boolean;
      permissionIds?: string[];
      metadata?: Record<string, any>;
    }
  ) => {
    try {
      const accessToken = localStorage.getItem('access_token');
      const headers: HeadersInit = {
        'Content-Type': 'application/json',
      };

      if (accessToken) {
        headers['Authorization'] = `Bearer ${accessToken}`;
      }

      const response = await fetch(`/api/rbac/roles/${roleId}`, {
        method: 'PUT',
        credentials: 'include',
        headers,
        body: JSON.stringify(updates),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to update role');
      }

      const data = await response.json();
      toast.success('Role updated successfully');
      await fetchRoles(); // Refresh list
      return data.data;
    } catch (err: unknown) {
      logger.error('Error updating role:', err);
      toast.error(err.message || 'Failed to update role');
      throw err;
    }
  };

  const deleteRole = async (roleId: string) => {
    try {
      const accessToken = localStorage.getItem('access_token');
      const headers: HeadersInit = {
        'Content-Type': 'application/json',
      };

      if (accessToken) {
        headers['Authorization'] = `Bearer ${accessToken}`;
      }

      const response = await fetch(`/api/rbac/roles/${roleId}`, {
        method: 'DELETE',
        credentials: 'include',
        headers,
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to delete role');
      }

      toast.success('Role deleted successfully');
      await fetchRoles(); // Refresh list
    } catch (err: unknown) {
      logger.error('Error deleting role:', err);
      toast.error(err.message || 'Failed to delete role');
      throw err;
    }
  };

  const getRole = async (roleId: string): Promise<Role | null> => {
    try {
      const accessToken = localStorage.getItem('access_token');
      const headers: HeadersInit = {
        'Content-Type': 'application/json',
      };

      if (accessToken) {
        headers['Authorization'] = `Bearer ${accessToken}`;
      }

      const response = await fetch(`/api/rbac/roles/${roleId}`, {
        credentials: 'include',
        headers,
      });

      if (!response.ok) {
        throw new Error('Failed to fetch role');
      }

      const data = await response.json();
      return data.data;
    } catch (err: unknown) {
      logger.error('Error fetching role:', err);
      toast.error('Failed to load role');
      return null;
    }
  };

  const assignRoleToUser = async (
    userId: string,
    roleId: string,
    options?: {
      contextType?: 'tenant' | 'organization' | 'project';
      contextId?: string;
      expiresAt?: Date;
      reason?: string;
    }
  ) => {
    try {
      const accessToken = localStorage.getItem('access_token');
      const headers: HeadersInit = {
        'Content-Type': 'application/json',
      };

      if (accessToken) {
        headers['Authorization'] = `Bearer ${accessToken}`;
      }

      const response = await fetch(`/api/rbac/users/${userId}/roles`, {
        method: 'POST',
        credentials: 'include',
        headers,
        body: JSON.stringify({
          roleId,
          ...options,
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to assign role');
      }

      toast.success('Role assigned successfully');
      return true;
    } catch (err: unknown) {
      logger.error('Error assigning role:', err);
      toast.error(err.message || 'Failed to assign role');
      throw err;
    }
  };

  const revokeRoleFromUser = async (
    userId: string,
    roleId: string,
    contextType?: string,
    contextId?: string
  ) => {
    try {
      const accessToken = localStorage.getItem('access_token');
      const headers: HeadersInit = {
        'Content-Type': 'application/json',
      };

      if (accessToken) {
        headers['Authorization'] = `Bearer ${accessToken}`;
      }

      const params = new URLSearchParams();
      params.append('roleId', roleId);
      if (contextType) params.append('contextType', contextType);
      if (contextId) params.append('contextId', contextId);

      const response = await fetch(
        `/api/rbac/users/${userId}/roles?${params}`,
        {
          method: 'DELETE',
          credentials: 'include',
          headers,
        }
      );

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to revoke role');
      }

      toast.success('Role revoked successfully');
      return true;
    } catch (err: unknown) {
      logger.error('Error revoking role:', err);
      toast.error(err.message || 'Failed to revoke role');
      throw err;
    }
  };

  useEffect(() => {
    if (options?.autoFetch !== false) {
      fetchRoles();
    }
  }, [
    user?.id,
    options?.tenantId,
    options?.organizationId,
    options?.projectId,
  ]);

  return {
    roles,
    loading,
    error,
    fetchRoles,
    createRole,
    updateRole,
    deleteRole,
    getRole,
    assignRoleToUser,
    revokeRoleFromUser,
  };
}
