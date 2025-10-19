import { logger } from '@/lib/logger';
/**
 * Performance Analytics
 * 
 * Tracks and analyzes application performance metrics
 */

export interface PerformanceMetrics {
  pageLoadTime: number;
  firstContentfulPaint: number;
  largestContentfulPaint: number;
  cumulativeLayoutShift: number;
  firstInputDelay: number;
  timeToInteractive: number;
  memoryUsage?: number;
  networkLatency?: number;
}

export interface PerformanceEvent {
  type: 'page_load' | 'api_call' | 'user_interaction' | 'error';
  name: string;
  duration: number;
  timestamp: Date;
  metadata?: Record<string, any>;
}

class PerformanceAnalytics {
  private metrics: PerformanceMetrics[] = [];
  private events: PerformanceEvent[] = [];
  private observers: PerformanceObserver[] = [];

  constructor() {
    this.initializeObservers();
  }

  private initializeObservers() {
    if (typeof window === 'undefined') return;

    // Observe navigation timing
    if ('PerformanceObserver' in window) {
      const navObserver = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (entry.entryType === 'navigation') {
            this.trackPageLoad(entry as PerformanceNavigationTiming);
          }
        }
      });
      navObserver.observe({ entryTypes: ['navigation'] });
      this.observers.push(navObserver);

      // Observe paint timing
      const paintObserver = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (entry.entryType === 'paint') {
            this.trackPaintMetric(entry as PerformancePaintTiming);
          }
        }
      });
      paintObserver.observe({ entryTypes: ['paint'] });
      this.observers.push(paintObserver);

      // Observe layout shift
      const clsObserver = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (entry.entryType === 'layout-shift') {
            this.trackLayoutShift(entry as PerformanceEntry);
          }
        }
      });
      clsObserver.observe({ entryTypes: ['layout-shift'] });
      this.observers.push(clsObserver);
    }
  }

  private trackPageLoad(entry: PerformanceNavigationTiming) {
    const metrics: PerformanceMetrics = {
      pageLoadTime: entry.loadEventEnd - entry.fetchStart,
      firstContentfulPaint: 0, // Will be set by paint observer
      largestContentfulPaint: 0,
      cumulativeLayoutShift: 0,
      firstInputDelay: 0,
      timeToInteractive: entry.domInteractive - entry.fetchStart,
    };

    this.metrics.push(metrics);
    this.emitEvent('page_load', 'Page Load', metrics.pageLoadTime);
  }

  private trackPaintMetric(entry: PerformancePaintTiming) {
    const latestMetrics = this.metrics[this.metrics.length - 1];
    if (!latestMetrics) return;

    if (entry.name === 'first-contentful-paint') {
      latestMetrics.firstContentfulPaint = entry.startTime;
    }
  }

  private trackLayoutShift(entry: PerformanceEntry) {
    const latestMetrics = this.metrics[this.metrics.length - 1];
    if (!latestMetrics) return;

    // Type assertion for LayoutShift entry which has a value property
    const layoutShiftEntry = entry as PerformanceEntry & { value?: number };
    latestMetrics.cumulativeLayoutShift += layoutShiftEntry.value || 0;
  }

  public trackEvent(type: PerformanceEvent['type'], name: string, duration: number, metadata?: Record<string, any>) {
    const event: PerformanceEvent = {
      type,
      name,
      duration,
      timestamp: new Date(),
      metadata,
    };

    this.events.push(event);
    this.emitEvent(type, name, duration, metadata);
  }

  public trackApiCall(url: string, duration: number, status: number) {
    this.trackEvent('api_call', `API: ${url}`, duration, { url, status });
  }

  public trackUserInteraction(action: string, duration: number) {
    this.trackEvent('user_interaction', action, duration);
  }

  public trackError(error: Error, context?: string) {
    this.trackEvent('error', error.message, 0, { 
      stack: error.stack, 
      context,
      name: error.name 
    });
  }

  public getMetrics(): PerformanceMetrics[] {
    return [...this.metrics];
  }

  public getEvents(): PerformanceEvent[] {
    return [...this.events];
  }

  public getAveragePageLoadTime(): number {
    if (this.metrics.length === 0) return 0;
    const total = this.metrics.reduce((sum, metric) => sum + metric.pageLoadTime, 0);
    return total / this.metrics.length;
  }

  public getSlowestPages(limit: number = 5): Array<{ url: string; loadTime: number }> {
    // This would need to be implemented with URL tracking
    return [];
  }

  public getPerformanceScore(): number {
    if (this.metrics.length === 0) return 0;

    const latest = this.metrics[this.metrics.length - 1];
    let score = 100;

    // Deduct points for slow metrics
    if (latest.pageLoadTime > 3000) score -= 20;
    if (latest.firstContentfulPaint > 1500) score -= 15;
    if (latest.cumulativeLayoutShift > 0.1) score -= 10;
    if (latest.timeToInteractive > 5000) score -= 15;

    return Math.max(0, score);
  }

  public exportData(): string {
    return JSON.stringify({
      metrics: this.metrics,
      events: this.events,
      summary: {
        averagePageLoadTime: this.getAveragePageLoadTime(),
        performanceScore: this.getPerformanceScore(),
        totalEvents: this.events.length,
        totalPageLoads: this.metrics.length,
      },
    }, null, 2);
  }

  public clear() {
    this.metrics = [];
    this.events = [];
  }

  public destroy() {
    this.observers.forEach(observer => observer.disconnect());
    this.observers = [];
  }

  private emitEvent(type: string, name: string, duration: number, metadata?: Record<string, any>) {
    // Emit to analytics service, console, or custom handler
    if (process.env.NODE_ENV === 'development') {
      logger.info(`[Performance] ${type}: ${name} (${duration}ms)`, metadata);
    }

    // Send to analytics service in production
    if (process.env.NODE_ENV === 'production') {
      // Example: Send to analytics service
      // analytics.track('performance_event', { type, name, duration, metadata });
    }
  }
}

// Singleton instance
export const performanceAnalytics = new PerformanceAnalytics();

// React hook for performance tracking
export function usePerformanceTracking() {
  const trackApiCall = (url: string, duration: number, status: number) => {
    performanceAnalytics.trackApiCall(url, duration, status);
  };

  const trackUserInteraction = (action: string, duration: number) => {
    performanceAnalytics.trackUserInteraction(action, duration);
  };

  const trackError = (error: Error, context?: string) => {
    performanceAnalytics.trackError(error, context);
  };

  return {
    trackApiCall,
    trackUserInteraction,
    trackError,
    getMetrics: () => performanceAnalytics.getMetrics(),
    getEvents: () => performanceAnalytics.getEvents(),
    getPerformanceScore: () => performanceAnalytics.getPerformanceScore(),
    exportData: () => performanceAnalytics.exportData(),
  };
}
