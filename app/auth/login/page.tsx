/**
 * Login Page
 *
 * User authentication login page with modern UI.
 * Copy this file to your new project for authentication pages.
 */

'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { H1, H2, P } from '@/components/common/Typography';
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  Loader2,
  AlertCircle,
  CheckCircle,
  ArrowLeft,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/hooks/useAuth';
import { useGoogleAuth } from '@/hooks/useGoogleAuth';
import { setSubdomainAuth } from '@/lib/auth/subdomain-auth';
import { logger } from '@/lib/logger';
import { Response } from 'next/server';

export default function LoginPage() {
  const router = useRouter();
  const { login, isLoading: loading, error } = useAuth();
  const {
    loginWithGoogle,
    isLoading: googleLoading,
    error: googleError,
  } = useGoogleAuth();

  // Local error state for Google OAuth
  const [localError, setLocalError] = useState<string | null>(null);
  
  // Remember Me state
  const [rememberMe, setRememberMe] = useState<boolean>(false);

  // Check if we're on main domain or tenant subdomain
  const isMainDomain =
    typeof window !== 'undefined' &&
    (window.location.hostname === 'localhost' ||
      window.location.hostname === '127.0.0.1');
  const isTenantSubdomain =
    typeof window !== 'undefined' &&
    window.location.hostname.includes('.localhost') &&
    window.location.hostname !== 'localhost';

  // Real Google OAuth login function
  const handleGoogleLogin = async () => {
    try {
      setLocalError(null);

      // Check if Google OAuth is configured
      const googleClientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

      if (!googleClientId) {
        // Fallback to demo mode if Google OAuth not configured
        logger.warn('Google OAuth not configured. Using demo mode.');

        const response = await fetch('/api/auth/google', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            code: 'demo-code', // Demo code for fallback
          }),
        });

        const data = await response.json();

        if (data.success) {
          // The authentication cookies are already set by the backend
          // Just redirect to the appropriate page
          const redirectTo = data.redirectTo || '/dashboard';

          // Force a page reload to refresh the authentication context
          window.location.href = redirectTo;
        } else {
          setLocalError(data.error || 'Demo authentication failed');
        }
        return;
      }

      // Check if Google API is available
      if (typeof window === 'undefined' || !window.google) {
        // Load Google API if not available
        await loadGoogleAPI();
      }

      // Initialize Google OAuth
      if (!window.google?.accounts?.oauth2) {
        setLocalError('Google OAuth not available');
        return;
      }

      const client = window.google.accounts.oauth2.initCodeClient({
        client_id: googleClientId,
        scope: 'email profile',
        ux_mode: 'popup',
        redirect_uri: window.location.origin,
        callback: async (response: Response) => {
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
              // Handle redirect based on response
              logger.info('Login - Redirect data:', {
                redirectTo: data.redirectTo,
                hasRedirect: !!data.redirectTo,
                isFullUrl: data.redirectTo?.startsWith('http'),
                tenantSubdomain: data.tenantSubdomain,
              });

              if (data.redirectTo) {
                // Check if redirect is to a different domain (subdomain)
                if (
                  data.redirectTo.startsWith('http://') ||
                  data.redirectTo.startsWith('https://')
                ) {
                  // Full URL redirect (to tenant subdomain with tokens in URL)
                  // Don't store tokens yet - let the callback page handle it
                  logger.info(
                    'Google OAuth - Redirecting to tenant subdomain:',
                    data.redirectTo
                  );
                  window.location.href = data.redirectTo;
                } else {
                  // Relative URL redirect (same domain)
                  // Store tokens locally since we're not changing domains
                  if (typeof window !== 'undefined' && data.accessToken) {
                    setSubdomainAuth({
                      accessToken: data.accessToken,
                      refreshToken: data.refreshToken || '',
                      user: data.user,
                      timestamp: Date.now(),
                    });
                  }
                  logger.info(
                    'Google OAuth - Redirecting to relative URL:',
                    data.redirectTo
                  );
                  window.location.href = data.redirectTo;
                }
              } else {
                // Fallback redirect
                // Store tokens locally
                if (typeof window !== 'undefined' && data.accessToken) {
                  setSubdomainAuth({
                    accessToken: data.accessToken,
                    refreshToken: data.refreshToken || '',
                    user: data.user,
                    timestamp: Date.now(),
                  });
                }
                logger.info('Google OAuth - No redirect URL, using fallback');
                window.location.href = '/dashboard';
              }
            } else {
              setLocalError(data.error || 'Google authentication failed');
            }
          } catch (err) {
            setLocalError('Google authentication failed');
          }
        },
      });

      client.requestCode();
    } catch (err) {
      setLocalError('Google authentication failed. Please try again.');
    }
  };

  // Load Google API dynamically
  const loadGoogleAPI = async () => {
    return new Promise((resolve, reject) => {
      if (window.google) {
        resolve(true);
        return;
      }

      const script = document.createElement('script');
      script.src = 'https://accounts.google.com/gsi/client';
      script.onload = () => resolve(true);
      script.onerror = () => reject(new Error('Failed to load Google API'));
      document.head.appendChild(script);
    });
  };

  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [validationErrors, setValidationErrors] = useState<
    Record<string, string>
  >({});

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    // Clear validation error when user starts typing
    if (validationErrors[name]) {
      setValidationErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const errors: Record<string, string> = {};

    if (!formData.email) {
      errors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      errors.email = 'Please enter a valid email address';
    }

    if (!formData.password) {
      errors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      errors.password = 'Password must be at least 6 characters';
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    try {
      const response = await login({ ...formData, rememberMe });
      if (response.success) {
        logger.info('Email Login - Response data:', {
          redirectTo: response.redirectTo,
          hasRedirect: !!response.redirectTo,
          isFullUrl: response.redirectTo?.startsWith('http'),
          rememberMe: rememberMe,
        });

        if (response.redirectTo) {
          // Use the redirect URL from the backend
          if (
            response.redirectTo.startsWith('http://') ||
            response.redirectTo.startsWith('https://')
          ) {
            // Full URL redirect (to tenant subdomain)
            logger.info(
              'Email Login - Redirecting to full URL:',
              response.redirectTo
            );
            window.location.href = response.redirectTo;
          } else {
            // Relative URL redirect
            logger.info(
              'Email Login - Redirecting to relative URL:',
              response.redirectTo
            );
            window.location.href = response.redirectTo;
          }
        } else {
          // Fallback redirect
          logger.info('Email Login - No redirect URL, using fallback');
          window.location.href = '/dashboard';
        }
      }
    } catch (error) {
      logger.error('Login error:', error as Error);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background to-muted p-4">
      <div className="w-full max-w-md relative">
        {/* Back to Home Button - Top Right */}
        <div className="absolute top-0 right-0 z-10">
          <Button
            variant="ghost"
            onClick={() => router.push('/')}
            className="flex items-center space-x-2 text-muted-foreground hover:text-foreground transition-colors text-sm"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Home</span>
          </Button>
        </div>

        {/* Domain Information */}
        <div className="mb-6 p-4 bg-blue-500/10 border border-blue-200 rounded-lg">
          <div className="flex items-center space-x-2 mb-2">
            <div className="h-2 w-2 bg-blue-500/100 rounded-full"></div>
            <span className="text-sm font-medium text-blue-900">
              {isMainDomain
                ? 'Main Domain'
                : isTenantSubdomain
                  ? 'Tenant Subdomain'
                  : 'Unknown Domain'}
            </span>
          </div>
        </div>

        {/* Header */}
        <div className="text-center mb-8 pt-12">
          <H1 className="text-3xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
            Welcome Back
          </H1>
          <P className="text-muted-foreground mt-2">
            Sign in to your account to continue
          </P>
        </div>

        {/* Login Form */}
        <Card className="shadow-xl border-0 bg-card/50 backdrop-blur-sm">
          <CardHeader className="space-y-1">
            <CardTitle className="text-2xl text-center">Sign In</CardTitle>
            <CardDescription className="text-center">
              Enter your credentials to access your account
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Email Field */}
              <div className="space-y-2">
                <label htmlFor="email" className="text-sm font-medium">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <input
                    id="email"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    className={cn(
                      'w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent transition-all',
                      validationErrors.email
                        ? 'border-destructive'
                        : 'border-input'
                    )}
                    placeholder="Enter your email"
                    disabled={loading}
                  />
                </div>
                {validationErrors.email && (
                  <div className="flex items-center space-x-1 text-sm text-destructive">
                    <AlertCircle className="h-3 w-3" />
                    <span>{validationErrors.email}</span>
                  </div>
                )}
              </div>

              {/* Password Field */}
              <div className="space-y-2">
                <label htmlFor="password" className="text-sm font-medium">
                  Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    value={formData.password}
                    onChange={handleInputChange}
                    className={cn(
                      'w-full pl-10 pr-12 py-3 border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent transition-all',
                      validationErrors.password
                        ? 'border-destructive'
                        : 'border-input'
                    )}
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    disabled={loading}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                    disabled={loading}
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
                {validationErrors.password && (
                  <div className="flex items-center space-x-1 text-sm text-destructive">
                    <AlertCircle className="h-3 w-3" />
                    <span>{validationErrors.password}</span>
                  </div>
                )}
              </div>

              {/* Remember Me Checkbox */}
              <div className="flex items-center space-x-2">
                <input
                  id="rememberMe"
                  name="rememberMe"
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-4 w-4 text-primary focus:ring-primary border-gray-300 rounded"
                  disabled={loading}
                />
                <label htmlFor="rememberMe" className="text-sm text-muted-foreground">
                  Remember me for 30 days
                </label>
                {rememberMe && (
                  <span className="text-xs text-primary ml-2">
                    ✓ Extended session enabled
                  </span>
                )}
              </div>

              {/* Error Messages */}
              {error && (
                <div className="flex items-center space-x-2 p-4 bg-destructive/10 border border-destructive/20 rounded-lg">
                  <AlertCircle className="h-4 w-4 text-destructive" />
                  <span className="text-sm text-destructive">{error}</span>
                </div>
              )}

              {googleError && (
                <div className="flex items-center space-x-2 p-4 bg-destructive/10 border border-destructive/20 rounded-lg">
                  <AlertCircle className="h-4 w-4 text-destructive" />
                  <span className="text-sm text-destructive">
                    {googleError}
                  </span>
                </div>
              )}

              {localError && (
                <div className="flex items-center space-x-2 p-4 bg-destructive/10 border border-destructive/20 rounded-lg">
                  <AlertCircle className="h-4 w-4 text-destructive" />
                  <span className="text-sm text-destructive">{localError}</span>
                </div>
              )}

              {/* Submit Button */}
              <Button type="submit" className="w-full py-3" disabled={loading}>
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Signing In...
                  </>
                ) : (
                  'Sign In'
                )}
              </Button>
            </form>

            {/* Divider */}
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-border" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-card px-2 text-muted-foreground">
                  Or
                </span>
              </div>
            </div>

            {/* OAuth Buttons */}
            <div className="space-y-2">
              <Button
                variant="outline"
                className="w-full flex items-center justify-center"
                onClick={handleGoogleLogin}
                disabled={loading || googleLoading}
              >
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
                {googleLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Signing in with Google...
                  </>
                ) : (
                  'Continue with Google'
                )}
              </Button>
            </div>

            {/* Links */}
            <div className="text-center space-y-2">
              <Link
                href="/auth/forgot-password"
                className="text-sm text-primary hover:text-primary/80 transition-colors"
              >
                Forgot your password?
              </Link>
              <div className="text-sm text-muted-foreground">
                Don't have an account?{' '}
                <Link
                  href="/auth/signup"
                  className="text-primary hover:text-primary/80 transition-colors font-medium"
                >
                  Sign up
                </Link>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Footer */}
        <div className="text-center mt-8">
          <P className="text-xs text-muted-foreground">
            By signing in, you agree to our{' '}
            <Link href="/terms" className="text-primary hover:text-primary/80">
              Terms of Service
            </Link>{' '}
            and{' '}
            <Link
              href="/privacy"
              className="text-primary hover:text-primary/80"
            >
              Privacy Policy
            </Link>
          </P>
        </div>
      </div>
    </div>
  );
}
