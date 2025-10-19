/**
 * Email Verification Provider Component
 *
 * React context provider for email verification
 */

'use client';

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from 'react';
import {
  EmailVerificationContextType,
  EmailVerificationResponse,
  EmailVerificationStatus as Status,
} from '../types';
import { useEmailVerification } from '../useEmailVerification';
import { logger } from '@/lib/logger';

// Create context
const EmailVerificationContext = createContext<
  EmailVerificationContextType | undefined
>(undefined);

/**
 * Email Verification Provider Props
 */
export interface EmailVerificationProviderProps {
  children: ReactNode;
  defaultEmail?: string;
  defaultUserId?: string;
  onStatusChange?: (status: Status) => void;
  onVerificationSuccess?: (response: EmailVerificationResponse) => void;
  onVerificationError?: (error: string) => void;
  autoCheckStatus?: boolean;
  checkInterval?: number;
  className?: string;
}

/**
 * Email Verification Provider Component
 */
export function EmailVerificationProvider({
  children,
  defaultEmail = '',
  defaultUserId,
  onStatusChange,
  onVerificationSuccess,
  onVerificationError,
  autoCheckStatus = true,
  checkInterval = 30000, // 30 seconds
  className = '',
}: EmailVerificationProviderProps) {
  const [email, setEmail] = useState(defaultEmail);
  const [userId, setUserId] = useState(defaultUserId);
  const [status, setStatus] = useState<Status>('idle');
  const [lastChecked, setLastChecked] = useState<Date | null>(null);
  const [isAutoChecking, setIsAutoChecking] = useState(false);

  const {
    sendVerification,
    checkStatus,
    verifyToken,
    isLoading,
    error,
    isVerified,
    isPending,
  } = useEmailVerification({
    onSuccess: (response) => {
      setStatus('verified');
      onVerificationSuccess?.(response);
      onStatusChange?.('verified');
    },
    onError: (error) => {
      setStatus('error');
      onVerificationError?.(error);
      onStatusChange?.('error');
    },
  });

  // Auto-check status
  useEffect(() => {
    if (!autoCheckStatus || !email || isVerified) return;

    const interval = setInterval(async () => {
      if (isAutoChecking) return;

      setIsAutoChecking(true);
      try {
        await checkStatus(userId);
        setLastChecked(new Date());
      } catch (error) {
        logger.error('Auto-check failed:', error as Error);
      } finally {
        setIsAutoChecking(false);
      }
    }, checkInterval);

    return () => clearInterval(interval);
  }, [
    autoCheckStatus,
    email,
    userId,
    isVerified,
    checkInterval,
    isAutoChecking,
    checkStatus,
  ]);

  // Update status based on verification state
  useEffect(() => {
    if (isVerified) {
      setStatus('verified');
    } else if (isPending) {
      setStatus('pending');
    } else if (error) {
      setStatus('error');
    } else if (email) {
      setStatus('pending');
    } else {
      setStatus('idle');
    }
  }, [isVerified, isPending, error, email]);

  const contextValue: EmailVerificationContextType = {
    // State
    email,
    userId,
    status,
    lastChecked,
    isAutoChecking,
    isLoading,
    error,
    isVerified,
    isPending,

    // Actions
    setEmail,
    setUserId,
    sendVerification: async (emailToVerify, userIdToVerify) => {
      const response = await sendVerification(emailToVerify, userIdToVerify);
      setEmail(emailToVerify);
      setUserId(userIdToVerify);
      return response;
    },
    checkStatus: async (userIdToCheck) => {
      const response = await checkStatus(userIdToCheck);
      setLastChecked(new Date());
      return response;
    },
    verifyToken: async (token, userIdToVerify) => {
      const response = await verifyToken(token, userIdToVerify);
      return response;
    },

    // Utilities
    reset: () => {
      setEmail('');
      setUserId(undefined);
      setStatus('idle');
      setLastChecked(null);
    },
    refresh: async () => {
      if (email) {
        await checkStatus(userId);
        setLastChecked(new Date());
      }
    },
  };

  return (
    <EmailVerificationContext.Provider value={contextValue}>
      <div className={className}>{children}</div>
    </EmailVerificationContext.Provider>
  );
}

/**
 * Hook to use email verification context
 */
export function useEmailVerificationContext(): EmailVerificationContextType {
  const context = useContext(EmailVerificationContext);
  if (!context) {
    throw new Error(
      'useEmailVerificationContext must be used within an EmailVerificationProvider'
    );
  }
  return context;
}

/**
 * Higher-order component for email verification
 */
