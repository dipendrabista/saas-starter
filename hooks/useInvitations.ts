/**
 * Invitations Hook
 * 
 * React hook for managing user invitations.
 * Provides invitation management functions and state.
 */

'use client';

import { useState, useEffect, useCallback } from 'react';
import { UserInvitation, InvitationStats } from '@/lib/invitation/types';
import { logger } from '@/lib/logger';

interface UseInvitationsReturn {
  invitations: UserInvitation[];
  stats: InvitationStats | null;
  isLoading: boolean;
  error: string | null;
  createInvitation: (data: { email: string; role: string }) => Promise<boolean>;
  cancelInvitation: (invitationId: string) => Promise<boolean>;
  resendInvitation: (invitationId: string) => Promise<boolean>;
  refreshInvitations: () => Promise<void>;
}

export function useInvitations(): UseInvitationsReturn {
  const [invitations, setInvitations] = useState<UserInvitation[]>([]);
  const [stats, setStats] = useState<InvitationStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchInvitations = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      const response = await fetch('/api/invitations');
      if (!response.ok) {
        throw new Error('Failed to fetch invitations');
      }

      const data = await response.json();
      setInvitations(data.invitations);
      
      // Calculate stats from invitations
      const calculatedStats: InvitationStats = {
        totalInvitations: data.invitations.length,
        pendingInvitations: data.invitations.filter((inv: UserInvitation) => !inv.isAccepted && new Date(inv.expiresAt) > new Date()).length,
        acceptedInvitations: data.invitations.filter((inv: UserInvitation) => inv.isAccepted).length,
        expiredInvitations: data.invitations.filter((inv: UserInvitation) => !inv.isAccepted && new Date(inv.expiresAt) <= new Date()).length,
        recentInvitations: data.invitations.slice(0, 5),
      };
      setStats(calculatedStats);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
      logger.error('Error fetching invitations:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const createInvitation = useCallback(async (data: { email: string; role: string }): Promise<boolean> => {
    try {
      setError(null);

      const response = await fetch('/api/invitations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to create invitation');
      }

      await fetchInvitations(); // Refresh the list
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
      logger.error('Error creating invitation:', err);
      return false;
    }
  }, [fetchInvitations]);

  const cancelInvitation = useCallback(async (invitationId: string): Promise<boolean> => {
    try {
      setError(null);

      const response = await fetch(`/api/invitations/${invitationId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Failed to cancel invitation');
      }

      await fetchInvitations(); // Refresh the list
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
      logger.error('Error canceling invitation:', err);
      return false;
    }
  }, [fetchInvitations]);

  const resendInvitation = useCallback(async (invitationId: string): Promise<boolean> => {
    try {
      setError(null);

      const response = await fetch(`/api/invitations/${invitationId}/resend`, {
        method: 'POST',
      });

      if (!response.ok) {
        throw new Error('Failed to resend invitation');
      }

      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
      logger.error('Error resending invitation:', err);
      return false;
    }
  }, []);

  const refreshInvitations = useCallback(async () => {
    await fetchInvitations();
  }, [fetchInvitations]);

  useEffect(() => {
    fetchInvitations();
  }, [fetchInvitations]);

  return {
    invitations,
    stats,
    isLoading,
    error,
    createInvitation,
    cancelInvitation,
    resendInvitation,
    refreshInvitations,
  };
}
