/**
 * Tenant Hook
 *
 * React hook for tenant context and operations.
 * Provides tenant information and management functions.
 */

'use client';

import { useState, useEffect, useCallback } from 'react';
import { Tenant, TenantStats } from '@/lib/tenant/types';
import { logger } from '@/lib/logger';

interface UseTenantReturn {
  tenant: Tenant | null;
  stats: TenantStats | null;
  isLoading: boolean;
  error: string | null;
  refreshTenant: () => Promise<void>;
  updateTenant: (data: Partial<Tenant>) => Promise<boolean>;
}

export function useTenant(): UseTenantReturn {
  const [tenant, setTenant] = useState<Tenant | null>(null);
  const [stats, setStats] = useState<TenantStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTenant = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      // Get token from localStorage (Google OAuth) or cookies
      const accessToken = localStorage.getItem('access_token');

      const headers: HeadersInit = {
        'Content-Type': 'application/json',
      };

      // Add Authorization header if token exists in localStorage
      if (accessToken) {
        headers['Authorization'] = `Bearer ${accessToken}`;
      }

      const response = await fetch('/api/tenants/simple', {
        credentials: 'include', // For cookie-based auth
        headers,
      });

      // If 401, user might be Super Admin or not logged in
      // Don't treat this as an error, just set tenant to null
      if (response.status === 401) {
        setTenant(null);
        setStats(null);
        setError(null); // Don't set error for 401
        return;
      }

      if (!response.ok) {
        throw new Error('Failed to fetch tenant information');
      }

      const data = await response.json();
      setTenant(data.tenant);
      setStats(data.stats);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
      logger.error('Error fetching tenant:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const updateTenant = useCallback(
    async (data: Partial<Tenant>): Promise<boolean> => {
      try {
        setError(null);

        // Get token from localStorage (Google OAuth) or cookies
        const accessToken = localStorage.getItem('access_token');

        const headers: HeadersInit = {
          'Content-Type': 'application/json',
        };

        // Add Authorization header if token exists in localStorage
        if (accessToken) {
          headers['Authorization'] = `Bearer ${accessToken}`;
        }

        const response = await fetch('/api/tenants', {
          method: 'PUT',
          credentials: 'include', // For cookie-based auth
          headers,
          body: JSON.stringify(data),
        });

        if (!response.ok) {
          throw new Error('Failed to update tenant');
        }

        const result = await response.json();
        setTenant(result.tenant);
        return true;
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error');
        logger.error('Error updating tenant:', err);
        return false;
      }
    },
    []
  );

  const refreshTenant = useCallback(async () => {
    await fetchTenant();
  }, [fetchTenant]);

  useEffect(() => {
    fetchTenant();
  }, [fetchTenant]);

  return {
    tenant,
    stats,
    isLoading,
    error,
    refreshTenant,
    updateTenant,
  };
}
