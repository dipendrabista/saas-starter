'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { H1, P } from '@/components/common/Typography';
import { Badge } from '@/components/common/Badge';
import {
  Building2,
  Loader2,
  AlertCircle,
  CheckCircle,
  ArrowLeft,
  Globe,
} from 'lucide-react';
import { useGoogleAuth } from '@/hooks/useGoogleAuth';
import { useOrganizationContext } from '@/hooks/useOrganizationContext';
import { logger } from '@/lib/logger';

export default function SubdomainLoginPage() {
  const router = useRouter();
  const {
    loginWithGoogle,
    isLoading: googleLoading,
    error: googleError,
  } = useGoogleAuth();
  const {
    organization,
    loading: orgLoading,
    error: orgError,
  } = useOrganizationContext();
  const [localError, setLocalError] = useState<string | null>(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentSubdomain, setCurrentSubdomain] = useState<string | null>(null);

  // Helper function to construct subdomain URL
  const getSubdomainUrl = (path: string = '') => {
    const subdomain = currentSubdomain || organization?.subdomain;
    if (subdomain) {
      return `http://${subdomain}.localhost:3000${path}`;
    }
    return path;
  };

  // Extract subdomain from current URL
  useEffect(() => {
    const extractSubdomain = () => {
      if (typeof window !== 'undefined') {
        const hostname = window.location.hostname;
        // Extract subdomain from hostname (e.g., "punojbista55.localhost" -> "punojbista55")
        const parts = hostname.split('.');
        if (parts.length > 1 && parts[0] && parts[0] !== 'localhost') {
          setCurrentSubdomain(parts[0]);
        }
      }
    };

    extractSubdomain();
  }, []);

  // Check if user is already authenticated on main domain
  useEffect(() => {
    const checkMainDomainAuth = async () => {
      try {
        const mainDomain =
          process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
        logger.info('Checking authentication on main domain:', mainDomain);

        const response = await fetch(`${mainDomain}/api/auth/me`, {
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
          },
        });

        logger.info('Auth check response status:', response.status);

        if (response.ok) {
          const result = await response.json();
          logger.info('Auth check result:', result);

          if (result.success && result.user) {
            // User is authenticated on main domain, automatically sign them in
            logger.info('User is authenticated, redirecting to dashboard...');
            setIsAuthenticated(true);

            // Redirect to dashboard after a short delay
            setTimeout(() => {
              const dashboardUrl = getSubdomainUrl('/dashboard');
              logger.info('Redirecting to:', dashboardUrl);
              window.location.href = dashboardUrl;
            }, 1500);
          } else {
            logger.info('User not authenticated on main domain');
          }
        } else {
          logger.info('Auth check failed with status:', response.status);
        }
      } catch (error) {
        logger.error('Error checking main domain auth:', error as Error);
        // CORS error is expected if user is not logged in on main domain
        // This is normal behavior, don't treat it as an error
      } finally {
        setCheckingAuth(false);
      }
    };

    // Add a small delay to ensure the page is fully loaded
    const timer = setTimeout(checkMainDomainAuth, 500);
    return () => clearTimeout(timer);
  }, [currentSubdomain, organization?.subdomain]);

  // Handle Google OAuth login with subdomain context
  const handleGoogleLogin = async () => {
    try {
      setLocalError(null);
      const result = await loginWithGoogle();

      if (result.success) {
        // Redirect to organization dashboard
        window.location.href = getSubdomainUrl('/dashboard');
      } else {
        setLocalError(result.error || 'Google login failed');
      }
    } catch (error: unknown) {
      logger.error('Google login error:', error as Error);
      setLocalError(error.message || 'Google login failed');
    }
  };

  if (orgLoading || checkingAuth) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary mx-auto mb-4" />
          <P className="text-muted-foreground">
            {checkingAuth
              ? 'Checking authentication...'
              : 'Loading organization...'}
          </P>
        </div>
      </div>
    );
  }

  // If user is authenticated, show success message
  if (isAuthenticated) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center max-w-md">
          <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-6 animate-pulse" />
          <H1 className="text-3xl font-bold text-green-600 dark:text-green-400 mb-4">
            Auto Sign-In Successful!
          </H1>
          <P className="text-muted-foreground mb-6">
            You're already authenticated on the main domain.
            <br />
            <strong>
              Automatically signing you in to {organization?.name}
            </strong>
            <br />
            <span className="text-sm">
              {currentSubdomain || organization?.subdomain}.localhost:3000
            </span>
          </P>
          <div className="flex items-center justify-center space-x-2">
            <Loader2 className="h-5 w-5 animate-spin text-primary" />
            <P className="text-sm text-muted-foreground">
              Redirecting to dashboard...
            </P>
          </div>
        </div>
      </div>
    );
  }

  if (orgError || !organization) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="w-[500px]">
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-destructive flex items-center">
              <AlertCircle className="h-6 w-6 mr-2" />
              Organization Not Found
            </CardTitle>
            <CardDescription>
              {orgError ||
                'This subdomain does not have an associated organization.'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <P className="text-sm text-muted-foreground">
                Please check the URL or contact support if you believe this is
                an error.
              </P>
              <div className="flex gap-2">
                <Button
                  onClick={() => (window.location.href = '/')}
                  variant="outline"
                >
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Go to Main Site
                </Button>
                <Button onClick={() => window.location.reload()}>
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Retry
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-md mx-auto">
          {/* Organization Header */}
          <div className="text-center mb-8">
            <div className="flex items-center justify-center mb-4">
              {organization.logo ? (
                <img
                  src={organization.logo}
                  alt={organization.name}
                  className="h-12 w-12 rounded-lg"
                />
              ) : (
                <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Building2 className="h-6 w-6 text-primary" />
                </div>
              )}
            </div>
            <H1 className="text-2xl font-bold mb-2">{organization.name}</H1>
            <div className="flex items-center justify-center space-x-2">
              <Globe className="h-4 w-4 text-muted-foreground" />
              <P className="text-sm text-muted-foreground">
                {currentSubdomain || organization.subdomain}.localhost:3000
              </P>
            </div>
            <Badge
              variant={organization.isActive ? 'default' : 'secondary'}
              className="mt-2"
            >
              {organization.isActive ? 'Active' : 'Inactive'}
            </Badge>
          </div>

          {/* Login Card */}
          <Card>
            <CardHeader>
              <CardTitle>Sign in to {organization.name}</CardTitle>
              <CardDescription>
                Access your organization workspace
                <br />
                <span className="text-xs text-muted-foreground">
                  If you're already logged in on the main site, you'll be
                  automatically signed in.
                </span>
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Error Display */}
              {(localError || googleError) && (
                <div className="p-4 bg-destructive/10 border border-destructive/20 rounded-lg">
                  <P className="text-destructive text-sm">
                    {localError || googleError}
                  </P>
                </div>
              )}

              {/* Google Login Button */}
              <Button
                onClick={handleGoogleLogin}
                disabled={googleLoading}
                className="w-full"
                size="lg"
              >
                {googleLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    Signing in...
                  </>
                ) : (
                  <>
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
                    Continue with Google
                  </>
                )}
              </Button>

              {/* Organization Info */}
              <div className="pt-4 border-t">
                <P className="text-xs text-muted-foreground text-center">
                  By signing in, you agree to join {organization.name}{' '}
                  workspace. You'll have access to organization resources and
                  team collaboration tools.
                </P>
              </div>
            </CardContent>
          </Card>

          {/* Back to Main Site */}
          <div className="text-center mt-6 space-y-3">
            <Button
              variant="ghost"
              onClick={() => {
                const mainDomain =
                  process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
                window.location.href = mainDomain;
              }}
              className="text-muted-foreground"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Main Site
            </Button>

            <div className="text-xs text-muted-foreground">
              Having trouble? Try logging in on the main domain first, then
              return here.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
