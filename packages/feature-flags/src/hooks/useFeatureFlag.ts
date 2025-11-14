'use client';

/**
 * Feature Flag Hook
 * 
 * React hook for client-side feature flag evaluation and management.
 * Provides real-time feature flag checking with caching and context awareness.
 */

import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  FeatureFlagEvaluationContext,
  FeatureFlagResult,
  UseFeatureFlagOptions,
  FeatureFlagCacheEntry,
  FeatureFlagCacheStats,
} from '../types';

// Cache for feature flag results
const featureFlagCache = new Map<string, FeatureFlagCacheEntry>();

// Default cache TTL (5 minutes)
const DEFAULT_CACHE_TTL = 5 * 60 * 1000;

export interface FeatureFlagClientConfig {
  apiBaseUrl?: string;
  cacheTtl?: number;
  retryAttempts?: number;
  retryDelay?: number;
}

// Global configuration
let globalConfig: FeatureFlagClientConfig = {
  apiBaseUrl: '/api/feature-flags',
  cacheTtl: DEFAULT_CACHE_TTL,
  retryAttempts: 3,
  retryDelay: 1000,
};

/**
 * Configure the feature flag client
 */
export function configureFeatureFlagClient(config: FeatureFlagClientConfig): void {
  globalConfig = { ...globalConfig, ...config };
}

/**
 * Get current configuration
 */
export function getFeatureFlagConfig(): FeatureFlagClientConfig {
  return { ...globalConfig };
}

export function useFeatureFlag(
  flagName: string,
  options: UseFeatureFlagOptions = {}
): FeatureFlagResult {
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastChecked, setLastChecked] = useState<Date | null>(null);

  // Build context from options
  const context = useMemo((): FeatureFlagEvaluationContext => {
    return options.context || {};
  }, [options.context]);

  // Check cache first
  const getCachedResult = useCallback((flagName: string, context: FeatureFlagEvaluationContext): boolean | null => {
    const cacheKey = `${flagName}-${JSON.stringify(context)}`;
    const cached = featureFlagCache.get(cacheKey);
    
    if (cached && Date.now() - cached.timestamp < (globalConfig.cacheTtl || DEFAULT_CACHE_TTL)) {
      // Check if context is similar enough
      const contextMatch = JSON.stringify(cached.context) === JSON.stringify(context);
      if (contextMatch) {
        return cached.result;
      }
    }
    
    return null;
  }, []);

  // Set cache result
  const setCachedResult = useCallback((flagName: string, context: FeatureFlagEvaluationContext, result: boolean) => {
    const cacheKey = `${flagName}-${JSON.stringify(context)}`;
    featureFlagCache.set(cacheKey, {
      result,
      timestamp: Date.now(),
      context: { ...context },
    });
  }, []);

  // Check feature flag from API
  const checkFeatureFlag = useCallback(async (flagName: string, context: FeatureFlagEvaluationContext): Promise<boolean> => {
    const maxRetries = globalConfig.retryAttempts || 3;
    const retryDelay = globalConfig.retryDelay || 1000;
    
    for (let attempt = 0; attempt < maxRetries; attempt++) {
      try {
        const response = await fetch(`${globalConfig.apiBaseUrl}/check`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            flagName,
            context,
          }),
        });

        if (!response.ok) {
          throw new Error(`Failed to check feature flag: ${response.statusText}`);
        }

        const data = await response.json();
        return data.isEnabled || false;
      } catch (error) {
        if (attempt === maxRetries - 1) {
          throw error;
        }
        
        // Wait before retrying
        await new Promise(resolve => setTimeout(resolve, retryDelay * (attempt + 1)));
      }
    }
    
    return false;
  }, []);

  // Main effect to check feature flag
  useEffect(() => {
    let isMounted = true;

    const checkFlag = async () => {
      try {
        setIsLoading(true);
        setError(null);

        // Check cache first
        const cachedResult = getCachedResult(flagName, context);
        if (cachedResult !== null) {
          if (isMounted) {
            setLastChecked(new Date());
            setIsLoading(false);
          }
          return;
        }

        // Fetch from API
        const result = await checkFeatureFlag(flagName, context);
        
        if (isMounted) {
          setCachedResult(flagName, context, result);
          setLastChecked(new Date());
          setIsLoading(false);
        }
      } catch (error) {
        if (isMounted) {
          setError(error instanceof Error ? error.message : 'Unknown error');
          setIsLoading(false);
        }
      }
    };

    checkFlag();

    // Set up refetch interval if specified
    let intervalId: NodeJS.Timeout | null = null;
    if (options.refetchInterval && options.refetchInterval > 0) {
      intervalId = setInterval(checkFlag, options.refetchInterval);
    }

    return () => {
      isMounted = false;
      if (intervalId) {
        clearInterval(intervalId);
      }
    };
  }, [flagName, context, options.refetchInterval, getCachedResult, setCachedResult, checkFeatureFlag]);

  // Get the final result
  const isEnabled = useMemo(() => {
    if (isLoading) {
      return options.fallback || false;
    }

    if (error) {
      return options.fallback || false;
    }

    const cachedResult = getCachedResult(flagName, context);
    return cachedResult !== null ? cachedResult : (options.fallback || false);
  }, [isLoading, error, flagName, context, options.fallback, getCachedResult]);

  return {
    isEnabled,
    isLoading,
    error,
    lastChecked,
  };
}

