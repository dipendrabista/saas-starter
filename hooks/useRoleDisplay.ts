/**
 * Hook to get display name for user role from RBAC system
 */

import { useState, useEffect } from 'react';
import { logger } from '@/lib/logger';

interface RoleDisplay {
  displayName: string;
  description: string | null;
  isLoading: boolean;
}

// Cache for role display names (in-memory cache)
const roleDisplayCache: Record<string, RoleDisplay> = {};

export function useRoleDisplay(roleSlug: string | undefined): RoleDisplay {
  const [roleDisplay, setRoleDisplay] = useState<RoleDisplay>({
    displayName: roleSlug || 'Unknown',
    description: null,
    isLoading: true,
  });

  useEffect(() => {
    if (!roleSlug) {
      setRoleDisplay({
        displayName: 'Unknown',
        description: null,
        isLoading: false,
      });
      return;
    }

    // Check cache first
    if (roleDisplayCache[roleSlug]) {
      setRoleDisplay({
        ...roleDisplayCache[roleSlug],
        isLoading: false,
      });
      return;
    }

    // Fetch role display name from RBAC
    const fetchRoleDisplay = async () => {
      try {
        const accessToken = localStorage.getItem('access_token');
        const headers: HeadersInit = {
          'Content-Type': 'application/json',
        };

        if (accessToken) {
          headers['Authorization'] = `Bearer ${accessToken}`;
        }

        const response = await fetch('/api/rbac/roles', {
          credentials: 'include',
          headers,
        });

        if (!response.ok) {
          throw new Error('Failed to fetch roles');
        }

        const data = await response.json();
        
        // Find role by slug (case-insensitive match)
        const role = data.data?.find(
          (r: any) => r.slug.toLowerCase() === roleSlug.toLowerCase()
        );

        if (role) {
          const displayData = {
            displayName: role.name,
            description: role.description,
          };
          
          // Cache the result
          roleDisplayCache[roleSlug] = displayData;
          
          setRoleDisplay({
            ...displayData,
            isLoading: false,
          });
        } else {
          // Fallback to slug if not found
          setRoleDisplay({
            displayName: roleSlug,
            description: null,
            isLoading: false,
          });
        }
      } catch (error) {
        logger.error('Error fetching role display:', error as Error);
        // Fallback to slug on error
        setRoleDisplay({
          displayName: roleSlug,
          description: null,
          isLoading: false,
        });
      }
    };

    fetchRoleDisplay();
  }, [roleSlug]);

  return roleDisplay;
}

// Utility function to clear cache (call when roles are updated)
export function clearRoleDisplayCache() {
  Object.keys(roleDisplayCache).forEach((key) => {
    delete roleDisplayCache[key];
  });
}

