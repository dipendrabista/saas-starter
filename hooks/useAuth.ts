/**
 * Authentication Hook
 *
 * React hook for authentication state and operations.
 * Provides login, logout, registration, and user management functions.
 */

'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { logger } from '@/lib/logger';
import {
  getSubdomainAuth,
  clearSubdomainAuth,
  setSubdomainAuth,
} from '@/lib/auth/subdomain-auth';

// Simple user type for client-side use
interface SimpleUser {
  id: string;
  name: string | null;
  email: string;
  role: string;
  isActive: boolean;
  emailVerified: Date | null;
  image: string | null;
  lastLoginAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
  projectId: string | null;
  organizationId: string | null;
  tenantId: string | null;
  tenant?: {
    id: string;
    name: string;
    slug: string;
    subdomain: string | null;
    domain: string | null;
    isActive: boolean;
  };
}

interface LoginCredentials {
  email: string;
  password: string;
  rememberMe?: boolean;
}

interface RegisterCredentials {
  name: string;
  email: string;
  password: string;
  role?: string;
}

interface AuthResponse {
  success: boolean;
  user?: SimpleUser;
  accessToken?: string;
  refreshToken?: string;
  error?: string;
  message?: string;
  redirectTo?: string;
  tenantSubdomain?: string | null;
  requiresVerification?: boolean;
  email?: string;
}

// Helper function to check if server is ready
async function isServerReady(): Promise<boolean> {
  try {
    const response = await fetch('/api/health', { 
      method: 'HEAD',
      signal: AbortSignal.timeout(2000) // 2 second timeout
    });
    return response.ok;
  } catch {
    return false;
  }
}

// Helper function to make authenticated API calls with retry logic
export async function makeAuthenticatedRequest(
  url: string,
  options: RequestInit = {},
  retries: number = 3
): Promise<Response> {
  const authData = typeof window !== 'undefined' ? getSubdomainAuth() : null;

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };

  if (authData?.accessToken) {
    headers['Authorization'] = `Bearer ${authData.accessToken}`;
    // Sending request with auth token - debug logging removed
  } else {
    // No auth token found - debug logging removed
  }

  for (let attempt = 0; attempt < retries; attempt++) {
    try {
      const response = await fetch(url, {
        ...options,
        headers,
      });
      
      // If successful or client error (4xx), return immediately
      if (response.ok || (response.status >= 400 && response.status < 500)) {
        return response;
      }
      
      // For server errors (5xx), retry
      if (attempt < retries - 1) {
        const delay = Math.pow(2, attempt) * 1000; // Exponential backoff
        await new Promise(resolve => setTimeout(resolve, delay));
        continue;
      }
      
      return response;
    } catch (error) {
      // For network errors, retry
      if (attempt < retries - 1 && error instanceof Error && error.message === 'Failed to fetch') {
        const delay = Math.pow(2, attempt) * 1000; // Exponential backoff
        await new Promise(resolve => setTimeout(resolve, delay));
        continue;
      }
      
      throw error;
    }
  }
  
  // This should never be reached, but just in case
  throw new Error('Max retries exceeded');
}

// Auth functions
async function loginUser(credentials: LoginCredentials): Promise<AuthResponse> {
  try {
    // Call the authentication API
    const response = await fetch('/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(credentials),
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        success: false,
        error: data.error || 'Login failed',
      };
    }

    return {
      success: true,
      user: data.user,
      accessToken: data.accessToken,
      refreshToken: data.refreshToken,
      message: data.message || 'Login successful',
      redirectTo: data.redirectTo,
      tenantSubdomain: data.tenantSubdomain,
      requiresVerification: data.requiresVerification,
      email: data.email,
    };
  } catch (error) {
    return {
      success: false,
      error: (error as any)?.message || 'Login failed',
    };
  }
}

async function registerUser(
  credentials: RegisterCredentials
): Promise<AuthResponse> {
  try {
    // Call the registration API
    const response = await fetch('/api/auth/register', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(credentials),
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        success: false,
        error: data.error || 'Registration failed',
      };
    }

    return {
      success: true,
      user: data.user,
      accessToken: data.accessToken,
      message: data.message || 'Registration successful',
    };
  } catch (error) {
    return {
      success: false,
      error: (error as any)?.message || 'Registration failed',
    };
  }
}

