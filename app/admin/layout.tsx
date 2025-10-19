'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import { logger } from '@/lib/logger';

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const checkAuth = async () => {
      try {
        // Get token from localStorage (Google OAuth) or cookies
        const accessToken = localStorage.getItem('access_token');

        // Check if user is authenticated
        const headers: HeadersInit = {
          'Content-Type': 'application/json',
        };

        // Add Authorization header if token exists in localStorage
        if (accessToken) {
          headers['Authorization'] = `Bearer ${accessToken}`;
        }

        const response = await fetch('/api/auth/me', {
          credentials: 'include', // For cookie-based auth
          headers,
        });

        if (response.ok) {
          const data = await response.json();

          // Check if user is admin or super admin
          if (
            data.user &&
            (data.user.role === 'tenant_admin' || data.user.role === 'super_admin')
          ) {
            setIsAuthenticated(true);
          } else {
            // Not an admin, redirect to dashboard
            router.push('/dashboard');
            return;
          }
        } else {
          // Not authenticated, redirect to login
          router.push('/auth/login?redirect=/admin');
          return;
        }
      } catch (error) {
        logger.error('Auth check failed:', error as Error);
        router.push('/auth/login?redirect=/admin');
        return;
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, [router]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Checking authentication...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null; // Will be redirected by useEffect
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="flex">
        <Sidebar />
        <main className="flex-1 p-6">
          <div className="max-w-7xl mx-auto">{children}</div>
        </main>
      </div>
    </div>
  );
}
