/**
 * Performance Dashboard Component
 *
 * Displays real-time performance metrics and Core Web Vitals
 */

'use client';

import React, { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/common/Card';
import { H2, H3, P } from '@/components/common/Typography';
import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import {
  TrendingUp,
  TrendingDown,
  Clock,
  Zap,
  Target,
  Activity,
  RefreshCw,
  Download,
  AlertTriangle,
  CheckCircle,
  XCircle,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/hooks/useAuth';
import { useTenant } from '@/hooks/useTenant';
import { calculatePerformanceScore } from '@/components/common/PerformanceMonitor';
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

interface PerformanceStats {
  totalRecords: number;
  averagePageLoadTime: number;
  averageFirstContentfulPaint: number;
  averageLargestContentfulPaint: number;
  averageFirstInputDelay: number;
  averageCumulativeLayoutShift: number;
  averageTimeToInteractive: number;
  averageMemoryUsage: number;
  p95PageLoadTime: number;
  p95FirstContentfulPaint: number;
  p95LargestContentfulPaint: number;
}

interface CoreWebVitals {
  fcp: { good: number; needsImprovement: number; poor: number };
  lcp: { good: number; needsImprovement: number; poor: number };
  fid: { good: number; needsImprovement: number; poor: number };
  cls: { good: number; needsImprovement: number; poor: number };
}

export function PerformanceDashboard() {
  const { user } = useAuth();
  const { tenant } = useTenant();
  const [stats, setStats] = useState<PerformanceStats | null>(null);
  const [coreWebVitals, setCoreWebVitals] = useState<CoreWebVitals | null>(
    null
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedPeriod, setSelectedPeriod] = useState<
    '1d' | '7d' | '30d' | '90d'
  >('7d');

  // Fetch performance data
  const fetchPerformanceData = async () => {
    try {
      setLoading(true);
      setError(null);

      const params = new URLSearchParams({
        period: selectedPeriod,
        tenantId: tenant?.id || '',
      });

      const response = await fetch(`/api/analytics/performance?${params}`);
      const result = await response.json();

      if (result.success) {
        setStats(result.data.stats);
        setCoreWebVitals(result.data.coreWebVitals);
      } else {
        setError(result.error || 'Failed to fetch performance data');
      }
    } catch (err) {
      setError('Failed to fetch performance data');
      logger.error('Error fetching performance data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPerformanceData();
  }, [selectedPeriod, tenant?.id]);

  // Format time values
  const formatTime = (ms: number) => {
    if (ms < 1000) return `${Math.round(ms)}ms`;
    return `${(ms / 1000).toFixed(1)}s`;
  };

  // Get performance grade
  const getPerformanceGrade = (
    value: number,
    thresholds: { good: number; needsImprovement: number }
  ) => {
    if (value <= thresholds.good)
      return { grade: 'A', color: 'text-green-600 dark:text-green-400', bg: 'bg-green-500/100/20' };
    if (value <= thresholds.needsImprovement)
      return { grade: 'B', color: 'text-yellow-600 dark:text-yellow-400', bg: 'bg-yellow-500/100/20' };
    return { grade: 'C', color: 'text-red-600 dark:text-red-400', bg: 'bg-red-500/100/20' };
  };

  // Get Core Web Vitals status
  const getCWVStatus = (metric: {
    good: number;
    needsImprovement: number;
    poor: number;
  }) => {
    const total = metric.good + metric.needsImprovement + metric.poor;
    if (total === 0)
      return { status: 'No Data', icon: XCircle, color: 'text-muted-foreground' };

    const goodPercentage = (metric.good / total) * 100;
    if (goodPercentage >= 75)
      return { status: 'Good', icon: CheckCircle, color: 'text-green-600 dark:text-green-400' };
    if (goodPercentage >= 50)
      return {
        status: 'Needs Improvement',
        icon: AlertTriangle,
        color: 'text-yellow-600 dark:text-yellow-400',
      };
    return { status: 'Poor', icon: XCircle, color: 'text-red-600 dark:text-red-400' };
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <H2>Performance Dashboard</H2>
          <div className="animate-pulse h-8 w-24 bg-muted rounded" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(8)].map((_, i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <div className="animate-pulse space-y-3">
                  <div className="h-4 bg-muted rounded w-3/4" />
                  <div className="h-8 bg-muted rounded w-1/2" />
                  <div className="h-3 bg-muted rounded w-full" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <H2>Performance Dashboard</H2>
          <Button variant="outline" onClick={fetchPerformanceData}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Retry
          </Button>
        </div>
        <Card>
          <CardContent className="p-6 text-center">
            <XCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
            <p className="text-muted-foreground">{error}</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!stats || !coreWebVitals) {
    return (
      <div className="space-y-6">
        <H2>Performance Dashboard</H2>
        <Card>
          <CardContent className="p-6 text-center">
            <Activity className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">
              No performance data available
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <H2>Performance Dashboard</H2>
          <P className="text-muted-foreground">
            Monitor your application's performance and Core Web Vitals
          </P>
        </div>
        <div className="flex items-center space-x-2">
          <select
            value={selectedPeriod}
            onChange={(e) => setSelectedPeriod(e.target.value as any)}
            className="px-3 py-2 text-sm border rounded-md bg-background"
          >
            <option value="1d">Last 24 hours</option>
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="90d">Last 90 days</option>
          </select>
          <Button variant="outline" onClick={fetchPerformanceData}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      {/* Core Web Vitals Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">
              First Contentful Paint
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-foreground">
                  {formatTime(stats.averageFirstContentfulPaint)}
                </div>
                <div className="text-xs text-muted-foreground">
                  P95: {formatTime(stats.p95FirstContentfulPaint)}
                </div>
              </div>
              <div className="text-right">
                {(() => {
                  const status = getCWVStatus(coreWebVitals.fcp);
                  const Icon = status.icon;
                  return (
                    <div className="flex items-center space-x-1">
                      <Icon className={cn('h-4 w-4', status.color)} />
                      <span className={cn('text-xs font-medium', status.color)}>
                        {status.status}
                      </span>
                    </div>
                  );
                })()}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">
              Largest Contentful Paint
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-foreground">
                  {formatTime(stats.averageLargestContentfulPaint)}
                </div>
                <div className="text-xs text-muted-foreground">
                  P95: {formatTime(stats.p95LargestContentfulPaint)}
                </div>
              </div>
              <div className="text-right">
                {(() => {
                  const status = getCWVStatus(coreWebVitals.lcp);
                  const Icon = status.icon;
                  return (
                    <div className="flex items-center space-x-1">
                      <Icon className={cn('h-4 w-4', status.color)} />
                      <span className={cn('text-xs font-medium', status.color)}>
                        {status.status}
                      </span>
                    </div>
                  );
                })()}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">
              First Input Delay
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-foreground">
                  {formatTime(stats.averageFirstInputDelay)}
                </div>
                <div className="text-xs text-muted-foreground">
                  Average delay
                </div>
              </div>
              <div className="text-right">
                {(() => {
                  const status = getCWVStatus(coreWebVitals.fid);
                  const Icon = status.icon;
                  return (
                    <div className="flex items-center space-x-1">
                      <Icon className={cn('h-4 w-4', status.color)} />
                      <span className={cn('text-xs font-medium', status.color)}>
                        {status.status}
                      </span>
                    </div>
                  );
                })()}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">
              Cumulative Layout Shift
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-foreground">
                  {stats.averageCumulativeLayoutShift.toFixed(3)}
                </div>
                <div className="text-xs text-muted-foreground">
                  Layout stability
                </div>
              </div>
              <div className="text-right">
                {(() => {
                  const status = getCWVStatus(coreWebVitals.cls);
                  const Icon = status.icon;
                  return (
                    <div className="flex items-center space-x-1">
                      <Icon className={cn('h-4 w-4', status.color)} />
                      <span className={cn('text-xs font-medium', status.color)}>
                        {status.status}
                      </span>
                    </div>
                  );
                })()}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Performance Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center">
              <Clock className="h-4 w-4 mr-2" />
              Page Load Time
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">
              {formatTime(stats.averagePageLoadTime)}
            </div>
            <div className="text-xs text-muted-foreground">
              P95: {formatTime(stats.p95PageLoadTime)}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center">
              <Zap className="h-4 w-4 mr-2" />
              Time to Interactive
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">
              {formatTime(stats.averageTimeToInteractive)}
            </div>
            <div className="text-xs text-muted-foreground">Average TTI</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center">
              <Activity className="h-4 w-4 mr-2" />
              Memory Usage
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">
              {stats.averageMemoryUsage
                ? `${stats.averageMemoryUsage.toFixed(1)} MB`
                : 'N/A'}
            </div>
            <div className="text-xs text-muted-foreground">Average usage</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center">
              <Target className="h-4 w-4 mr-2" />
              Total Records
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">
              {stats.totalRecords.toLocaleString()}
            </div>
            <div className="text-xs text-muted-foreground">
              Performance samples
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Performance Score */}
      <Card>
        <CardHeader>
          <CardTitle>Overall Performance Score</CardTitle>
          <CardDescription>
            Based on Core Web Vitals and performance metrics
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="text-4xl font-bold text-primary">
                {(() => {
                  const sampleMetrics: PerformanceMetrics = {
                    pageLoadTime: stats.averagePageLoadTime,
                    firstContentfulPaint: stats.averageFirstContentfulPaint,
                    largestContentfulPaint: stats.averageLargestContentfulPaint,
                    firstInputDelay: stats.averageFirstInputDelay,
                    cumulativeLayoutShift: stats.averageCumulativeLayoutShift,
                    timeToInteractive: stats.averageTimeToInteractive,
                  };
                  const score = calculatePerformanceScore(sampleMetrics);
                  return score.score;
                })()}
              </div>
              <div>
                <div className="text-lg font-semibold">Performance Grade</div>
                <div className="text-sm text-muted-foreground">
                  Based on {stats.totalRecords} samples
                </div>
              </div>
            </div>
            <div className="text-right">
              <Badge variant="outline" className="text-lg px-3 py-1">
                {(() => {
                  const sampleMetrics: PerformanceMetrics = {
                    pageLoadTime: stats.averagePageLoadTime,
                    firstContentfulPaint: stats.averageFirstContentfulPaint,
                    largestContentfulPaint: stats.averageLargestContentfulPaint,
                    firstInputDelay: stats.averageFirstInputDelay,
                    cumulativeLayoutShift: stats.averageCumulativeLayoutShift,
                    timeToInteractive: stats.averageTimeToInteractive,
                  };
                  const score = calculatePerformanceScore(sampleMetrics);
                  return score.grade;
                })()}
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
