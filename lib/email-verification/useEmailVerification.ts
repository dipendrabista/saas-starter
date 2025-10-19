/**
 * Email Verification React Hook
 *
 * React hook for email verification functionality
 */

'use client';

import { useState, useCallback, useEffect } from 'react';
import {
  EmailVerificationState,
  EmailVerificationResponse,
  EmailVerificationHookOptions,
  EmailVerificationRequest,
} from './types';
import { EmailVerificationUtils } from './utils';
import { logger } from '@/lib/logger';

/**
 * Email Verification React Hook
 *
 * @param options - Configuration and callback options
 * @returns Hook state and methods
 */
export function useEmailVerification(
  options: EmailVerificationHookOptions = {}
) {
  const {
    onSuccess,
    onError,
    onLoading,
    autoCheck = false,
    enableDebug = false,
  } = options;

  // State management
  const [state, setState] = useState<EmailVerificationState>({
    isLoading: false,
    error: null,
    isVerified: false,
    isPending: false,
    canResend: true,
    resendCooldown: 0,
  });

  // Debug logging
  const debugLog = useCallback(
    (message: string, data?: any) => {
      if (enableDebug) {
        logger.info(`[EmailVerification] ${message}`, data);
      }
    },
    [enableDebug]
  );

  // Send verification email
  const sendVerification = useCallback(
    async (
      email: string,
      userId?: string
    ): Promise<EmailVerificationResponse> => {
      try {
        debugLog('Sending verification email', { email, userId });

        setState((prev) => ({ ...prev, isLoading: true, error: null }));
        onLoading?.(true);

        const response = await fetch('/api/auth/verify-email', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            email,
            userId,
            resend: false,
          } as EmailVerificationRequest),
        });

        const data = await response.json();
        debugLog('Verification email response', data);

        if (data.success) {
          setState((prev) => ({
            ...prev,
            isLoading: false,
            error: null,
            isVerified: data.data?.isVerified || false,
            isPending: data.data?.isPending || true,
            canResend: data.data?.canResend || false,
            resendCooldown: data.data?.resendCooldown || 0,
            lastSentAt: new Date(),
          }));

          const verificationResponse: EmailVerificationResponse = {
            success: true,
            message: data.message,
            tokenId: data.data?.tokenId,
            expiresAt: data.data?.expiresAt
              ? new Date(data.data.expiresAt)
              : undefined,
            canResend: data.data?.canResend,
            resendCooldown: data.data?.resendCooldown,
          };

          onSuccess?.(verificationResponse);
          return verificationResponse;
        } else {
          const error = data.error || 'Failed to send verification email';
          setState((prev) => ({
            ...prev,
            isLoading: false,
            error,
            canResend: data.data?.canResend || false,
            resendCooldown: data.data?.resendCooldown || 0,
          }));

          onError?.(error);
          return {
            success: false,
            error,
            canResend: data.data?.canResend,
            resendCooldown: data.data?.resendCooldown,
          };
        }
      } catch (err) {
        const errorMessage =
          (err as any)?.message || 'Failed to send verification email';
        debugLog('Send verification error', err);

        setState((prev) => ({
          ...prev,
          isLoading: false,
          error: errorMessage,
        }));

        onError?.(errorMessage);
        return {
          success: false,
          error: errorMessage,
        };
      } finally {
        onLoading?.(false);
      }
    },
    [onSuccess, onError, onLoading, debugLog]
  );

  // Resend verification email
  const resendVerification = useCallback(
    async (
      email: string,
      userId?: string
    ): Promise<EmailVerificationResponse> => {
      try {
        debugLog('Resending verification email', { email, userId });

        setState((prev) => ({ ...prev, isLoading: true, error: null }));
        onLoading?.(true);

        const response = await fetch('/api/auth/verify-email', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            email,
            userId,
            resend: true,
          } as EmailVerificationRequest),
        });

        const data = await response.json();
        debugLog('Resend verification response', data);

        if (data.success) {
          setState((prev) => ({
            ...prev,
            isLoading: false,
            error: null,
            isVerified: data.data?.isVerified || false,
            isPending: data.data?.isPending || true,
            canResend: data.data?.canResend || false,
            resendCooldown: data.data?.resendCooldown || 0,
            lastSentAt: new Date(),
          }));

          const verificationResponse: EmailVerificationResponse = {
            success: true,
            message: data.message,
            tokenId: data.data?.tokenId,
            expiresAt: data.data?.expiresAt
              ? new Date(data.data.expiresAt)
              : undefined,
            canResend: data.data?.canResend,
            resendCooldown: data.data?.resendCooldown,
          };

          onSuccess?.(verificationResponse);
          return verificationResponse;
        } else {
          const error = data.error || 'Failed to resend verification email';
          setState((prev) => ({
            ...prev,
            isLoading: false,
            error,
            canResend: data.data?.canResend || false,
            resendCooldown: data.data?.resendCooldown || 0,
          }));

          onError?.(error);
          return {
            success: false,
            error,
            canResend: data.data?.canResend,
            resendCooldown: data.data?.resendCooldown,
          };
        }
      } catch (err) {
        const errorMessage =
          (err as any)?.message || 'Failed to resend verification email';
        debugLog('Resend verification error', err);

        setState((prev) => ({
          ...prev,
          isLoading: false,
          error: errorMessage,
        }));

        onError?.(errorMessage);
        return {
          success: false,
          error: errorMessage,
        };
      } finally {
        onLoading?.(false);
      }
    },
    [onSuccess, onError, onLoading, debugLog]
  );

  // Check verification status
  const checkStatus = useCallback(
    async (
      email?: string,
      userId?: string
    ): Promise<EmailVerificationResponse> => {
      try {
        debugLog('Checking verification status', { email, userId });

        setState((prev) => ({ ...prev, isLoading: true, error: null }));
        onLoading?.(true);

        const params = new URLSearchParams();
        if (email) params.append('email', email);
        if (userId) params.append('userId', userId);

        const response = await fetch(
          `/api/auth/verify-email/status?${params.toString()}`
        );
        const data = await response.json();
        debugLog('Status check response', data);

        if (data.success) {
          setState((prev) => ({
            ...prev,
            isLoading: false,
            error: null,
            isVerified: data.data?.isVerified || false,
            isPending: data.data?.isPending || false,
            canResend: !data.data?.isVerified && !data.data?.isPending,
          }));

          const verificationResponse: EmailVerificationResponse = {
            success: true,
            message: data.message,
            canResend: !data.data?.isVerified && !data.data?.isPending,
          };

          return verificationResponse;
        } else {
          const error = data.error || 'Failed to check verification status';
          setState((prev) => ({
            ...prev,
            isLoading: false,
            error,
          }));

          onError?.(error);
          return {
            success: false,
            error,
          };
        }
      } catch (err) {
        const errorMessage =
          (err as any)?.message || 'Failed to check verification status';
        debugLog('Status check error', err);

        setState((prev) => ({
          ...prev,
          isLoading: false,
          error: errorMessage,
        }));

        onError?.(errorMessage);
        return {
          success: false,
          error: errorMessage,
        };
      } finally {
        onLoading?.(false);
      }
    },
    [onError, onLoading, debugLog]
  );

  // Verify email with token
  const verifyEmail = useCallback(
    async (token: string): Promise<EmailVerificationResponse> => {
      try {
        debugLog('Verifying email with token', {
          token: EmailVerificationUtils.hashForLogging(token),
        });

        setState((prev) => ({ ...prev, isLoading: true, error: null }));
        onLoading?.(true);

        const response = await fetch(
          `/api/auth/verify-email/verify?token=${encodeURIComponent(token)}`
        );
        const data = await response.json();
        debugLog('Email verification response', data);

        if (data.success) {
          setState((prev) => ({
            ...prev,
            isLoading: false,
            error: null,
            isVerified: data.data?.isVerified || true,
            isPending: false,
            canResend: false,
          }));

          const verificationResponse: EmailVerificationResponse = {
            success: true,
            message: data.message,
          };

          onSuccess?.(verificationResponse);
          return verificationResponse;
        } else {
          const error = data.error || 'Email verification failed';
          setState((prev) => ({
            ...prev,
            isLoading: false,
            error,
          }));

          onError?.(error);
          return {
            success: false,
            error,
          };
        }
      } catch (err) {
        const errorMessage =
          (err as any)?.message || 'Email verification failed';
        debugLog('Email verification error', err);

        setState((prev) => ({
          ...prev,
          isLoading: false,
          error: errorMessage,
        }));

        onError?.(errorMessage);
        return {
          success: false,
          error: errorMessage,
        };
      } finally {
        onLoading?.(false);
      }
    },
    [onSuccess, onError, onLoading, debugLog]
  );

  // Clear error
  const clearError = useCallback(() => {
    setState((prev) => ({ ...prev, error: null }));
  }, []);

  // Reset state
  const reset = useCallback(() => {
    setState({
      isLoading: false,
      error: null,
      isVerified: false,
      isPending: false,
      canResend: true,
      resendCooldown: 0,
    });
  }, []);

  // Auto-check verification status on mount
  useEffect(() => {
    if (autoCheck) {
      // You can implement auto-check logic here
      // For example, check if there's a stored email/userId to check
      debugLog('Auto-checking verification status');
    }
  }, [autoCheck, debugLog]);

  // Countdown timer for resend cooldown
  useEffect(() => {
    if (state.resendCooldown > 0) {
      const timer = setInterval(() => {
        setState((prev) => ({
          ...prev,
          resendCooldown: Math.max(0, prev.resendCooldown - 1),
          canResend: Math.max(0, prev.resendCooldown - 1) === 0,
        }));
      }, 1000);

      return () => clearInterval(timer);
    }
  }, [state.resendCooldown]);

  return {
    // State
    ...state,

    // Methods
    sendVerification,
    resendVerification,
    checkStatus,
    verifyEmail,
    clearError,
    reset,

    // Utility methods
    formatTimeRemaining: EmailVerificationUtils.formatTimeRemaining,
  };
}