export function withEmailVerification<P extends object>(
  Component: React.ComponentType<P>
): React.ComponentType<
  P & { emailVerification?: EmailVerificationContextType }
> {
  return function WrappedComponent(props) {
    const emailVerification = useEmailVerificationContext();
    return <Component {...props} emailVerification={emailVerification} />;
  };
}

/**
 * Email Verification Guard Component
 */
export function EmailVerificationGuard({
  children,
  fallback,
  onVerified,
  onPending,
  onError,
  className = '',
}: {
  children: React.ReactNode;
  fallback?: React.ReactNode;
  onVerified?: () => void;
  onPending?: () => void;
  onError?: () => void;
  className?: string;
}) {
  const { status, isVerified, isPending, error } =
    useEmailVerificationContext();

  useEffect(() => {
    if (isVerified) {
      onVerified?.();
    } else if (isPending) {
      onPending?.();
    } else if (error) {
      onError?.();
    }
  }, [isVerified, isPending, error, onVerified, onPending, onError]);

  if (isVerified) {
    return <>{children}</>;
  }

  if (fallback) {
    return <>{fallback}</>;
  }

  return (
    <div className={`p-4 text-center ${className}`}>
      <div className="text-gray-600">
        {status === 'pending' &&
          'Please verify your email address to continue.'}
        {status === 'error' && 'There was an error with email verification.'}
        {status === 'idle' && 'Email verification required.'}
      </div>
    </div>
  );
}

/**
 * Email Verification Status Component
 */
export function EmailVerificationStatus({
  showDetails = true,
  showActions = true,
  className = '',
}: {
  showDetails?: boolean;
  showActions?: boolean;
  className?: string;
}) {
  const {
    email,
    status,
    lastChecked,
    isAutoChecking,
    isLoading,
    error,
    isVerified,
    isPending,
    sendVerification,
    refresh,
  } = useEmailVerificationContext();

  const getStatusColor = () => {
    switch (status) {
      case 'verified':
        return 'text-green-600';
      case 'pending':
        return 'text-yellow-600';
      case 'error':
        return 'text-red-600';
      default:
        return 'text-gray-600';
    }
  };

  const getStatusText = () => {
    switch (status) {
      case 'verified':
        return 'Verified';
      case 'pending':
        return 'Pending';
      case 'error':
        return 'Error';
      default:
        return 'Not Started';
    }
  };

  const handleResend = async () => {
    if (email) {
      await sendVerification(email);
    }
  };

  const handleRefresh = async () => {
    await refresh();
  };

  return (
    <div className={`space-y-3 ${className}`}>
      {showDetails && (
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <span className={`text-sm font-medium ${getStatusColor()}`}>
              {getStatusText()}
            </span>
            {isAutoChecking && (
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
            )}
          </div>

          {lastChecked && (
            <span className="text-xs text-gray-500">
              Last checked: {lastChecked.toLocaleTimeString()}
            </span>
          )}
        </div>
      )}

      {email && (
        <div className="text-sm text-gray-600">
          Email: <span className="font-medium">{email}</span>
        </div>
      )}

      {error && (
        <div className="text-sm text-red-600 bg-red-50 p-2 rounded">
          {error}
        </div>
      )}

      {showActions && (
        <div className="flex space-x-2">
          {isPending && (
            <button
              onClick={handleResend}
              disabled={isLoading}
              className="px-3 py-1 text-sm bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
            >
              {isLoading ? 'Sending...' : 'Resend'}
            </button>
          )}

          <button
            onClick={handleRefresh}
            disabled={isLoading}
            className="px-3 py-1 text-sm bg-gray-600 text-white rounded hover:bg-gray-700 disabled:opacity-50"
          >
            {isLoading ? 'Checking...' : 'Refresh'}
          </button>
        </div>
      )}
    </div>
  );
}

/**
 * Email Verification Auto Check Component
 */
export function EmailVerificationAutoCheck({
  interval = 30000,
  onStatusChange,
  className = '',
}: {
  interval?: number;
  onStatusChange?: (status: Status) => void;
  className?: string;
}) {
  const { status, refresh, isAutoChecking } = useEmailVerificationContext();

  useEffect(() => {
    const intervalId = setInterval(async () => {
      if (!isAutoChecking) {
        await refresh();
        onStatusChange?.(status);
      }
    }, interval);

    return () => clearInterval(intervalId);
  }, [interval, refresh, isAutoChecking, status, onStatusChange]);

  if (!isAutoChecking) return null;

  return (
    <div
      className={`flex items-center space-x-2 text-sm text-gray-600 ${className}`}
    >
      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
      <span>Checking verification status...</span>
    </div>
  );
}
