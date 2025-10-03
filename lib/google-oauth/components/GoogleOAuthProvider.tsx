/**
 * Google OAuth Provider Component
 *
 * Context provider for Google OAuth state management
 */

'use client';

import React, { createContext, useContext, ReactNode } from 'react';
import {
  GoogleOAuthConfig,
  GoogleOAuthState,
  GoogleOAuthResponse,
  GoogleOAuthError,
} from '../types';
import { useGoogleOAuth } from '../useGoogleOAuth';

interface GoogleOAuthContextType extends GoogleOAuthState {
  login: () => Promise<GoogleOAuthResponse>;
  logout: () => void;
  clearError: () => void;
  config: GoogleOAuthConfig;
  isConfigured: boolean;
  isGoogleAPILoaded: boolean;
}

const GoogleOAuthContext = createContext<GoogleOAuthContextType | null>(null);

interface GoogleOAuthProviderProps {
  config: GoogleOAuthConfig;
  children: ReactNode;
  onSuccess?: (response: GoogleOAuthResponse) => void;
  onError?: (error: GoogleOAuthError) => void;
  onLoading?: (loading: boolean) => void;
  autoLoad?: boolean;
  enableDebug?: boolean;
}

/**
 * Google OAuth Provider Component
 */
export function GoogleOAuthProvider({
  config,
  children,
  onSuccess,
  onError,
  onLoading,
  autoLoad = true,
  enableDebug = false,
}: GoogleOAuthProviderProps) {
  const googleOAuth = useGoogleOAuth({
    config,
    onSuccess,
    onError,
    onLoading,
    autoLoad,
    enableDebug,
  });

  return (
    <GoogleOAuthContext.Provider value={googleOAuth}>
      {children}
    </GoogleOAuthContext.Provider>
  );
}

/**
 * Hook to use Google OAuth context
 */
export function useGoogleOAuthContext(): GoogleOAuthContextType {
  const context = useContext(GoogleOAuthContext);

  if (!context) {
    throw new Error(
      'useGoogleOAuthContext must be used within a GoogleOAuthProvider'
    );
  }

  return context;
}

/**
 * Higher-order component for Google OAuth
 */
export function withGoogleOAuth<P extends object>(
  Component: React.ComponentType<P>,
  config: GoogleOAuthConfig
) {
  return function WrappedComponent(props: P) {
    return (
      <GoogleOAuthProvider config={config}>
        <Component {...props} />
      </GoogleOAuthProvider>
    );
  };
}

/**
 * Google OAuth Guard Component
 *
 * Renders children only if user is authenticated
 */
interface GoogleOAuthGuardProps {
  children: ReactNode;
  fallback?: ReactNode;
  requireAuth?: boolean;
}

export function GoogleOAuthGuard({
  children,
  fallback = null,
  requireAuth = true,
}: GoogleOAuthGuardProps) {
  const { isAuthenticated, isLoading } = useGoogleOAuthContext();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-4">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (requireAuth && !isAuthenticated) {
    return <>{fallback}</>;
  }

  if (!requireAuth && isAuthenticated) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
}

/**
 * Google OAuth Status Component
 *
 * Displays current authentication status
 */
export function GoogleOAuthStatus() {
  const { isAuthenticated, user, isLoading, error } = useGoogleOAuthContext();

  if (isLoading) {
    return (
      <div className="flex items-center space-x-2 text-gray-600">
        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
        <span>Loading...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center space-x-2 text-red-600">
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

  if (isAuthenticated && user) {
    return (
      <div className="flex items-center space-x-2 text-green-600">
        <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
          <path
            fillRule="evenodd"
            d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
            clipRule="evenodd"
          />
        </svg>
        <span>Signed in as {user.name}</span>
      </div>
    );
  }

  return (
    <div className="flex items-center space-x-2 text-gray-600">
      <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
        <path
          fillRule="evenodd"
          d="M10 18a8 8 0 100-16 8 8 0 000 16zm-1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z"
          clipRule="evenodd"
        />
      </svg>
      <span>Not signed in</span>
    </div>
  );
}
