'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/hooks/useAuth';

export default function DebugUserInfoPage() {
  const { user } = useAuth();
  const [debugInfo, setDebugInfo] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchDebugInfo = async () => {
      try {
        const response = await fetch('/api/debug/user-info');
        const data = await response.json();

        if (data.success) {
          setDebugInfo(data);
        } else {
          setError(data.error);
        }
      } catch (err) {
        setError('Failed to fetch debug info');
      }
    };

    if (user) {
      fetchDebugInfo();
    }
  }, [user]);

  if (!user) {
    return <div className="p-8">Please login first</div>;
  }

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">Debug User Information</h1>

      <div className="space-y-6">
        <div className="bg-muted p-4 rounded-lg">
          <h2 className="text-lg font-semibold mb-2">Frontend Auth State</h2>
          <pre className="text-sm">{JSON.stringify(user, null, 2)}</pre>
        </div>

        {debugInfo && (
          <div className="bg-blue-500/20 p-4 rounded-lg">
            <h2 className="text-lg font-semibold mb-2">Backend User Info</h2>
            <pre className="text-sm">{JSON.stringify(debugInfo, null, 2)}</pre>
          </div>
        )}

        {error && (
          <div className="bg-red-500/100/20 p-4 rounded-lg">
            <h2 className="text-lg font-semibold mb-2">Error</h2>
            <p className="text-red-600 dark:text-red-400">{error}</p>
          </div>
        )}

        <div className="bg-yellow-500/100/20 p-4 rounded-lg">
          <h2 className="text-lg font-semibold mb-2">Redirect Test</h2>
          <p className="mb-2">Current user should redirect to:</p>
          {debugInfo?.user?.tenant?.subdomain ? (
            <p className="font-mono text-sm">
              http://{debugInfo.user.tenant.subdomain}.localhost:3000/dashboard
            </p>
          ) : (
            <p className="text-red-600 dark:text-red-400">No tenant subdomain found</p>
          )}
        </div>

        <div className="bg-green-500/100/20 p-4 rounded-lg">
          <h2 className="text-lg font-semibold mb-2">Test Actions</h2>
          <div className="space-y-2">
            <button
              onClick={async () => {
                try {
                  await fetch('/api/debug/logout', { method: 'POST' });
                  localStorage.clear();
                  window.location.href = '/auth/login';
                } catch (err) {
                  console.error('Logout failed:', err);
                }
              }}
              className="bg-red-500/100 text-white px-4 py-2 rounded hover:bg-red-600"
            >
              Logout & Test Fresh Login
            </button>
            <p className="text-sm text-muted-foreground">
              This will clear all auth data and redirect to login page
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
