/**
 * Performance Monitor Component
 *
 * Monitors and reports performance metrics for the application
 */

'use client';

import React, { useEffect, useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useTenant } from '@/hooks/useTenant';
import { logger } from '@/lib/logger';

interface PerformanceMetrics {
  pageLoadTime: number;
  firstContentfulPaint: number;
  largestContentfulPaint: number;
  firstInputDelay: number;
  cumulativeLayoutShift: number;
  timeToInteractive: number;
  memoryUsage?: number;
  connectionType?: string;
}

interface PerformanceMonitorProps {
  enabled?: boolean;
  reportInterval?: number; // in milliseconds
  onMetricsUpdate?: (metrics: PerformanceMetrics) => void;
}

export function PerformanceMonitor({
  enabled = true,
  reportInterval = 30000, // 30 seconds
  onMetricsUpdate,
}: PerformanceMonitorProps) {
  const { user } = useAuth();
  const { tenant } = useTenant();
  const [metrics, setMetrics] = useState<PerformanceMetrics | null>(null);

  useEffect(() => {
    if (!enabled || typeof window === 'undefined') return;

    let observer: PerformanceObserver | null = null;
    let reportTimer: NodeJS.Timeout | null = null;

    const collectMetrics = async (): Promise<PerformanceMetrics> => {
      const navigation = performance.getEntriesByType(
        'navigation'
      )[0] as PerformanceNavigationTiming;
      const paintEntries = performance.getEntriesByType('paint');

      // Core Web Vitals
      const fcp =
        paintEntries.find((entry) => entry.name === 'first-contentful-paint')
          ?.startTime || 0;
      const lcp = await getLargestContentfulPaint();
      const fid = await getFirstInputDelay();
      const cls = await getCumulativeLayoutShift();
      const tti = await getTimeToInteractive();

      // Memory usage (if available)
      const memory = (performance as any).memory;
      const memoryUsage = memory
        ? memory.usedJSHeapSize / 1024 / 1024
        : undefined; // MB

      // Connection type
      const connection = (navigator as any).connection;
      const connectionType = connection ? connection.effectiveType : undefined;

      return {
        pageLoadTime: navigation.loadEventEnd - navigation.fetchStart,
        firstContentfulPaint: fcp,
        largestContentfulPaint: lcp,
        firstInputDelay: fid,
        cumulativeLayoutShift: cls,
        timeToInteractive: tti,
        memoryUsage,
        connectionType,
      };
    };

    const getLargestContentfulPaint = async (): Promise<number> => {
      return new Promise((resolve) => {
        if ('PerformanceObserver' in window) {
          const observer = new PerformanceObserver((list) => {
            const entries = list.getEntries();
            const lastEntry = entries[entries.length - 1];
            resolve(lastEntry.startTime);
          });
          observer.observe({ entryTypes: ['largest-contentful-paint'] });

          // Fallback timeout
          setTimeout(() => {
            observer.disconnect();
            resolve(0);
          }, 5000);
        } else {
          resolve(0);
        }
      });
    };

    const getFirstInputDelay = async (): Promise<number> => {
      return new Promise((resolve) => {
        if ('PerformanceObserver' in window) {
          const observer = new PerformanceObserver((list) => {
            const entries = list.getEntries();
            const firstInput = entries[0];
            resolve(firstInput.processingStart - firstInput.startTime);
          });
          observer.observe({ entryTypes: ['first-input'] });

          // Fallback timeout
          setTimeout(() => {
            observer.disconnect();
            resolve(0);
          }, 10000);
        } else {
          resolve(0);
        }
      });
    };

    const getCumulativeLayoutShift = async (): Promise<number> => {
      return new Promise((resolve) => {
        if ('PerformanceObserver' in window) {
          let clsValue = 0;
          const observer = new PerformanceObserver((list) => {
            for (const entry of list.getEntries()) {
              if (!(entry as any).hadRecentInput) {
                clsValue += (entry as any).value;
              }
            }
          });
          observer.observe({ entryTypes: ['layout-shift'] });

          // Report final CLS value after page load
          setTimeout(() => {
            observer.disconnect();
            resolve(clsValue);
          }, 5000);
        } else {
          resolve(0);
        }
      });
    };

    const getTimeToInteractive = async (): Promise<number> => {
      return new Promise((resolve) => {
        const navigation = performance.getEntriesByType(
          'navigation'
        )[0] as PerformanceNavigationTiming;

        // Simple TTI calculation based on DOM content loaded
        const domContentLoaded =
          navigation.domContentLoadedEventEnd - navigation.fetchStart;

        // Add some buffer for JavaScript execution
        const tti = domContentLoaded + 1000; // 1 second buffer
        resolve(tti);
      });
    };

    const reportMetrics = async () => {
      try {
        const currentMetrics = await collectMetrics();
        setMetrics(currentMetrics);

        if (onMetricsUpdate) {
          onMetricsUpdate(currentMetrics);
        }

        // Report to server
        await fetch('/api/analytics/performance', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            ...currentMetrics,
            userId: user?.id,
            tenantId: tenant?.id,
            url: window.location.href,
            userAgent: navigator.userAgent,
            timestamp: new Date().toISOString(),
          }),
        });
      } catch (error) {
        logger.error('Failed to collect performance metrics:', error as Error);
      }
    };

    // Initial metrics collection
    const initialTimer = setTimeout(() => {
      reportMetrics();
    }, 2000); // Wait 2 seconds for page to stabilize

    // Periodic reporting
    reportTimer = setInterval(reportMetrics, reportInterval);

    // Cleanup
    return () => {
      clearTimeout(initialTimer);
      if (reportTimer) clearInterval(reportTimer);
      if (observer) observer.disconnect();
    };
  }, [enabled, reportInterval, onMetricsUpdate, user?.id, tenant?.id]);

  // This component doesn't render anything
  return null;
}

