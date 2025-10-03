/**
 * Email Verification Alert Component
 *
 * React component for email verification alerts
 */

'use client';

import React from 'react';
import {
  EmailVerificationAlertProps,
  EmailVerificationResponse,
} from '../types';
import { useEmailVerification } from '../useEmailVerification';
import { EmailVerificationButton } from './EmailVerificationButton';

/**
 * Email Verification Alert Component
 */
export function EmailVerificationAlert({
  email,
  userId,
  onResend,
  onSuccess,
  onError,
  className = '',
  variant = 'warning',
  showResendButton = true,
  showCloseButton = false,
  onClose,
}: EmailVerificationAlertProps) {
  const { sendVerification, isLoading, error } = useEmailVerification({
    onSuccess: (response) => {
      onSuccess?.(response);
      onResend?.();
    },
    onError,
  });

  const handleResend = async () => {
    if (!email) return;
    await sendVerification(email, userId);
  };

  const getAlertStyles = () => {
    switch (variant) {
      case 'error':
        return 'bg-red-100 border-red-300 text-red-800';
      case 'success':
        return 'bg-green-100 border-green-300 text-green-800';
      case 'info':
        return 'bg-blue-100 border-blue-300 text-blue-800';
      case 'warning':
      default:
        return 'bg-yellow-100 border-yellow-300 text-yellow-800';
    }
  };

  const getIcon = () => {
    switch (variant) {
      case 'error':
        return (
          <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
            <path
              fillRule="evenodd"
              d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
              clipRule="evenodd"
            />
          </svg>
        );
      case 'success':
        return (
          <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
            <path
              fillRule="evenodd"
              d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
              clipRule="evenodd"
            />
          </svg>
        );
      case 'info':
        return (
          <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
            <path
              fillRule="evenodd"
              d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
              clipRule="evenodd"
            />
          </svg>
        );
      case 'warning':
      default:
        return (
          <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
            <path
              fillRule="evenodd"
              d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
              clipRule="evenodd"
            />
          </svg>
        );
    }
  };

  return (
    <div className={`rounded-lg border p-4 ${getAlertStyles()} ${className}`}>
      <div className="flex">
        <div className="flex-shrink-0">{getIcon()}</div>
        <div className="ml-3 flex-1">
          <h3 className="text-sm font-medium">
            {variant === 'error' && 'Verification Failed'}
            {variant === 'success' && 'Verification Sent'}
            {variant === 'info' && 'Verification Required'}
            {variant === 'warning' && 'Email Verification Required'}
          </h3>
          <div className="mt-2 text-sm">
            {variant === 'error' && (
              <p>
                There was an error sending the verification email. Please try
                again.
              </p>
            )}
            {variant === 'success' && (
              <p>
                Verification email sent successfully to <strong>{email}</strong>
                . Please check your inbox and click the verification link.
              </p>
            )}
            {variant === 'info' && (
              <p>
                Please verify your email address to continue. We've sent a
                verification link to <strong>{email}</strong>.
              </p>
            )}
            {variant === 'warning' && (
              <p>
                Your email address <strong>{email}</strong> needs to be verified
                before you can continue. Please check your inbox and click the
                verification link.
              </p>
            )}
          </div>

          {error && <div className="mt-2 text-sm text-red-600">{error}</div>}

          {showResendButton && (
            <div className="mt-3">
              <EmailVerificationButton
                email={email}
                userId={userId}
                onSuccess={onSuccess}
                onError={onError}
                loading={isLoading}
                variant="outline"
                size="sm"
                onClick={handleResend}
              >
                {isLoading ? 'Sending...' : 'Resend Verification Email'}
              </EmailVerificationButton>
            </div>
          )}
        </div>

        {showCloseButton && onClose && (
          <div className="ml-auto pl-3">
            <div className="-mx-1.5 -my-1.5">
              <button
                type="button"
                onClick={onClose}
                className="inline-flex rounded-md p-1.5 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-yellow-50 focus:ring-yellow-600"
              >
                <span className="sr-only">Dismiss</span>
                <svg
                  className="h-5 w-5"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                >
                  <path
                    fillRule="evenodd"
                    d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                    clipRule="evenodd"
                  />
                </svg>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * Email Verification Success Alert
 */
export function EmailVerificationSuccessAlert({
  email,
  onClose,
  className = '',
}: {
  email: string;
  onClose?: () => void;
  className?: string;
}) {
  return (
    <EmailVerificationAlert
      email={email}
      variant="success"
      showResendButton={false}
      showCloseButton={!!onClose}
      onClose={onClose}
      className={className}
    />
  );
}

/**
 * Email Verification Error Alert
 */
export function EmailVerificationErrorAlert({
  email,
  userId,
  onResend,
  onClose,
  className = '',
}: {
  email: string;
  userId?: string;
  onResend?: () => void;
  onClose?: () => void;
  className?: string;
}) {
  return (
    <EmailVerificationAlert
      email={email}
      userId={userId}
      variant="error"
      showResendButton={true}
      showCloseButton={!!onClose}
      onResend={onResend}
      onClose={onClose}
      className={className}
    />
  );
}

/**
 * Email Verification Info Alert
 */
export function EmailVerificationInfoAlert({
  email,
  userId,
  onResend,
  onClose,
  className = '',
}: {
  email: string;
  userId?: string;
  onResend?: () => void;
  onClose?: () => void;
  className?: string;
}) {
  return (
    <EmailVerificationAlert
      email={email}
      userId={userId}
      variant="info"
      showResendButton={true}
      showCloseButton={!!onClose}
      onResend={onResend}
      onClose={onClose}
      className={className}
    />
  );
}

/**
 * Email Verification Warning Alert
 */
export function EmailVerificationWarningAlert({
  email,
  userId,
  onResend,
  onClose,
  className = '',
}: {
  email: string;
  userId?: string;
  onResend?: () => void;
  onClose?: () => void;
  className?: string;
}) {
  return (
    <EmailVerificationAlert
      email={email}
      userId={userId}
      variant="warning"
      showResendButton={true}
      showCloseButton={!!onClose}
      onResend={onResend}
      onClose={onClose}
      className={className}
    />
  );
}
