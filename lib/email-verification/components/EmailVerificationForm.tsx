/**
 * Email Verification Form Component
 *
 * React component for email verification form
 */

'use client';

import React, { useState } from 'react';
import {
  EmailVerificationFormProps,
  EmailVerificationResponse,
} from '../types';
import { useEmailVerification } from '../useEmailVerification';
import { EmailVerificationButton } from './EmailVerificationButton';
import { EmailVerificationStatus } from './EmailVerificationStatus';
import { EmailVerificationAlert } from './EmailVerificationStatus';

/**
 * Email Verification Form Component
 */
export function EmailVerificationForm({
  onSuccess,
  onError,
  className = '',
  showEmailInput = true,
  defaultEmail = '',
}: EmailVerificationFormProps) {
  const [email, setEmail] = useState(defaultEmail);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const { sendVerification, isLoading, error, isVerified, isPending } =
    useEmailVerification({
      onSuccess: (response) => {
        setIsSubmitted(true);
        onSuccess?.(response);
      },
      onError,
    });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email.trim()) {
      onError?.('Please enter your email address');
      return;
    }

    await sendVerification(email.trim());
  };

  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setEmail(e.target.value);
  };

  if (isSubmitted && (isVerified || isPending)) {
    return (
      <div className={`space-y-4 ${className}`}>
        <EmailVerificationStatus email={email} showResendButton={true} />

        {isPending && (
          <EmailVerificationAlert
            email={email}
            onResend={() => setIsSubmitted(false)}
          />
        )}
      </div>
    );
  }

  return (
    <div className={`space-y-4 ${className}`}>
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          Verify Your Email Address
        </h2>
        <p className="text-gray-600">
          We'll send you a verification link to confirm your email address.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {showEmailInput && (
          <div>
            <label
              htmlFor="email"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Email Address
            </label>
            <input
              type="email"
              id="email"
              value={email}
              onChange={handleEmailChange}
              placeholder="Enter your email address"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
              disabled={isLoading}
            />
          </div>
        )}

        <EmailVerificationButton
          email={email}
          onSuccess={onSuccess}
          onError={onError}
          loading={isLoading}
          disabled={!email.trim() || isLoading}
          className="w-full"
          size="lg"
        >
          {isLoading ? 'Sending...' : 'Send Verification Email'}
        </EmailVerificationButton>

        {error && (
          <div className="p-3 bg-red-100 border border-red-300 rounded-lg text-red-700 text-sm">
            {error}
          </div>
        )}
      </form>

      <div className="text-center text-sm text-gray-500">
        <p>
          Didn't receive the email? Check your spam folder or{' '}
          <button
            type="button"
            onClick={() => setIsSubmitted(false)}
            className="text-blue-600 hover:text-blue-800 underline"
          >
            try again
          </button>
        </p>
      </div>
    </div>
  );
}

/**
 * Email Verification Page Component
 */
export function EmailVerificationPage({
  email,
  userId,
  onSuccess,
  onError,
  className = '',
}: {
  email: string;
  userId?: string;
  onSuccess?: (response: EmailVerificationResponse) => void;
  onError?: (error: string) => void;
  className?: string;
}) {
  return (
    <div
      className={`min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8 ${className}`}
    >
      <div className="max-w-md w-full space-y-8">
        <div className="bg-white py-8 px-6 shadow rounded-lg">
          <EmailVerificationForm
            defaultEmail={email}
            showEmailInput={false}
            onSuccess={onSuccess}
            onError={onError}
          />
        </div>
      </div>
    </div>
  );
}

/**
 * Email Verification Modal Component
 */
export function EmailVerificationModal({
  isOpen,
  onClose,
  email,
  userId,
  onSuccess,
  onError,
  className = '',
}: {
  isOpen: boolean;
  onClose: () => void;
  email: string;
  userId?: string;
  onSuccess?: (response: EmailVerificationResponse) => void;
  onError?: (error: string) => void;
  className?: string;
}) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        {/* Background overlay */}
        <div
          className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity"
          onClick={onClose}
        ></div>

        {/* Modal panel */}
        <div
          className={`inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full ${className}`}
        >
          <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
            <div className="sm:flex sm:items-start">
              <div className="mx-auto flex-shrink-0 flex items-center justify-center h-12 w-12 rounded-full bg-blue-100 sm:mx-0 sm:h-10 sm:w-10">
                <svg
                  className="h-6 w-6 text-blue-600"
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
              </div>
              <div className="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left flex-1">
                <h3 className="text-lg leading-6 font-medium text-gray-900 mb-2">
                  Verify Your Email Address
                </h3>
                <div className="mt-2">
                  <EmailVerificationForm
                    defaultEmail={email}
                    showEmailInput={false}
                    onSuccess={onSuccess}
                    onError={onError}
                  />
                </div>
              </div>
            </div>
          </div>
          <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
            <button
              type="button"
              onClick={onClose}
              className="w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Email Verification Guard Component
 */
export function EmailVerificationGuard({
  email,
  userId,
  children,
  fallback,
  onVerified,
  className = '',
}: {
  email: string;
  userId?: string;
  children: React.ReactNode;
  fallback?: React.ReactNode;
  onVerified?: () => void;
  className?: string;
}) {
  const { checkStatus, isLoading, isVerified, isPending } =
    useEmailVerificationSimple(email);

  React.useEffect(() => {
    checkStatus(userId);
  }, [checkStatus, userId]);

  React.useEffect(() => {
    if (isVerified) {
      onVerified?.();
    }
  }, [isVerified, onVerified]);

  if (isLoading) {
    return (
      <div className={`flex items-center justify-center p-8 ${className}`}>
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (isVerified) {
    return <>{children}</>;
  }

  if (fallback) {
    return <>{fallback}</>;
  }

  return (
    <div className={className}>
      <EmailVerificationAlert email={email} userId={userId} />
    </div>
  );
}
