/**
 * Google OAuth Button Component
 *
 * Reusable React component for Google OAuth authentication
 */

'use client';

import React from 'react';
import {
  GoogleOAuthButtonProps,
  GoogleOAuthResponse,
  GoogleOAuthError,
} from '../types';
import { useGoogleOAuth } from '../useGoogleOAuth';

/**
 * Google OAuth Button Component
 */
export function GoogleOAuthButton({
  config,
  onSuccess,
  onError,
  className = '',
  children,
  disabled = false,
  loading = false,
  variant = 'default',
  size = 'md',
}: GoogleOAuthButtonProps) {
  const { login, isLoading, error, clearError } = useGoogleOAuth({
    config,
    onSuccess,
    onError,
  });

  const handleClick = async () => {
    if (disabled || loading || isLoading) return;

    clearError();
    await login();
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
    default: 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-50',
    outline:
      'bg-transparent border border-gray-300 text-gray-700 hover:bg-gray-50',
    ghost: 'bg-transparent border-none text-gray-700 hover:bg-gray-100',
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
    <button
      type="button"
      onClick={handleClick}
      disabled={isDisabled}
      className={baseClasses}
    >
      {/* Google Icon */}
      <svg className="h-4 w-4 mr-2" viewBox="0 0 24 24">
        <path
          fill="currentColor"
          d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
        />
        <path
          fill="currentColor"
          d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
        />
        <path
          fill="currentColor"
          d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
        />
        <path
          fill="currentColor"
          d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
        />
      </svg>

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

      {/* Button Text */}
      {children ||
        (loading || isLoading ? 'Signing in...' : 'Continue with Google')}

      {/* Error Display */}
      {error && (
        <div className="absolute top-full left-0 right-0 mt-1 p-2 bg-red-100 border border-red-300 rounded text-red-700 text-sm">
          {error}
        </div>
      )}
    </button>
  );
}

/**
 * Simplified Google OAuth Button with environment configuration
 */
export function GoogleOAuthButtonSimple({
  onSuccess,
  onError,
  ...props
}: Omit<GoogleOAuthButtonProps, 'config'>) {
  const config = {
    clientId: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || '',
    redirectUri:
      process.env.NEXT_PUBLIC_GOOGLE_REDIRECT_URI ||
      process.env.NEXT_PUBLIC_APP_URL,
    scope: ['email', 'profile'],
    uxMode: 'popup' as const,
  };

  return (
    <GoogleOAuthButton
      config={config}
      onSuccess={onSuccess}
      onError={onError}
      {...props}
    />
  );
}

/**
 * Google OAuth Button with custom styling
 */
export function GoogleOAuthButtonStyled({
  className = '',
  ...props
}: GoogleOAuthButtonProps) {
  const customClassName = `
    bg-white hover:bg-gray-50
    border border-gray-300
    text-gray-700 font-medium
    rounded-lg px-4 py-2
    flex items-center justify-center
    transition-all duration-200
    shadow-sm hover:shadow-md
    focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2
    ${className}
  `.trim();

  return <GoogleOAuthButton className={customClassName} {...props} />;
}
