'use client';

import { useAuth } from '@/hooks/useAuth';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';

export default function TenantLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (isLoading) return; // Still loading

    if (!user) {
      // Check if we're on a subdomain
      const hostname = window.location.hostname;
      const isSubdomain =
        hostname.includes('.localhost') && hostname !== 'localhost';

      if (isSubdomain) {
        // No valid localStorage data, redirect to main domain for authentication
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

    // Check if user has admin role
    if (user.role !== 'ADMIN' && user.role !== 'SUPER_ADMIN') {
      router.push('/dashboard');
      return;
    }
  }, [user, isLoading, router]);

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="h-32 w-32 animate-spin rounded-full border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background">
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
