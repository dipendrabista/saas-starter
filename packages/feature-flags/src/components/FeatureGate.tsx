'use client';

/**
 * Feature Gate Component
 * 
 * React component for conditionally rendering content based on feature flags.
 * Provides a clean way to show/hide features in the UI.
 */

import React from 'react';
import { useFeatureFlag } from '../hooks/useFeatureFlag';
import { FeatureGateProps, FeatureFlagEvaluationContext } from '../types';

/**
 * Feature Gate - Conditionally render content based on feature flag
 */
export function FeatureGate({
  flag,
  fallback = false,
  context,
  children,
  fallbackContent = null,
  loadingContent = null,
  errorContent = null,
  showLoading = false,
  showError = false,
}: FeatureGateProps): React.ReactElement | null {
  const { isEnabled, isLoading, error } = useFeatureFlag(flag, {
    fallback,
    context,
  });

  // Show loading state if requested
  if (isLoading && showLoading) {
    return <>{loadingContent}</>;
  }

  // Show error state if requested
  if (error && showError) {
    return <>{errorContent}</>;
  }

  // Show content if feature is enabled
  if (isEnabled) {
    return <>{children}</>;
  }

  // Show fallback content if feature is disabled
  return <>{fallbackContent}</>;
}

/**
 * Feature Gate with loading and error states
 */
export function FeatureGateWithStates({
  flag,
  fallback = false,
  context,
  children,
  fallbackContent = null,
  loadingContent = <div className="animate-pulse bg-muted h-4 w-full rounded" />,
  errorContent = <div className="text-destructive text-sm">Feature unavailable</div>,
}: FeatureGateProps): React.ReactElement | null {
  return (
    <FeatureGate
      flag={flag}
      fallback={fallback}
      context={context}
      children={children}
      fallbackContent={fallbackContent}
      loadingContent={loadingContent}
      errorContent={errorContent}
      showLoading={true}
      showError={true}
    />
  );
}

/**
 * Feature Gate for development/debugging
 */
export function FeatureGateDebug({
  flag,
  fallback = false,
  context,
  children,
  fallbackContent = null,
}: FeatureGateProps): React.ReactElement | null {
  const { isEnabled, isLoading, error, lastChecked } = useFeatureFlag(flag, {
    fallback,
    context,
  });

  if (process.env.NODE_ENV !== 'development') {
    // In production, behave like regular FeatureGate
    return (
      <FeatureGate
        flag={flag}
        fallback={fallback}
        context={context}
        children={children}
        fallbackContent={fallbackContent}
      />
    );
  }

  // In development, show debug info
  return (
    <div className="border-2 border-dashed border-yellow-400 p-2 m-2 bg-yellow-50 dark:bg-yellow-900/20">
      <div className="text-xs text-yellow-800 dark:text-yellow-200 mb-2">
        <strong>Feature Flag Debug:</strong> {flag}
      </div>
      <div className="text-xs text-yellow-700 dark:text-yellow-300 space-y-1">
        <div>Status: {isLoading ? 'Loading...' : isEnabled ? 'Enabled' : 'Disabled'}</div>
        {error && <div>Error: {error}</div>}
        {lastChecked && <div>Last checked: {lastChecked.toLocaleTimeString()}</div>}
        <div>Fallback: {fallback ? 'Yes' : 'No'}</div>
      </div>
      {isEnabled ? (
        <div className="mt-2 border-t border-yellow-400 pt-2">
          {children}
        </div>
      ) : (
        <div className="mt-2 border-t border-yellow-400 pt-2">
          {fallbackContent}
        </div>
      )}
    </div>
  );
}

/**
 * Higher-order component for feature gating
 */
export function withFeatureGate<P extends object>(
  Component: React.ComponentType<P>,
  flag: string,
  options: {
    fallback?: boolean;
    context?: FeatureFlagEvaluationContext;
    fallbackComponent?: React.ComponentType<P>;
  } = {}
) {
  const WrappedComponent = (props: P) => {
    const { isEnabled } = useFeatureFlag(flag, {
      fallback: options.fallback,
      context: options.context,
    });

    if (isEnabled) {
      return <Component {...props} />;
    }

    if (options.fallbackComponent) {
      return <options.fallbackComponent {...props} />;
    }

    return null;
  };

  WrappedComponent.displayName = `withFeatureGate(${Component.displayName || Component.name})`;
  
  return WrappedComponent;
}

/**
 * Hook for feature gate logic
 */
export function useFeatureGate(
  flag: string,
  fallback: boolean = false,
  context?: FeatureFlagEvaluationContext
): {
  isEnabled: boolean;
  isLoading: boolean;
  error: string | null;
  render: (content: React.ReactNode, fallbackContent?: React.ReactNode) => React.ReactElement | null;
} {
  const { isEnabled, isLoading, error } = useFeatureFlag(flag, {
    fallback,
    context,
  });

  const render = (content: React.ReactNode, fallbackContent?: React.ReactNode) => {
    if (isLoading) {
      return <div className="animate-pulse bg-muted h-4 w-full rounded" />;
    }

    if (error) {
      return <div className="text-destructive text-sm">Feature unavailable</div>;
    }

    return isEnabled ? <>{content}</> : <>{fallbackContent}</>;
  };

  return {
    isEnabled,
    isLoading,
    error,
    render,
  };
}