/**
 * Simplified hook for basic email verification
 */
export function useEmailVerificationSimple(
  email: string,
  options?: Partial<EmailVerificationHookOptions>
) {
  const emailVerification = useEmailVerification(options);

  const sendVerificationForEmail = useCallback(
    (userId?: string) => emailVerification.sendVerification(email, userId),
    [emailVerification, email]
  );

  const resendVerificationForEmail = useCallback(
    (userId?: string) => emailVerification.resendVerification(email, userId),
    [emailVerification, email]
  );

  const checkStatusForEmail = useCallback(
    (userId?: string) => emailVerification.checkStatus(email, userId),
    [emailVerification, email]
  );

  return {
    ...emailVerification,
    sendVerification: sendVerificationForEmail,
    resendVerification: resendVerificationForEmail,
    checkStatus: checkStatusForEmail,
  };
}

/**
 * Hook for email verification with URL token
 */
export function useEmailVerificationFromUrl(
  options?: Partial<EmailVerificationHookOptions>
) {
  const emailVerification = useEmailVerification(options);

  // Auto-verify if token is present in URL
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const urlParams = new URLSearchParams(window.location.search);
      const token = urlParams.get('token');

      if (token) {
        debugLog('Token found in URL, auto-verifying', {
          token: EmailVerificationUtils.hashForLogging(token),
        });
        emailVerification.verifyEmail(token);
      }
    }
  }, []);

  return emailVerification;
}
