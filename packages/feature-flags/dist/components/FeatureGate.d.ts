/**
 * Feature Gate Component
 *
 * React component for conditionally rendering content based on feature flags.
 * Provides a clean way to show/hide features in the UI.
 */
import React from 'react';
import { FeatureGateProps, FeatureFlagEvaluationContext } from '../types';
/**
 * Feature Gate - Conditionally render content based on feature flag
 */
export declare function FeatureGate({ flag, fallback, context, children, fallbackContent, loadingContent, errorContent, showLoading, showError, }: FeatureGateProps): React.ReactElement | null;
/**
 * Feature Gate with loading and error states
 */
export declare function FeatureGateWithStates({ flag, fallback, context, children, fallbackContent, loadingContent, errorContent, }: FeatureGateProps): React.ReactElement | null;
/**
 * Feature Gate for development/debugging
 */
export declare function FeatureGateDebug({ flag, fallback, context, children, fallbackContent, }: FeatureGateProps): React.ReactElement | null;
/**
 * Higher-order component for feature gating
 */
export declare function withFeatureGate<P extends object>(Component: React.ComponentType<P>, flag: string, options?: {
    fallback?: boolean;
    context?: FeatureFlagEvaluationContext;
    fallbackComponent?: React.ComponentType<P>;
}): {
    (props: P): import("react/jsx-runtime").JSX.Element | null;
    displayName: string;
};
/**
 * Hook for feature gate logic
 */
export declare function useFeatureGate(flag: string, fallback?: boolean, context?: FeatureFlagEvaluationContext): {
    isEnabled: boolean;
    isLoading: boolean;
    error: string | null;
    render: (content: React.ReactNode, fallbackContent?: React.ReactNode) => React.ReactElement | null;
};
//# sourceMappingURL=FeatureGate.d.ts.map