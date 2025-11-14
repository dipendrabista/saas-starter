'use client';

// Using our custom auth system instead of NextAuth
import { useAuth } from '@/hooks/useAuth';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import { logger } from '@/lib/logger';
import MaintenanceChecker from '@/components/MaintenanceChecker';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  logger.info('Dashboard Layout - User:', user ? user.email : 'No user');
  logger.info('Dashboard Layout - Loading:', isLoading);
  logger.info(
    'Dashboard Layout - Hostname:',
    typeof window !== 'undefined' ? window.location.hostname : 'Server'
  );
  logger.info(
    'Dashboard Layout - Window available:',
    typeof window !== 'undefined'
  );

  useEffect(() => {
    if (isLoading) return; // Still loading

    if (!user) {
      // Check if we're on a subdomain
      const hostname = window.location.hostname;
      const isSubdomain =
        hostname.includes('.localhost') && hostname !== 'localhost';

      if (isSubdomain) {
        // Check localStorage for authentication data
        const userData = localStorage.getItem('user_data');
        const accessToken = localStorage.getItem('access_token');
        const authTimestamp = localStorage.getItem('auth_timestamp');
        const authMethod = localStorage.getItem('auth_method');

        logger.info('Dashboard Layout - localStorage check on subdomain:', {
          hasUserData: !!userData,
          hasAccessToken: !!accessToken,
          hasAuthTimestamp: !!authTimestamp,
          hasAuthMethod: !!authMethod,
          authMethod: authMethod,
          hostname: window.location.hostname,
        });

        if (userData && authTimestamp) {
          // Check if token is not too old (15 minutes)
          const tokenAge = Date.now() - parseInt(authTimestamp);
          logger.info(
            'Dashboard Layout - Token age:',
            tokenAge,
            'ms (15 min =',
            15 * 60 * 1000,
            'ms)'
          );

          if (tokenAge < 15 * 60 * 1000) {
            logger.info(
              'Dashboard Layout - Found valid localStorage auth data on subdomain'
            );
            // Don't redirect, let the auth hook handle it
            return;
          } else {
            localStorage.removeItem('access_token');
            localStorage.removeItem('refresh_token');
            localStorage.removeItem('user_data');
            localStorage.removeItem('auth_timestamp');
            localStorage.removeItem('auth_method');
          }
        } else {
          logger.info(
            'Dashboard Layout - No valid localStorage data found on subdomain'
          );
        }

        const mainDomain =
          process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

        // Show a loading message before redirect
        const redirectUrl = `${mainDomain}/auth/login?redirect=${encodeURIComponent(window.location.href)}`;

        // Add a small delay to show the loading state
        setTimeout(() => {
          window.location.href = redirectUrl;
        }, 1000);
      } else {
        // Redirect to main domain login page
        router.push('/auth/login');
      }
      return;
    }
  }, [user, isLoading, router]);

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="h-32 w-32 animate-spin rounded-full border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background">
      <MaintenanceChecker tenantId={user?.tenantId} />
      <div className="flex h-screen">
        <Sidebar />
        <div className="flex flex-1 flex-col overflow-hidden">
          <Header />
          <main className="flex-1 overflow-y-auto p-6">{children}</main>
        </div>
      </div>
    </div>
  );
}
