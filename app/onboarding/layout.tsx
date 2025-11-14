'use client';

// Using our custom auth system instead of NextAuth
import { useAuth } from '@/hooks/useAuth';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import { logger } from '@/lib/logger';
import MaintenanceChecker from '@/components/MaintenanceChecker';

export default function OnboardingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  logger.info('Onboarding Layout - User:', user ? user.email : 'No user');
  logger.info('Onboarding Layout - Loading:', isLoading);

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

        logger.info('Onboarding Layout - localStorage check on subdomain:', {
          hasUserData: !!userData,
          hasAccessToken: !!accessToken,
          hasAuthTimestamp: !!authTimestamp,
          hasAuthMethod: !!authMethod,
        });

        if (!userData || !accessToken) {
          logger.info('Onboarding Layout - No auth data found, redirecting to login');
          router.push('/auth/login');
          return;
        }

        // Check if token is expired
        if (authTimestamp) {
          const tokenAge = Date.now() - parseInt(authTimestamp);
          const tokenAgeMinutes = tokenAge / (1000 * 60);
          const isExpired = tokenAgeMinutes > 60; // 1 hour expiry

          logger.info('Onboarding Layout - Token age check:', {
            timestamp: parseInt(authTimestamp),
            tokenAge,
            tokenAgeMinutes,
            isExpired,
          });

          if (isExpired) {
            logger.info('Onboarding Layout - Token expired, redirecting to login');
            localStorage.removeItem('user_data');
            localStorage.removeItem('access_token');
            localStorage.removeItem('auth_timestamp');
            localStorage.removeItem('auth_method');
            router.push('/auth/login');
            return;
          }
        }
      } else {
        logger.info('Onboarding Layout - No user and not on subdomain, redirecting to login');
        router.push('/auth/login');
        return;
      }
    }
  }, [user, isLoading, router]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="flex items-center justify-center h-screen">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-background">
        <div className="flex items-center justify-center h-screen">
          <div className="text-center">
            <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Redirecting to login...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <MaintenanceChecker />
      
      {/* Layout Structure */}
      <div className="flex h-screen">
        {/* Sidebar */}
        <Sidebar />
        
        {/* Main Content Area */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Header */}
          <Header />
          
          {/* Page Content */}
          <main className="flex-1 overflow-y-auto bg-background">
            <div className="container mx-auto px-4 py-6">
              {children}
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
