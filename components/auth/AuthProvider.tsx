/**
 * Authentication Provider Component
 *
 * Context provider for authentication state management.
 * Copy this file to your new project for authentication integration.
 */

'use client';

import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from 'react';
import { useAuth } from '@/hooks/useAuth';
import type { AuthUser } from '@/lib/auth/types';

interface AuthContextType {
  user: AuthUser | null;
  isLoading: boolean;
  error: string | null;
  login: (credentials: { email: string; password: string }) => Promise<void>;
  signup: (userData: {
    email: string;
    password: string;
    name: string;
  }) => Promise<void>;
  logout: () => Promise<void>;
  checkPermission: (resource: string, action: string, options?: any) => boolean;
  hasRole: (role: string, options?: any) => boolean;
  userHasPermission: (permission: string, options?: any) => boolean;
  isAuthenticated: boolean;
  isAdmin: () => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
  fallback?: ReactNode;
}

export function AuthProvider({ children, fallback }: AuthProviderProps) {
  const auth = useAuth();

  // Show fallback while loading
  if (auth.isLoading && fallback) {
    return <>{fallback}</>;
  }

  return <AuthContext.Provider value={auth}>{children}</AuthContext.Provider>;
}

export function useAuthContext(): AuthContextType {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuthContext must be used within an AuthProvider');
  }
  return context;
}

// Higher-order component for protected routes
export function withAuth<P extends object>(
  Component: React.ComponentType<P>,
  options?: {
    requiredPermissions?: string[];
    requiredRoles?: string[];
    fallback?: ReactNode;
  }
) {
  return function AuthenticatedComponent(props: P) {
    const { user, isLoading, checkPermission, hasRole, isAuthenticated } =
      useAuthContext();

    // Show loading state
    if (isLoading) {
      return options?.fallback || <div>Loading...</div>;
    }

    // Check authentication
    if (!isAuthenticated || !user) {
      return (
        options?.fallback || <div>Please sign in to access this page.</div>
      );
    }

    // Check required roles
    if (options?.requiredRoles) {
      const hasRequiredRole = options.requiredRoles.some((role) =>
        hasRole(role, { projectId: user.project })
      );
      if (!hasRequiredRole) {
        return (
          options?.fallback || (
            <div>You don't have the required role to access this page.</div>
          )
        );
      }
    }

    // Check required permissions
    if (options?.requiredPermissions) {
      const hasRequiredPermission = options.requiredPermissions.some(
        (permission) => {
          const [resource, action] = permission.split(':');
          return checkPermission(resource, action, {
            projectId: user.project,
          });
        }
      );
      if (!hasRequiredPermission) {
        return (
          options?.fallback || (
            <div>
              You don't have the required permission to access this page.
            </div>
          )
        );
      }
    }

    return <Component {...props} />;
  };
}

// Hook for protected routes
export function useProtectedRoute(options?: {
  requiredPermissions?: string[];
  requiredRoles?: string[];
  redirectTo?: string;
}) {
  const { user, isLoading, checkPermission, hasRole, isAuthenticated } =
    useAuthContext();
  const [accessGranted, setAccessGranted] = useState(false);
  const [accessDenied, setAccessDenied] = useState(false);

  useEffect(() => {
    if (isLoading) return;

    // Check authentication
    if (!isAuthenticated || !user) {
      setAccessDenied(true);
      return;
    }

    // Check required roles
    if (options?.requiredRoles) {
      const hasRequiredRole = options.requiredRoles.some((role) =>
        hasRole(role, { projectId: user.project })
      );
      if (!hasRequiredRole) {
        setAccessDenied(true);
        return;
      }
    }

    // Check required permissions
    if (options?.requiredPermissions) {
      const hasRequiredPermission = options.requiredPermissions.some(
        (permission) => {
          const [resource, action] = permission.split(':');
          return checkPermission(resource, action, {
            projectId: user.project,
          });
        }
      );
      if (!hasRequiredPermission) {
        setAccessDenied(true);
        return;
      }
    }

    setAccessGranted(true);
  }, [user, isLoading, isAuthenticated, checkPermission, hasRole, options]);

  return {
    accessGranted,
    accessDenied,
    isLoading,
    user,
  };
}
