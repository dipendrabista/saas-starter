/**
 * Google OAuth Hook
 *
 * React hook for Google OAuth authentication
 */

'use client';

import { useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from './useAuth';
import { logger } from '@/lib/logger';
import { Response } from 'next/server';

interface GoogleAuthResponse {
  success: boolean;
  user?: unknown;
  accessToken?: string;
  error?: string;
  message?: string;
}

export function useGoogleAuth() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { setUser } = useAuth();
  const router = useRouter();

  const loginWithGoogle = useCallback(async (): Promise<GoogleAuthResponse> => {
    try {
      setIsLoading(true);
      setError(null);

      // Check if Google API is available
      if (typeof window === 'undefined' || !(window as any).google) {
        throw new Error('Google API not loaded');
      }

      // Initialize Google OAuth
      const client = (window as any).google.accounts.oauth2.initCodeClient({
        client_id: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || '',
        scope: 'email profile',
        ux_mode: 'popup',
        redirect_uri: 'http://localhost:3000/api/auth/google/callback', // Explicitly set redirect URI
        callback: async (response: Response) => {
          try {
            // Send the authorization code to our backend
            // Always use main domain redirect URI for Google OAuth
            const mainDomainRedirectUri =
              'http://localhost:3000/api/auth/google/callback';

            // Get redirect parameter from URL
            const urlParams = new URLSearchParams(window.location.search);
            const redirectParam = urlParams.get('redirect');

            logger.info('Google OAuth - Frontend request:', {
              currentOrigin: window.location.origin,
              redirectUri: mainDomainRedirectUri,
              redirectParam,
            });

            const backendResponse = await fetch('/api/auth/google', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                code: response.code,
                redirectUri: mainDomainRedirectUri, // Always use main domain
                redirect: redirectParam, // Pass redirect parameter
              }),
            });

            const data = await backendResponse.json();

            if (data.success) {
              // Store tokens in localStorage for cross-domain sharing
              if (typeof window !== 'undefined') {
                localStorage.setItem('access_token', data.accessToken);
                localStorage.setItem('refresh_token', data.refreshToken);
                localStorage.setItem('user_data', JSON.stringify(data.user));
                localStorage.setItem('auth_timestamp', Date.now().toString());
                localStorage.setItem('auth_method', 'google');
              }

              // Set user state
              setUser(data.user);

              // Use redirect URL from backend (includes subdomain)
              if (data.redirectTo) {
                if (data.redirectTo.startsWith('http')) {
                  // Full URL with subdomain - use window.location
                  window.location.href = data.redirectTo;
                } else {
                  // Relative path - use router
                  router.push(data.redirectTo);
                }
              } else {
                // Fallback to dashboard
                router.push('/dashboard');
              }

              return {
                success: true,
                user: data.user,
                accessToken: data.accessToken,
                message: data.message,
              };
            } else {
              setError(data.error || 'Google authentication failed');
              return {
                success: false,
                error: data.error || 'Google authentication failed',
              };
            }
          } catch (err) {
            const errorMessage =
              (err as any)?.message || 'Google authentication failed';
            setError(errorMessage);
            return {
              success: false,
              error: errorMessage,
            };
          }
        },
      });

      // Request authorization code
      client.requestCode();

      return {
        success: true,
        message: 'Google authentication initiated',
      };
    } catch (err) {
      const errorMessage =
        (err as any)?.message || 'Google authentication failed';
      setError(errorMessage);
      return {
        success: false,
        error: errorMessage,
      };
    } finally {
      setIsLoading(false);
    }
  }, [setUser, router]);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    loginWithGoogle,
    isLoading,
    error,
    clearError,
  };
}

// Google API types
interface GoogleOAuthClient {
  requestCode: () => void;
}

interface GoogleOAuthConfig {
  client_id: string;
  scope: string;
  ux_mode: string;
  callback: (response: Response) => void;
}
