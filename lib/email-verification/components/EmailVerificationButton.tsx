/**
 * Email Verification Button Component
 *
 * React component for sending email verification
 */

'use client';

import React from 'react';
import {
  EmailVerificationButtonProps,
  EmailVerificationResponse,
} from '../types';
import { useEmailVerificationSimple } from '../useEmailVerification';

/**
 * Email Verification Button Component
 */
export function EmailVerificationButton({
  email,
  userId,
  onSuccess,
  onError,
  className = '',
  children,
  disabled = false,
  loading = false,
  variant = 'default',
  size = 'md',
}: EmailVerificationButtonProps) {
  const { sendVerification, isLoading, error, clearError } =
    useEmailVerificationSimple(email, {
      onSuccess,
      onError,
    });

  const handleClick = async () => {
    if (disabled || loading || isLoading) return;

    clearError();
    await sendVerification(userId);
  };

  const isDisabled = disabled || loading || isLoading;

  // Size classes
  const sizeClasses = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2 text-base',
    lg: 'px-6 py-3 text-lg',
  };

  // Variant classes
  const variantClasses = {
    default: 'bg-blue-600 text-white hover:bg-blue-700',
    outline:
      'bg-transparent border border-blue-600 text-blue-600 hover:bg-blue-50',
    ghost: 'bg-transparent text-blue-600 hover:bg-blue-50',
  };

  const baseClasses = `
    inline-flex items-center justify-center
    rounded-lg font-medium
    transition-colors duration-200
    focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2
    disabled:opacity-50 disabled:cursor-not-allowed
    ${sizeClasses[size]}
    ${variantClasses[variant]}
    ${className}
  `.trim();

  return (
    <div className="relative">
      <button
        type="button"
        onClick={handleClick}
        disabled={isDisabled}
        className={baseClasses}
      >
        {/* Loading Spinner */}
        {(loading || isLoading) && (
          <svg
            className="animate-spin h-4 w-4 mr-2"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            />
          </svg>
        )}

        {/* Email Icon */}
        {!(loading || isLoading) && (
          <svg
            className="h-4 w-4 mr-2"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
            />
          </svg>
        )}

        {/* Button Text */}
        {children ||
          (loading || isLoading ? 'Sending...' : 'Send Verification Email')}
      </button>

      {/* Error Display */}
      {error && (
        <div className="absolute top-full left-0 right-0 mt-1 p-2 bg-red-100 border border-red-300 rounded text-red-700 text-sm">
          {error}
        </div>
      )}
    </div>
  );
}

/**
 * Resend Verification Button Component
 */
export function ResendVerificationButton({
  email,
  userId,
  onSuccess,
  onError,
  className = '',
  children,
  disabled = false,
  loading = false,
  variant = 'outline',
  size = 'sm',
  cooldown = 0,
}: EmailVerificationButtonProps & { cooldown?: number }) {
  const {
    resendVerification,
    isLoading,
    error,
    clearError,
    canResend,
    formatTimeRemaining,
  } = useEmailVerificationSimple(email, {
    onSuccess,
    onError,
  });

  const handleClick = async () => {
    if (disabled || loading || isLoading || !canResend || cooldown > 0) return;

    clearError();
    await resendVerification(userId);
  };

  const isDisabled =
    disabled || loading || isLoading || !canResend || cooldown > 0;

  // Size classes
  const sizeClasses = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2 text-base',
    lg: 'px-6 py-3 text-lg',
  };

  // Variant classes
  const variantClasses = {
    default: 'bg-gray-600 text-white hover:bg-gray-700',
    outline:
      'bg-transparent border border-gray-300 text-gray-700 hover:bg-gray-50',
    ghost: 'bg-transparent text-gray-600 hover:bg-gray-50',
  };

  const baseClasses = `
    inline-flex items-center justify-center
    rounded-lg font-medium
    transition-colors duration-200
    focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2
    disabled:opacity-50 disabled:cursor-not-allowed
    ${sizeClasses[size]}
    ${variantClasses[variant]}
    ${className}
  `.trim();

  return (
    <div className="relative">
      <button
        type="button"
        onClick={handleClick}
        disabled={isDisabled}
        className={baseClasses}
      >
        {/* Loading Spinner */}
        {(loading || isLoading) && (
          <svg
            className="animate-spin h-4 w-4 mr-2"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            />
          </svg>
        )}

        {/* Refresh Icon */}
        {!(loading || isLoading) && (
          <svg
            className="h-4 w-4 mr-2"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
            />
          </svg>
        )}

        {/* Button Text */}
        {children ||
          (loading || isLoading
            ? 'Resending...'
            : cooldown > 0
              ? `Resend in ${formatTimeRemaining(cooldown)}`
              : 'Resend Verification Email')}
      </button>

      {/* Error Display */}
      {error && (
        <div className="absolute top-full left-0 right-0 mt-1 p-2 bg-red-100 border border-red-300 rounded text-red-700 text-sm">
          {error}
        </div>
      )}
    </div>
  );
}

/**
 * Verify Email Button Component (for manual verification)
 */
export function VerifyEmailButton({
  token,
  onSuccess,
  onError,
  className = '',
  children,
  disabled = false,
  loading = false,
  variant = 'default',
  size = 'md',
}: {
  token: string;
  onSuccess?: (response: EmailVerificationResponse) => void;
  onError?: (error: string) => void;
  className?: string;
  children?: React.ReactNode;
  disabled?: boolean;
  loading?: boolean;
  variant?: 'default' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
}) {
  const { verifyEmail, isLoading, error, clearError } =
    useEmailVerificationSimple('', {
      onSuccess,
      onError,
    });

  const handleClick = async () => {
    if (disabled || loading || isLoading || !token) return;

    clearError();
    await verifyEmail(token);
  };

  const isDisabled = disabled || loading || isLoading || !token;

  // Size classes
  const sizeClasses = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2 text-base',
    lg: 'px-6 py-3 text-lg',
  };

  // Variant classes
  const variantClasses = {
    default: 'bg-green-600 text-white hover:bg-green-700',
    outline:
      'bg-transparent border border-green-600 text-green-600 hover:bg-green-50',
    ghost: 'bg-transparent text-green-600 hover:bg-green-50',
  };

  const baseClasses = `
    inline-flex items-center justify-center
    rounded-lg font-medium
    transition-colors duration-200
    focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2
    disabled:opacity-50 disabled:cursor-not-allowed
    ${sizeClasses[size]}
    ${variantClasses[variant]}
    ${className}
  `.trim();

  return (
    <div className="relative">
      <button
        type="button"
        onClick={handleClick}
        disabled={isDisabled}
        className={baseClasses}
      >
        {/* Loading Spinner */}
        {(loading || isLoading) && (
          <svg
            className="animate-spin h-4 w-4 mr-2"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            />
          </svg>
        )}

        {/* Check Icon */}
        {!(loading || isLoading) && (
          <svg
            className="h-4 w-4 mr-2"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M5 13l4 4L19 7"
            />
          </svg>
        )}

        {/* Button Text */}
        {children || (loading || isLoading ? 'Verifying...' : 'Verify Email')}
      </button>

      {/* Error Display */}
      {error && (
        <div className="absolute top-full left-0 right-0 mt-1 p-2 bg-red-100 border border-red-300 rounded text-red-700 text-sm">
          {error}
        </div>
      )}
    </div>
  );
}