// Hook for accessing performance metrics
export function usePerformanceMetrics() {
  const [metrics, setMetrics] = useState<PerformanceMetrics | null>(null);

  const updateMetrics = (newMetrics: PerformanceMetrics) => {
    setMetrics(newMetrics);
  };

  return { metrics, updateMetrics };
}

// Performance score calculator
export function calculatePerformanceScore(metrics: PerformanceMetrics): {
  score: number;
  grade: 'A' | 'B' | 'C' | 'D' | 'F';
  recommendations: string[];
} {
  const recommendations: string[] = [];
  let score = 100;

  // FCP scoring (0-3s is good)
  if (metrics.firstContentfulPaint > 3000) {
    score -= 20;
    recommendations.push(
      'Improve First Contentful Paint - optimize critical rendering path'
    );
  }

  // LCP scoring (0-2.5s is good)
  if (metrics.largestContentfulPaint > 2500) {
    score -= 25;
    recommendations.push(
      'Improve Largest Contentful Paint - optimize images and fonts'
    );
  }

  // FID scoring (0-100ms is good)
  if (metrics.firstInputDelay > 100) {
    score -= 20;
    recommendations.push(
      'Improve First Input Delay - reduce JavaScript execution time'
    );
  }

  // CLS scoring (0-0.1 is good)
  if (metrics.cumulativeLayoutShift > 0.1) {
    score -= 15;
    recommendations.push(
      'Improve Cumulative Layout Shift - add size attributes to images'
    );
  }

  // TTI scoring (0-3.8s is good)
  if (metrics.timeToInteractive > 3800) {
    score -= 20;
    recommendations.push(
      'Improve Time to Interactive - optimize JavaScript loading'
    );
  }

  // Determine grade
  let grade: 'A' | 'B' | 'C' | 'D' | 'F';
  if (score >= 90) grade = 'A';
  else if (score >= 80) grade = 'B';
  else if (score >= 70) grade = 'C';
  else if (score >= 60) grade = 'D';
  else grade = 'F';

  return { score: Math.max(0, score), grade, recommendations };
}
