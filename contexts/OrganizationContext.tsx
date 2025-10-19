'use client';

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  ReactNode,
} from 'react';
import { useAuth, makeAuthenticatedRequest } from '@/hooks/useAuth';
import { logger } from '@/lib/logger';

interface Organization {
  id: string;
  name: string;
  description?: string;
  slug: string;
  isActive: boolean;
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
  role: string;
  joinedAt: string;
  members: unknown[];
  pendingInvites: unknown[];
}

interface OrganizationContextType {
  currentOrganization: Organization | null;
  organizations: Organization[];
  setCurrentOrganization: (org: Organization | null) => void;
  switchOrganization: (orgId: string) => void;
  refreshOrganizations: () => Promise<void>;
  loading: boolean;
  error: string | null;
}

const OrganizationContext = createContext<OrganizationContextType | undefined>(
  undefined
);

interface OrganizationProviderProps {
  children: ReactNode;
}

export function OrganizationProvider({ children }: OrganizationProviderProps) {
  const { user, isAuthenticated } = useAuth();
  const [currentOrganization, setCurrentOrganization] =
    useState<Organization | null>(null);
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch organizations from API
  const fetchOrganizations = useCallback(async () => {
    if (!isAuthenticated || !user) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const response = await makeAuthenticatedRequest('/api/organizations');

      if (!response.ok) {
        throw new Error('Failed to fetch organizations');
      }

      const result = await response.json();
      const orgs = result.data || [];

      logger.info('OrganizationContext - Fetched organizations:', {
        count: orgs.length,
        organizations: orgs.map((org) => ({
          id: org.id,
          name: org.name,
          role: org.role,
          joinedAt: org.joinedAt,
          membersCount: org.members?.length || 0,
          pendingInvitesCount: org.pendingInvites?.length || 0,
          members:
            org.members?.map((m: any) => ({
              id: m.id,
              email: m.email,
              role: m.role,
            })) || [],
          pendingInvites:
            org.pendingInvites?.map((p: any) => ({
              id: p.id,
              email: p.email,
            })) || [],
        })),
      });

      setOrganizations(orgs);

      // Auto-select default organization if no current organization is set
      if (!currentOrganization && orgs.length > 0) {
        const defaultOrg = orgs.find((org: Organization) => org.isDefault);
        if (defaultOrg) {
          setCurrentOrganization(defaultOrg);
        } else {
          // If no default organization, select the first one
          setCurrentOrganization(orgs[0]);
        }
      }
    } catch (error: unknown) {
      logger.error('Error fetching organizations:', error as Error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, user]);

  // Switch to a different organization
  const switchOrganization = (orgId: string) => {
    const org = organizations.find((o) => o.id === orgId);
    if (org) {
      setCurrentOrganization(org);
      // Store current organization in localStorage for persistence
      localStorage.setItem('current_organization_id', orgId);
    }
  };

  // Refresh organizations data
  const refreshOrganizations = async () => {
    await fetchOrganizations();
  };

  // Load current organization from localStorage on mount
  useEffect(() => {
    if (isAuthenticated && user) {
      const savedOrgId = localStorage.getItem('current_organization_id');
      if (savedOrgId && organizations.length > 0) {
        const savedOrg = organizations.find((org) => org.id === savedOrgId);
        if (savedOrg) {
          setCurrentOrganization(savedOrg);
        }
      }
    }
  }, [organizations, isAuthenticated, user]);

  // Fetch organizations when user authentication changes
  useEffect(() => {
    if (isAuthenticated && user) {
      fetchOrganizations();
    } else {
      setOrganizations([]);
      setCurrentOrganization(null);
      setLoading(false);
    }
  }, [isAuthenticated, user, fetchOrganizations]);

  const value: OrganizationContextType = {
    currentOrganization,
    organizations,
    setCurrentOrganization,
    switchOrganization,
    refreshOrganizations,
    loading,
    error,
  };

  return (
    <OrganizationContext.Provider value={value}>
      {children}
    </OrganizationContext.Provider>
  );
}

export function useOrganization() {
  const context = useContext(OrganizationContext);
  if (context === undefined) {
    throw new Error(
      'useOrganization must be used within an OrganizationProvider'
    );
  }
  return context;
}
