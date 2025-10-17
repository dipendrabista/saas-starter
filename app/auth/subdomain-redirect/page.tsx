'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { SubdomainRedirect } from '@/components/auth/SubdomainRedirect';
import { useAuth } from '@/hooks/useAuth';

export default function SubdomainRedirectPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, isLoading } = useAuth();
  const [redirecting, setRedirecting] = useState(false);

  const tenantSubdomain = searchParams.get('subdomain');
  const userName = searchParams.get('name') || user?.name || 'User';
  const userRole = searchParams.get('role') || user?.role || 'tenant_admin';

  useEffect(() => {
    // If no subdomain provided, redirect to dashboard
    if (!tenantSubdomain && !isLoading) {
      router.push('/dashboard');
    }
  }, [tenantSubdomain, isLoading, router]);

  const handleContinue = () => {
    setRedirecting(true);

    // Get current auth data from localStorage
    const accessToken = localStorage.getItem('access_token');
    const refreshToken = localStorage.getItem('refresh_token');
    const userData = localStorage.getItem('user_data');
    const authTimestamp = localStorage.getItem('auth_timestamp');
    const authMethod = localStorage.getItem('auth_method');

    if (accessToken && refreshToken && userData && tenantSubdomain) {
      // Create auth callback URL with tokens
      const authParams = new URLSearchParams({
        access_token: accessToken,
        refresh_token: refreshToken,
        user_data: userData,
        auth_timestamp: authTimestamp || Date.now().toString(),
        auth_method: authMethod || 'google',
      });

      const authCallbackUrl = `http://${tenantSubdomain}.localhost:3000/auth/callback?${authParams.toString()}`;

      // Redirect to auth callback on subdomain
      window.location.href = authCallbackUrl;
    } else {
      // Fallback to organization setup
      const redirectPath = '/setup/organization';
      router.push(redirectPath);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (!tenantSubdomain) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-destructive mb-4">
            Invalid Redirect
          </h2>
          <p className="text-muted-foreground mb-4">
            No tenant subdomain provided.
          </p>
          <button
            onClick={() => router.push('/dashboard')}
            className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90"
          >
            Go to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <SubdomainRedirect
      tenantSubdomain={tenantSubdomain}
      userName={userName}
      userRole={userRole}
      onContinue={handleContinue}
    />
  );
}
