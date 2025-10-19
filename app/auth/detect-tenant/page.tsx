'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { makeAuthenticatedRequest } from '@/hooks/useAuth';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { H1, P } from '@/components/common/Typography';
import { Globe, Loader2, AlertCircle, CheckCircle } from 'lucide-react';
import { logger } from '@/lib/logger';

export default function DetectTenantPage() {
  const router = useRouter();
  const { user, isLoading: authLoading } = useAuth();
  const [detecting, setDetecting] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tenantInfo, setTenantInfo] = useState<any>(null);

  useEffect(() => {
    if (authLoading) return;

    if (!user) {
      router.push('/auth/login');
      return;
    }

    if (user.role === 'super_admin') {
      router.push('/super-admin');
      return;
    }

    if (user.role !== 'tenant_admin') {
      setError('Only admin users can access tenant detection');
      setDetecting(false);
      return;
    }

    detectTenant();
  }, [user, authLoading, router]);

  const detectTenant = async () => {
    try {
      setDetecting(true);
      setError(null);

      const response = await makeAuthenticatedRequest('/api/auth/detect-tenant');

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to detect tenant');
      }

      const data = await response.json();
      setTenantInfo(data.tenant);

      // Auto-redirect to tenant subdomain after 2 seconds
      setTimeout(() => {
        window.location.href = data.redirectUrl;
      }, 2000);
    } catch (error: unknown) {
      logger.error('Error detecting tenant:', error as Error);
      setError(error.message);
      setDetecting(false);
    }
  };

  const handleManualRedirect = () => {
    if (tenantInfo) {
      const redirectUrl = `http://${tenantInfo.subdomain}.localhost:3000/dashboard`;
      window.location.href = redirectUrl;
    }
  };

  if (authLoading || detecting) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background to-muted p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="mx-auto mb-4 h-16 w-16 rounded-full bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center">
              <Globe className="h-8 w-8 text-primary-foreground" />
            </div>
            <CardTitle className="text-2xl font-bold text-foreground">Detecting Your Tenant</CardTitle>
            <CardDescription>
              We're finding your tenant subdomain...
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center">
            <div className="flex items-center justify-center space-x-2 mb-4">
              <Loader2 className="h-6 w-6 animate-spin text-primary" />
              <P className="text-muted-foreground">Please wait...</P>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background to-muted p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="mx-auto mb-4 h-16 w-16 rounded-full bg-red-500/100/20 flex items-center justify-center">
              <AlertCircle className="h-8 w-8 text-red-600 dark:text-red-400" />
            </div>
            <CardTitle className="text-2xl font-bold text-red-900">Error</CardTitle>
            <CardDescription className="text-red-700 dark:text-red-300">
              {error}
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center space-y-4">
            <Button onClick={() => router.push('/auth/login')} variant="outline">
              Back to Login
            </Button>
            <Button onClick={detectTenant}>
              Try Again
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (tenantInfo) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background to-muted p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="mx-auto mb-4 h-16 w-16 rounded-full bg-green-500/100/20 flex items-center justify-center">
              <CheckCircle className="h-8 w-8 text-green-600 dark:text-green-400" />
            </div>
            <CardTitle className="text-2xl font-bold text-green-900">
              Tenant Found!
            </CardTitle>
            <CardDescription className="text-green-700 dark:text-green-300">
              Redirecting to your tenant subdomain...
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center space-y-4">
            <div className="p-4 bg-green-500/10 border border-green-200 rounded-lg">
              <P className="text-sm text-green-800 mb-2">
                <strong>Tenant:</strong> {tenantInfo.name}
              </P>
              <P className="text-sm text-green-800">
                <strong>Subdomain:</strong> {tenantInfo.subdomain}.localhost:3000
              </P>
            </div>
            <div className="flex items-center justify-center space-x-2">
              <Loader2 className="h-4 w-4 animate-spin text-green-600 dark:text-green-400" />
              <P className="text-sm text-green-700 dark:text-green-300">Redirecting...</P>
            </div>
            <Button onClick={handleManualRedirect} variant="outline" className="w-full">
              Go to Tenant Now
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return null;
}
