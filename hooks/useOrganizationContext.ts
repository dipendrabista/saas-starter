import { useState, useEffect } from 'react';
import { logger } from '@/lib/logger';

interface OrganizationContext {
  id: string;
  name: string;
  slug: string;
  domain: string | null;
  subdomain: string | null;
  logo: string | null;
  website: string | null;
  description: string | null;
  isActive: boolean;
  tenantId: string | null;
  tenant: {
    id: string;
    name: string;
    slug: string;
    domain: string | null;
  } | null;
  createdAt: string;
  updatedAt: string;
}

interface UseOrganizationContextReturn {
  organization: OrganizationContext | null;
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

export function useOrganizationContext(): UseOrganizationContextReturn {
  const [organization, setOrganization] = useState<OrganizationContext | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchOrganizationContext = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await fetch('/api/organization/context', {
        credentials: 'include',
      });

      if (!response.ok) {
        if (response.status === 404) {
          // No organization found for this subdomain
          setOrganization(null);
          setError('Organization not found for this subdomain');
          return;
        }
        throw new Error('Failed to fetch organization context');
      }

      const result = await response.json();
      if (result.success) {
        setOrganization(result.data);
      } else {
        setError(result.error || 'Failed to load organization context');
      }
    } catch (err: unknown) {
      logger.error('Error fetching organization context:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrganizationContext();
  }, []);

  return {
    organization,
    loading,
    error,
    refetch: fetchOrganizationContext,
  };
}