/**
 * Hook to check multiple feature flags at once
 */
export function useFeatureFlags(
  flagNames: string[],
  options: UseFeatureFlagOptions = {}
): Record<string, FeatureFlagResult> {
  const results: Record<string, FeatureFlagResult> = {};

  for (const flagName of flagNames) {
    results[flagName] = useFeatureFlag(flagName, options);
  }

  return results;
}

/**
 * Hook to get all enabled features for the current context
 */
export function useEnabledFeatures(options: UseFeatureFlagOptions = {}): {
  features: string[];
  isLoading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
} {
  const [features, setFeatures] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const context = useMemo((): FeatureFlagEvaluationContext => {
    return options.context || {};
  }, [options.context]);

  const fetchEnabledFeatures = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      const response = await fetch(`${globalConfig.apiBaseUrl}/enabled`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ context }),
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch enabled features: ${response.statusText}`);
      }

      const data = await response.json();
      setFeatures(data.features || []);
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Unknown error');
    } finally {
      setIsLoading(false);
    }
  }, [context]);

  useEffect(() => {
    fetchEnabledFeatures();

    // Set up refetch interval if specified
    let intervalId: NodeJS.Timeout | null = null;
    if (options.refetchInterval && options.refetchInterval > 0) {
      intervalId = setInterval(fetchEnabledFeatures, options.refetchInterval);
    }

    return () => {
      if (intervalId) {
        clearInterval(intervalId);
      }
    };
  }, [fetchEnabledFeatures, options.refetchInterval]);

  return {
    features,
    isLoading,
    error,
    refetch: fetchEnabledFeatures,
  };
}

/**
 * Clear feature flag cache
 */
export function clearFeatureFlagCache(flagName?: string): void {
  if (flagName) {
    // Clear specific flag cache
    const keysToDelete: string[] = [];
    for (const [key] of featureFlagCache) {
      if (key.startsWith(`${flagName}-`)) {
        keysToDelete.push(key);
      }
    }
    keysToDelete.forEach(key => featureFlagCache.delete(key));
  } else {
    // Clear all cache
    featureFlagCache.clear();
  }
}

/**
 * Get cache statistics
 */
export function getFeatureFlagCacheStats(): FeatureFlagCacheStats {
  const keys = Array.from(featureFlagCache.keys());
  const timestamps = Array.from(featureFlagCache.values()).map(entry => entry.timestamp);
  
  return {
    size: featureFlagCache.size,
    keys,
    oldestEntry: timestamps.length > 0 ? new Date(Math.min(...timestamps)) : null,
    newestEntry: timestamps.length > 0 ? new Date(Math.max(...timestamps)) : null,
  };
}
