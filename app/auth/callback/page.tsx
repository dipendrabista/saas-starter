'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/common/Card';
import { H1, P } from '@/components/common/Typography';
import { CheckCircle, Loader2, AlertCircle } from 'lucide-react';
import { logger } from '@/lib/logger';

export default function AuthCallbackPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>(
    'loading'
  );
  const [message, setMessage] = useState('Processing authentication...');

  useEffect(() => {
    const processAuthCallback = async () => {
      try {
        logger.info('Auth Callback - Processing URL parameters...');

        // Get auth parameters from URL
        const accessToken = searchParams.get('access_token');
        const refreshToken = searchParams.get('refresh_token');
        const userDataStr = searchParams.get('user_data');
        const authTimestamp = searchParams.get('auth_timestamp');
        const authMethod = searchParams.get('auth_method');

        logger.info('Auth Callback - Received tokens:', {
          hasAccessToken: !!accessToken,
          hasRefreshToken: !!refreshToken,
          hasUserData: !!userDataStr,
          accessTokenPreview: accessToken
            ? `${accessToken.substring(0, 20)}...`
            : 'MISSING',
        });

        if (!accessToken || !refreshToken || !userDataStr) {
          throw new Error('Missing authentication parameters');
        }

        // Parse user data
        const userData = JSON.parse(userDataStr);
        logger.info('Auth Callback - User data:', {
          email: userData.email,
          role: userData.role,
        });

        // Store authentication data in localStorage
        localStorage.setItem('access_token', accessToken);
        localStorage.setItem('refresh_token', refreshToken);
        localStorage.setItem('user_data', JSON.stringify(userData));
        localStorage.setItem(
          'auth_timestamp',
          authTimestamp || Date.now().toString()
        );
        localStorage.setItem('auth_method', authMethod || 'google');

        logger.info(
          'Auth Callback - Tokens stored in localStorage successfully'
        );

        setStatus('success');
        setMessage('Authentication successful! Redirecting to dashboard...');

        // Redirect to dashboard after a short delay with full page reload
        // This ensures all auth state is properly initialized
        setTimeout(() => {
          window.location.href = '/dashboard';
        }, 1000);
      } catch (error: unknown) {
        logger.error('Auth callback error:', error as Error);
        setStatus('error');
        setMessage(error.message || 'Authentication failed');

        // Redirect to login after error
        setTimeout(() => {
          router.push('/auth/login');
        }, 3000);
      }
    };

    processAuthCallback();
  }, [searchParams, router]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background to-muted p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 h-16 w-16 rounded-full bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center">
            {status === 'loading' && (
              <Loader2 className="h-8 w-8 text-primary-foreground animate-spin" />
            )}
            {status === 'success' && (
              <CheckCircle className="h-8 w-8 text-green-600 dark:text-green-400" />
            )}
            {status === 'error' && (
              <AlertCircle className="h-8 w-8 text-red-600 dark:text-red-400" />
            )}
          </div>
          <CardTitle className="text-2xl font-bold text-foreground">
            {status === 'loading' && 'Processing Authentication'}
            {status === 'success' && 'Authentication Successful'}
            {status === 'error' && 'Authentication Failed'}
          </CardTitle>
          <CardDescription>{message}</CardDescription>
        </CardHeader>
        <CardContent className="text-center">
          {status === 'loading' && (
            <div className="space-y-2">
              <P className="text-sm text-muted-foreground">
                Setting up your session...
              </P>
            </div>
          )}

          {status === 'success' && (
            <div className="space-y-2">
              <P className="text-sm text-green-700 dark:text-green-300">
                You will be redirected to your dashboard shortly.
              </P>
            </div>
          )}

          {status === 'error' && (
            <div className="space-y-2">
              <P className="text-sm text-red-700 dark:text-red-300">
                Redirecting to login page...
              </P>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
