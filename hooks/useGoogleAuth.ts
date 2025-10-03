/**
 * Google OAuth Hook
 *
 * React hook for Google OAuth authentication
 */

'use client';

import { useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from './useAuth';

interface GoogleAuthResponse {
  success: boolean;
  user?: any;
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
      if (typeof window === 'undefined' || !window.google) {
        throw new Error('Google API not loaded');
      }

      // Initialize Google OAuth
      const client = window.google.accounts.oauth2.initCodeClient({
        client_id: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || '',
        scope: 'email profile',
        ux_mode: 'popup',
        callback: async (response: any) => {
          try {
            // Send the authorization code to our backend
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

            if (data.success) {
              // Store token in localStorage
              if (typeof window !== 'undefined') {
                localStorage.setItem('auth_token', data.accessToken);
              }

              // Set user state
              setUser(data.user);

              // Redirect to dashboard
              router.push('/dashboard');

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

// Extend Window interface for Google API
declare global {
  interface Window {
    google: {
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
