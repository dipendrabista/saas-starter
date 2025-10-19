/**
 * Email Hook
 * 
 * React hook for managing email operations.
 * Provides email sending functions and state.
 */

'use client';

import { useState, useCallback } from 'react';
import { EmailTemplate } from '@/lib/email/types';
import { logger } from '@/lib/logger';

interface UseEmailReturn {
  isLoading: boolean;
  error: string | null;
  sendEmail: (template: EmailTemplate, to: string, data: any) => Promise<boolean>;
  sendWelcomeEmail: (to: string, data: { name: string; loginUrl: string }) => Promise<boolean>;
  sendPasswordResetEmail: (to: string, data: { name: string; resetUrl: string }) => Promise<boolean>;
  sendUserInvitationEmail: (to: string, data: { name: string; inviterName: string; invitationUrl: string; role: string }) => Promise<boolean>;
}

export function useEmail(): UseEmailReturn {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const sendEmail = useCallback(async (template: EmailTemplate, to: string, data: any): Promise<boolean> => {
    try {
      setIsLoading(true);
      setError(null);

      const response = await fetch('/api/email/send', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          template,
          to,
          data,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to send email');
      }

      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
      logger.error('Error sending email:', err);
      return false;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const sendWelcomeEmail = useCallback(async (to: string, data: { name: string; loginUrl: string }): Promise<boolean> => {
    return sendEmail('welcome', to, data);
  }, [sendEmail]);

  const sendPasswordResetEmail = useCallback(async (to: string, data: { name: string; resetUrl: string }): Promise<boolean> => {
    return sendEmail('password-reset', to, data);
  }, [sendEmail]);

  const sendUserInvitationEmail = useCallback(async (to: string, data: { name: string; inviterName: string; invitationUrl: string; role: string }): Promise<boolean> => {
    return sendEmail('user-invitation', to, data);
  }, [sendEmail]);

  return {
    isLoading,
    error,
    sendEmail,
    sendWelcomeEmail,
    sendPasswordResetEmail,
    sendUserInvitationEmail,
  };
}
