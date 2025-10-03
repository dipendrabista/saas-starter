/**
 * Email Verification Status Component
 *
 * React component for displaying email verification status
 */

'use client';

import React, { useEffect } from 'react';
import { EmailVerificationStatusProps } from '../types';
import { useEmailVerificationSimple } from '../useEmailVerification';
import { ResendVerificationButton } from './EmailVerificationButton';

/**
 * Email Verification Status Component
 */
export function EmailVerificationStatus({
  email,
  userId,
  showResendButton = true,
  className = '',
}: EmailVerificationStatusProps) {
  const {
    checkStatus,
    isLoading,
    error,
    isVerified,
    isPending,
    canResend,
    resendCooldown,
    formatTimeRemaining,
  } = useEmailVerificationSimple(email);

  // Check status on mount
  useEffect(() => {
    checkStatus(userId);
  }, [checkStatus, userId]);

  if (isLoading) {
    return (
      <div className={`flex items-center space-x-2 text-gray-600 ${className}`}>
        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
        <span>Checking verification status...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`flex items-center space-x-2 text-red-600 ${className}`}>
        <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
          <path
            fillRule="evenodd"
            d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
            clipRule="evenodd"
          />
        </svg>
        <span>{error}</span>
      </div>
    );
  }

  if (isVerified) {
    return (
      <div
        className={`flex items-center space-x-2 text-green-600 ${className}`}
      >
        <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
          <path
            fillRule="evenodd"
            d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
            clipRule="evenodd"
          />
        </svg>
        <span>Email verified</span>
      </div>
    );
  }

  if (isPending) {
    return (
      <div className={`space-y-2 ${className}`}>
        <div className="flex items-center space-x-2 text-yellow-600">
          <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
            <path
              fillRule="evenodd"
              d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
              clipRule="evenodd"
            />
          </svg>
          <span>Verification email sent. Please check your inbox.</span>
        </div>

        {showResendButton && (
          <div className="flex items-center space-x-2">
            <ResendVerificationButton
              email={email}
              userId={userId}
              cooldown={resendCooldown}
              size="sm"
              variant="outline"
            />
            {resendCooldown > 0 && (
              <span className="text-sm text-gray-500">
                Resend available in {formatTimeRemaining(resendCooldown)}
              </span>
            )}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className={`flex items-center space-x-2 text-gray-600 ${className}`}>
      <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
        <path
          fillRule="evenodd"
          d="M10 18a8 8 0 100-16 8 8 0 000 16zm-1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z"
          clipRule="evenodd"
        />
      </svg>
      <span>Email not verified</span>
    </div>
  );
}

/**
 * Email Verification Alert Component
 */
export function EmailVerificationAlert({
  email,
  userId,
  onResend,
  className = '',
}: {
  email: string;
  userId?: string;
  onResend?: () => void;
  className?: string;
}) {
  const {
    checkStatus,
    isLoading,
    isVerified,
    isPending,
    canResend,
    resendCooldown,
    formatTimeRemaining,
  } = useEmailVerificationSimple(email);

  // Check status on mount
  useEffect(() => {
    checkStatus(userId);
  }, [checkStatus, userId]);

  if (isLoading || isVerified) {
    return null;
  }

  return (
    <div
      className={`bg-yellow-50 border border-yellow-200 rounded-lg p-4 ${className}`}
    >
      <div className="flex items-start">
        <div className="flex-shrink-0">
          <svg
            className="h-5 w-5 text-yellow-400"
            fill="currentColor"
            viewBox="0 0 20 20"
          >
            <path
              fillRule="evenodd"
              d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
              clipRule="evenodd"
            />
          </svg>
        </div>
        <div className="ml-3 flex-1">
          <h3 className="text-sm font-medium text-yellow-800">
            Email Verification Required
          </h3>
          <div className="mt-2 text-sm text-yellow-700">
            <p>
              {isPending
                ? "We've sent a verification email to your inbox. Please check your email and click the verification link to complete your registration."
                : 'Please verify your email address to access all features. Click the button below to send a verification email.'}
            </p>
          </div>
          <div className="mt-3">
            <div className="flex items-center space-x-2">
              <ResendVerificationButton
                email={email}
                userId={userId}
                cooldown={resendCooldown}
                size="sm"
                variant="outline"
                onSuccess={onResend}
              />
              {resendCooldown > 0 && (
                <span className="text-sm text-yellow-600">
                  Resend available in {formatTimeRemaining(resendCooldown)}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Email Verification Success Component
 */
export function EmailVerificationSuccess({
  className = '',
}: {
  className?: string;
}) {
  return (
    <div
      className={`bg-green-50 border border-green-200 rounded-lg p-4 ${className}`}
    >
      <div className="flex items-start">
        <div className="flex-shrink-0">
          <svg
            className="h-5 w-5 text-green-400"
            fill="currentColor"
            viewBox="0 0 20 20"
          >
            <path
              fillRule="evenodd"
              d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
              clipRule="evenodd"
            />
          </svg>
        </div>
        <div className="ml-3">
          <h3 className="text-sm font-medium text-green-800">
            Email Verified Successfully!
          </h3>
          <div className="mt-2 text-sm text-green-700">
            <p>
              Your email address has been verified. You can now access all
              features of the application.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Email Verification Error Component
 */
export function EmailVerificationError({
  error,
  onRetry,
  className = '',
}: {
  error: string;
  onRetry?: () => void;
  className?: string;
}) {
  return (
    <div
      className={`bg-red-50 border border-red-200 rounded-lg p-4 ${className}`}
    >
      <div className="flex items-start">
        <div className="flex-shrink-0">
          <svg
            className="h-5 w-5 text-red-400"
            fill="currentColor"
            viewBox="0 0 20 20"
          >
            <path
              fillRule="evenodd"
              d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
              clipRule="evenodd"
            />
          </svg>
        </div>
        <div className="ml-3 flex-1">
          <h3 className="text-sm font-medium text-red-800">
            Email Verification Failed
          </h3>
          <div className="mt-2 text-sm text-red-700">
            <p>{error}</p>
          </div>
          {onRetry && (
            <div className="mt-3">
              <button
                onClick={onRetry}
                className="text-sm font-medium text-red-800 hover:text-red-900 underline"
              >
                Try again
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
