'use client';

import { useAuth } from '@/hooks/useAuth';
import { useRouter } from 'next/navigation';
import { useEffect, ReactNode } from 'react';

interface RoleGuardProps {
  children: ReactNode;
  allowedRoles: string[];
  fallbackPath?: string;
  fallbackComponent?: ReactNode;
}

export function RoleGuard({
  children,
  allowedRoles,
  fallbackPath = '/dashboard',
  fallbackComponent,
}: RoleGuardProps) {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (isLoading) return; // Still loading

    if (!user) {
      // User not authenticated, redirect to login
      router.push('/auth/login');
      return;
    }

    if (!allowedRoles.includes(user.role)) {
      // User doesn't have required role
      if (fallbackComponent) {
        return; // Will render fallback component
      } else {
        router.push(fallbackPath);
        return;
      }
    }
  }, [user, isLoading, allowedRoles, fallbackPath, router]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Checking permissions...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-destructive mb-4">
            Authentication Required
          </h2>
          <p className="text-muted-foreground mb-4">
            Please log in to access this page.
          </p>
        </div>
      </div>
    );
  }

  if (!allowedRoles.includes(user.role)) {
    if (fallbackComponent) {
      return <>{fallbackComponent}</>;
    }

    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-destructive mb-4">
            Access Denied
          </h2>
          <p className="text-muted-foreground mb-4">
            You don't have permission to access this page. Required role:{' '}
            {allowedRoles.join(' or ')}.
          </p>
          <p className="text-sm text-muted-foreground">
            Your current role: <span className="font-medium">{user.role}</span>
          </p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}

// Convenience components for common role checks
export function AdminOnly({
  children,
  fallbackPath,
  fallbackComponent,
}: Omit<RoleGuardProps, 'allowedRoles'>) {
  return (
    <RoleGuard
      allowedRoles={['tenant_admin', 'super_admin']}
      fallbackPath={fallbackPath}
      fallbackComponent={fallbackComponent}
    >
      {children}
    </RoleGuard>
  );
}

export function OwnerOnly({
  children,
  fallbackPath,
  fallbackComponent,
}: Omit<RoleGuardProps, 'allowedRoles'>) {
  return (
    <RoleGuard
      allowedRoles={['tenant_admin', 'super_admin']}
      fallbackPath={fallbackPath}
      fallbackComponent={fallbackComponent}
    >
      {children}
    </RoleGuard>
  );
}

export function SuperAdminOnly({
  children,
  fallbackPath,
  fallbackComponent,
}: Omit<RoleGuardProps, 'allowedRoles'>) {
  return (
    <RoleGuard
      allowedRoles={['super_admin']}
      fallbackPath={fallbackPath}
      fallbackComponent={fallbackComponent}
    >
      {children}
    </RoleGuard>
  );
}