async function getCurrentUser(): Promise<SimpleUser | null> {
  try {
    if (typeof window !== 'undefined') {
      // Try subdomain authentication first (handles both main domain and subdomain)
      const authData = getSubdomainAuth();

      if (authData && authData.accessToken) {
        // Check if server is ready first
        const serverReady = await isServerReady();
        if (!serverReady) {
          logger.warn('Server not ready, using cached user data');
          return authData.user;
        }

        // Fetch fresh user data from API using the access token
        try {
          const response = await makeAuthenticatedRequest('/api/auth/me');

          if (response.ok) {
            const result = await response.json();
            if (result.success && result.user) {
              // Update localStorage with fresh user data
              localStorage.setItem('user_data', JSON.stringify(result.user));
              return result.user;
            }
          } else if (response.status === 401) {
            // Token expired, clear auth data and redirect to login
            logger.warn('Token expired, clearing auth data');
            clearSubdomainAuth();
            
            // Redirect to login page if we're not already there
            if (typeof window !== 'undefined' && !window.location.pathname.includes('/login')) {
              window.location.href = '/login';
            }
            return null;
          }
        } catch (apiError) {
          logger.error('Error fetching user from API:', apiError as Error);
          
          // If it's a network error (Failed to fetch), the server might not be ready
          if (apiError instanceof Error && apiError.message === 'Failed to fetch') {
            logger.warn('Server not ready, falling back to localStorage data');
            return authData.user;
          }
          
          // For other errors, clear auth data and redirect to login
          logger.warn('Authentication error, clearing auth data');
          clearSubdomainAuth();
          
          // Redirect to login page if we're not already there
          if (typeof window !== 'undefined' && !window.location.pathname.includes('/login')) {
            window.location.href = '/login';
          }
          return null;
        }
      }
    }

    return null;
  } catch (error) {
    logger.error('Error fetching user:', error as Error);
    return null;
  }
}

// Hook interface
interface UseAuthReturn {
  user: SimpleUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  login: (credentials: LoginCredentials) => Promise<AuthResponse>;
  register: (credentials: RegisterCredentials) => Promise<AuthResponse>;
  signup: (credentials: RegisterCredentials) => Promise<AuthResponse>; // Alias for register
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  clearError: () => void;
  setUser: (user: SimpleUser | null) => void;
  checkPermission: (resource: string, action: string, options?: any) => boolean;
  hasRole: (role: string, options?: any) => boolean;
  userHasPermission: (permission: string, options?: any) => boolean;
  isAdmin: () => boolean;
}

