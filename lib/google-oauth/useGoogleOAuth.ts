/**
 * Google OAuth React Hook
 *
 * Reusable React hook for Google OAuth authentication
 */

'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
import {
  GoogleOAuthConfig,
  GoogleOAuthResponse,
  GoogleOAuthError,
  GoogleOAuthState,
  GoogleOAuthHookOptions,
  GoogleUserInfo,
} from './types';
import { validateGoogleOAuthConfig } from './config';
import { logger } from '@/lib/logger';
import { Response } from 'next/server';

// Extend Window interface for Google API
declare global {
  interface Window {
    google?: {
      accounts: {
        oauth2: {
          initCodeClient: (config: any) => {
            requestCode: () => void;
          };
        };
      };
    };
  }
}

/**
 * Google OAuth React Hook
 *
 * @param options - Configuration and callback options
 * @returns Hook state and methods
 */
export function useGoogleOAuth(options: GoogleOAuthHookOptions) {
  const {
    config,
    onSuccess,
    onError,
    onLoading,
    autoLoad = true,
    enableDebug = false,
  } = options;

  // State management
  const [state, setState] = useState<GoogleOAuthState>({
    isLoading: false,
    error: null,
    user: null,
    isAuthenticated: false,
  });

  // Refs for cleanup
  const scriptRef = useRef<HTMLScriptElement | null>(null);
  const clientRef = useRef<any>(null);

  // Debug logging
  const debugLog = useCallback(
    (message: string, data?: any) => {
      if (enableDebug) {
        logger.info(`[GoogleOAuth] ${message}`, data);
      }
    },
    [enableDebug]
  );

  // Validate configuration
  const configValidation = validateGoogleOAuthConfig(config);
  if (!configValidation.isValid) {
    debugLog('Configuration validation failed', configValidation.errors);
  }

  // Load Google API script
  const loadGoogleAPI = useCallback((): Promise<void> => {
    return new Promise((resolve, reject) => {
      // Check if already loaded
      if (window.google?.accounts?.oauth2) {
        debugLog('Google API already loaded');
        resolve();
        return;
      }

      // Check if script already exists
      if (scriptRef.current) {
        scriptRef.current.onload = () => resolve();
        scriptRef.current.onerror = () =>
          reject(new Error('Failed to load Google API'));
        return;
      }

      // Create and load script
      const script = document.createElement('script');
      script.src = 'https://accounts.google.com/gsi/client';
      script.async = true;
      script.defer = true;

      script.onload = () => {
        debugLog('Google API script loaded successfully');
        resolve();
      };

      script.onerror = () => {
        debugLog('Failed to load Google API script');
        reject(new Error('Failed to load Google API'));
      };

      document.head.appendChild(script);
      scriptRef.current = script;
    });
  }, [debugLog]);

  // Initialize Google OAuth client
  const initializeClient = useCallback(() => {
    if (!window.google?.accounts?.oauth2) {
      throw new Error('Google API not loaded');
    }

    try {
      clientRef.current = window.google.accounts.oauth2.initCodeClient({
        client_id: config.clientId,
        scope: config.scope?.join(' ') || 'email profile',
        ux_mode: config.uxMode || 'popup',
        redirect_uri: config.redirectUri || window.location.origin,
        callback: async (response: Response) => {
          try {
            debugLog('OAuth callback received', {
              code: response.code ? 'present' : 'missing',
            });

            setState((prev) => ({ ...prev, isLoading: true, error: null }));
            onLoading?.(true);

            // Send authorization code to backend
            const backendResponse = await fetch('/api/auth/google', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                code: response.code,
              }),
            });

            const data = await backendResponse.json();
            debugLog('Backend response', data);

            if (data.success) {
              const userInfo: GoogleUserInfo = {
                id: data.user.id,
                email: data.user.email,
                name: data.user.name,
                picture: data.user.picture,
                verified_email: !!data.user.emailVerified,
              };

              setState({
                isLoading: false,
                error: null,
                user: userInfo,
                isAuthenticated: true,
              });

              const oauthResponse: GoogleOAuthResponse = {
                success: true,
                user: userInfo,
                accessToken: data.accessToken,
                message: data.message,
              };

              onSuccess?.(oauthResponse);
            } else {
              const error = data.error || 'Google authentication failed';
              setState((prev) => ({
                ...prev,
                isLoading: false,
                error,
                isAuthenticated: false,
              }));

              const oauthError: GoogleOAuthError = {
                error: 'authentication_failed',
                error_description: error,
              };

              onError?.(oauthError);
            }
          } catch (err) {
            const errorMessage =
              (err as any)?.message || 'Google authentication failed';
            debugLog('OAuth callback error', err);

            setState((prev) => ({
              ...prev,
              isLoading: false,
              error: errorMessage,
              isAuthenticated: false,
            }));

            const oauthError: GoogleOAuthError = {
              error: 'callback_error',
              error_description: errorMessage,
            };

            onError?.(oauthError);
          } finally {
            onLoading?.(false);
          }
        },
      });

      debugLog('Google OAuth client initialized');
    } catch (error) {
      debugLog('Failed to initialize Google OAuth client', error);
      throw error;
    }
  }, [config, onSuccess, onError, onLoading, debugLog]);

  // Main login function
  const login = useCallback(async (): Promise<GoogleOAuthResponse> => {
    try {
      debugLog('Starting Google OAuth login');

      setState((prev) => ({ ...prev, isLoading: true, error: null }));
      onLoading?.(true);

      // Load Google API if not already loaded
      await loadGoogleAPI();

      // Initialize client if not already initialized
      if (!clientRef.current) {
        initializeClient();
      }

      // Request authorization code
      clientRef.current.requestCode();
      debugLog('Authorization code requested');

      return {
        success: true,
        message: 'Google authentication initiated',
      };
    } catch (error) {
      const errorMessage =
        (error as any)?.message || 'Google authentication failed';
      debugLog('Login error', error);

      setState((prev) => ({
        ...prev,
        isLoading: false,
        error: errorMessage,
        isAuthenticated: false,
      }));

      const oauthError: GoogleOAuthError = {
        error: 'login_failed',
        error_description: errorMessage,
      };

      onError?.(oauthError);
      onLoading?.(false);

      return {
        success: false,
        error: errorMessage,
      };
    }
  }, [loadGoogleAPI, initializeClient, onError, onLoading, debugLog]);

  // Logout function
  const logout = useCallback(() => {
    debugLog('Logging out user');

    setState({
      isLoading: false,
      error: null,
      user: null,
      isAuthenticated: false,
    });

    // Clear any stored tokens
    if (typeof window !== 'undefined') {
      localStorage.removeItem('auth_token');
      localStorage.removeItem('google_oauth_token');
    }
  }, [debugLog]);

  // Clear error function
  const clearError = useCallback(() => {
    setState((prev) => ({ ...prev, error: null }));
  }, []);

  // Auto-load Google API on mount
  useEffect(() => {
    if (autoLoad) {
      loadGoogleAPI().catch((error) => {
        debugLog('Auto-load failed', error);
        setState((prev) => ({
          ...prev,
          error: 'Failed to load Google API',
        }));
      });
    }

    // Cleanup on unmount
    return () => {
      if (scriptRef.current) {
        document.head.removeChild(scriptRef.current);
        scriptRef.current = null;
      }
    };
  }, [autoLoad, loadGoogleAPI, debugLog]);

  // Check for existing authentication on mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('access_token');
      if (token) {
        // You might want to validate the token here
        debugLog('Found existing auth token');
      }
    }
  }, [debugLog]);

  return {
    // State
    ...state,

    // Methods
    login,
    logout,
    clearError,

    // Configuration info
    config,
    configValidation,

    // Utility methods
    isConfigured: !!config.clientId,
    isGoogleAPILoaded: !!window.google?.accounts?.oauth2,
  };
}

/**
 * Simplified hook for basic usage
 */
export function useGoogleOAuthSimple(
  clientId: string,
  options?: Partial<GoogleOAuthHookOptions>
) {
  const config: GoogleOAuthConfig = {
    clientId,
    scope: ['email', 'profile'],
    uxMode: 'popup',
  };

  return useGoogleOAuth({
    config,
    ...options,
  });
}

/**
 * Hook for environment-based configuration
 */
export function useGoogleOAuthFromEnv(
  options?: Partial<GoogleOAuthHookOptions>
) {
  const config: GoogleOAuthConfig = {
    clientId: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || '',
    redirectUri:
      process.env.NEXT_PUBLIC_GOOGLE_REDIRECT_URI ||
      process.env.NEXT_PUBLIC_APP_URL,
    scope: ['email', 'profile'],
    uxMode: 'popup',
  };

  return useGoogleOAuth({
    config,
    ...options,
  });
}