export function useAuth(): UseAuthReturn {
  const [user, setUser] = useState<SimpleUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  // Check if user is authenticated
  const isAuthenticated = !!user;

  // Clear error
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  // Login function
  const login = useCallback(
    async (credentials: LoginCredentials): Promise<AuthResponse> => {
      try {
        setIsLoading(true);
        setError(null);

        const response = await loginUser(credentials);

        if (response.success && response.user) {
          // Set user state and localStorage for authentication
          setUser(response.user);

          if (typeof window !== 'undefined' && response.accessToken) {
            logger.info('Login - Setting authentication data');
            setSubdomainAuth({
              accessToken: response.accessToken,
              refreshToken: response.refreshToken || '',
              user: response.user as any, // Type assertion for API response
              timestamp: Date.now(),
            });

            // Store tokens in localStorage for cross-domain sharing
            localStorage.setItem('access_token', response.accessToken);
            localStorage.setItem('refresh_token', response.refreshToken || '');
            localStorage.setItem('user_data', JSON.stringify(response.user));
            localStorage.setItem('auth_timestamp', Date.now().toString());
            localStorage.setItem('auth_method', 'login');
          }

          return response;
        } else {
          // Handle email verification requirement
          if (response.requiresVerification && response.redirectTo) {
            logger.info(
              'Login - Email verification required, redirecting to:',
              { redirectTo: response.redirectTo }
            );
            router.push(response.redirectTo);
          }

          setError(response.error || 'Login failed');
          return response;
        }
      } catch (err) {
        const errorMessage = (err as any)?.message || 'Login failed';
        setError(errorMessage);
        return {
          success: false,
          error: errorMessage,
        };
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  // Register function
  const register = useCallback(
    async (credentials: RegisterCredentials): Promise<AuthResponse> => {
      try {
        setIsLoading(true);
        setError(null);

        const response = await registerUser(credentials);

        if (response.success && response.user) {
          // Set user state and localStorage for authentication
          setUser(response.user);

          if (typeof window !== 'undefined' && response.accessToken) {
            logger.info('Register - Setting authentication data');
            setSubdomainAuth({
              accessToken: response.accessToken,
              refreshToken: response.refreshToken || '',
              user: response.user as any, // Type assertion for API response
              timestamp: Date.now(),
            });

            // Store tokens in localStorage for cross-domain sharing (like Google OAuth)
            localStorage.setItem('access_token', response.accessToken);
            localStorage.setItem('refresh_token', response.refreshToken || '');
            localStorage.setItem('user_data', JSON.stringify(response.user));
            localStorage.setItem('auth_timestamp', Date.now().toString());
            localStorage.setItem('auth_method', 'register');
          }

          // Handle redirect like Google OAuth
          if (response.redirectTo) {
            logger.info('Register - Redirecting to:', { redirectTo: response.redirectTo });
            if (response.redirectTo.startsWith('http')) {
              // Full URL with subdomain - use window.location
              window.location.href = response.redirectTo;
            } else {
              // Relative path - use router
              router.push(response.redirectTo);
            }
          }

          return response;
        } else {
          setError(response.error || 'Registration failed');
          return response;
        }
      } catch (err) {
        const errorMessage = (err as any)?.message || 'Registration failed';
        setError(errorMessage);
        return {
          success: false,
          error: errorMessage,
        };
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  // Alias for register
  const signup = register;

  // Logout function
  const logout = useCallback(async () => {
    // Clear authentication data
    clearSubdomainAuth();

    // Clear user state
    setUser(null);
    setError(null);

    // Redirect to login page
    router.push('/auth/login');
  }, [router]);

  // Refresh user data
  const refreshUser = useCallback(async () => {
    try {
      const userData = await getCurrentUser();

      if (userData) {
        setUser(userData);
      } else {
        setUser(null);
      }
    } catch (err) {
      logger.error('Error refreshing user:', err as Error);
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Initialize auth state on mount
  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  // Permission and role checking functions
  const checkPermission = useCallback(
    (resource: string, action: string, options?: any) => {
      if (!user) return false;

      // Simple permission checking - can be extended based on your needs
      if (user.role === 'super_admin') return true;
      if (user.role === 'tenant_admin') return true;

      // Add more specific permission logic here
      return false;
    },
    [user]
  );

  const hasRole = useCallback(
    (role: string, options?: any) => {
      if (!user) return false;

      const roleHierarchy = {
        SUPER_ADMIN: 4,
        TENANT_ADMIN: 3,
        USER: 2,
        GUEST: 1,
      };

      const userLevel =
        roleHierarchy[user.role as keyof typeof roleHierarchy] || 0;
      const requiredLevel =
        roleHierarchy[role as keyof typeof roleHierarchy] || 0;

      return userLevel >= requiredLevel;
    },
    [user]
  );

  const userHasPermission = useCallback(
    (permission: string, options?: any) => {
      if (!user) return false;

      const [resource, action] = permission.split(':');
      if (!resource || !action) return false;
      return checkPermission(resource, action, options);
    },
    [user, checkPermission]
  );

  const isAdmin = useCallback(() => {
    if (!user) return false;
    return user.role === 'tenant_admin' || user.role === 'super_admin';
  }, [user]);

  return {
    user,
    isAuthenticated,
    isLoading,
    error,
    login,
    register,
    signup,
    logout,
    refreshUser,
    clearError,
    setUser,
    checkPermission,
    hasRole,
    userHasPermission,
    isAdmin,
  };
}
