/**
 * Audit Statistics Component
 *
 * Displays audit log statistics and metrics
 */

'use client';

import { useState, useEffect } from 'react';
import { logger } from '@/lib/logger';
import {
  AlertCircle,
  Activity,
  Users,
  Shield,
  TrendingUp,
  XCircle,
  CheckCircle,
} from 'lucide-react';

interface AuditStats {
  overview: {
    totalLogs: number;
    criticalEvents: number;
    highSeverityEvents: number;
    failedLogins: number;
    uniqueUsers: number;
  };
  severity: Array<{ severity: string; count: number }>;
  categories: Array<{ category: string; count: number }>;
  topActions: Array<{ action: string; count: number }>;
  topActors: Array<{ name: string; email: string; count: number }>;
  activityByDay: Array<{ date: string; count: number }>;
}

export function AuditStats() {
  const [stats, setStats] = useState<AuditStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [days, setDays] = useState(30);

  useEffect(() => {
    fetchStats();
  }, [days]);

  const fetchStats = async () => {
    try {
      setIsLoading(true);

      // Get token from localStorage (Google OAuth) or cookies
      const accessToken = localStorage.getItem('access_token');

      const headers: HeadersInit = {
        'Content-Type': 'application/json',
      };

      // Add Authorization header if token exists in localStorage
      if (accessToken) {
        headers['Authorization'] = `Bearer ${accessToken}`;
      }

      const response = await fetch(`/api/audit/stats?days=${days}`, {
        credentials: 'include',
        headers,
      });

      if (response.ok) {
        const data = await response.json();
        setStats(data.data);
      }
    } catch (error) {
      logger.error('Failed to fetch audit stats:', error as Error);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="bg-background rounded-lg shadow p-6 animate-pulse">
            <div className="h-4 bg-accent rounded w-3/4 mb-4"></div>
            <div className="h-8 bg-accent rounded w-1/2"></div>
          </div>
        ))}
      </div>
    );
  }

  if (!stats) return null;

  const statCards = [
    {
      title: 'Total Events',
      value: stats.overview.totalLogs.toLocaleString(),
      icon: Activity,
      color: 'text-blue-600 dark:text-blue-400',
      bgColor: 'bg-blue-500/10',
    },
    {
      title: 'Critical Events',
      value: stats.overview.criticalEvents.toLocaleString(),
      icon: XCircle,
      color: 'text-red-600 dark:text-red-400',
      bgColor: 'bg-red-500/10',
    },
    {
      title: 'Failed Logins',
      value: stats.overview.failedLogins.toLocaleString(),
      icon: Shield,
      color: 'text-orange-600',
      bgColor: 'bg-orange-50',
    },
    {
      title: 'Active Users',
      value: stats.overview.uniqueUsers.toLocaleString(),
      icon: Users,
      color: 'text-green-600 dark:text-green-400',
      bgColor: 'bg-green-500/10',
    },
  ];

  return (
    <div className="space-y-6 mb-6">
      {/* Time Range Filter */}
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold text-foreground">
          Audit Statistics
        </h2>
        <select
          value={days}
          onChange={(e) => setDays(Number(e.target.value))}
          className="px-3 py-2 border rounded-md text-sm"
        >
          <option value={7}>Last 7 days</option>
          <option value={30}>Last 30 days</option>
          <option value={90}>Last 90 days</option>
          <option value={0}>All time</option>
        </select>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((stat, index) => (
          <div
            key={index}
            className="bg-background rounded-lg shadow-sm border p-6 hover:shadow-md transition-shadow"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-2">{stat.title}</p>
                <p className="text-2xl font-bold text-foreground">{stat.value}</p>
              </div>
              <div className={`${stat.bgColor} p-4 rounded-lg`}>
                <stat.icon className={`h-6 w-6 ${stat.color}`} />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Severity Distribution */}
        <div className="bg-background rounded-lg shadow-sm border p-6">
          <h3 className="text-lg font-semibold text-foreground mb-4">
            Events by Severity
          </h3>
          <div className="space-y-3">
            {stats.severity.map((item) => {
              const percentage = (item.count / stats.overview.totalLogs) * 100;
              const colors: Record<string, string> = {
                CRITICAL: 'bg-red-500/100',
                HIGH: 'bg-orange-500',
                MEDIUM: 'bg-yellow-500/100',
                LOW: 'bg-green-500/100',
              };
              return (
                <div key={item.severity}>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="font-medium text-foreground">
                      {item.severity}
                    </span>
                    <span className="text-muted-foreground">
                      {item.count} ({percentage.toFixed(1)}%)
                    </span>
                  </div>
                  <div className="w-full bg-accent rounded-full h-2">
                    <div
                      className={`${colors[item.severity]} h-2 rounded-full transition-all`}
                      style={{ width: `${percentage}%` }}
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Category Distribution */}
        <div className="bg-background rounded-lg shadow-sm border p-6">
          <h3 className="text-lg font-semibold text-foreground mb-4">
            Events by Category
          </h3>
          <div className="space-y-3">
            {stats.categories.slice(0, 5).map((item) => {
              const percentage = (item.count / stats.overview.totalLogs) * 100;
              return (
                <div key={item.category}>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="font-medium text-foreground">
                      {item.category.replace(/_/g, ' ')}
                    </span>
                    <span className="text-muted-foreground">
                      {item.count} ({percentage.toFixed(1)}%)
                    </span>
                  </div>
                  <div className="w-full bg-accent rounded-full h-2">
                    <div
                      className="bg-blue-500/100 h-2 rounded-full transition-all"
                      style={{ width: `${percentage}%` }}
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Top Actions */}
        <div className="bg-background rounded-lg shadow-sm border p-6">
          <h3 className="text-lg font-semibold text-foreground mb-4">
            Top Actions
          </h3>
          <div className="space-y-2">
            {stats.topActions.slice(0, 8).map((item, index) => (
              <div
                key={index}
                className="flex justify-between items-center py-2 border-b last:border-b-0"
              >
                <span className="text-sm text-foreground font-mono">
                  {item.action}
                </span>
                <span className="text-sm font-semibold text-foreground">
                  {item.count}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Top Actors */}
        <div className="bg-background rounded-lg shadow-sm border p-6">
          <h3 className="text-lg font-semibold text-foreground mb-4">
            Most Active Users
          </h3>
          <div className="space-y-2">
            {stats.topActors.slice(0, 8).map((item, index) => (
              <div
                key={index}
                className="flex justify-between items-center py-2 border-b last:border-b-0"
              >
                <div>
                  <div className="text-sm font-medium text-foreground">
                    {item.name}
                  </div>
                  <div className="text-xs text-muted-foreground">{item.email}</div>
                </div>
                <span className="text-sm font-semibold text-foreground">
                  {item.count}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Activity Timeline */}
      <div className="bg-background rounded-lg shadow-sm border p-6">
        <h3 className="text-lg font-semibold text-foreground mb-4">
          Activity Over Time (Last 7 Days)
        </h3>
        <div className="flex items-end justify-between h-40 gap-2">
          {stats.activityByDay.map((item) => {
            const maxCount = Math.max(
              ...stats.activityByDay.map((d) => d.count)
            );
            const height = (item.count / maxCount) * 100;
            return (
              <div
                key={item.date}
                className="flex-1 flex flex-col items-center"
              >
                <div className="w-full bg-blue-500/100 rounded-t hover:bg-blue-600 transition-colors relative group">
                  <div
                    className="absolute bottom-0 w-full"
                    style={{ height: `${height}%`, minHeight: '4px' }}
                  ></div>
                  <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-card text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                    {item.count} events
                  </div>
                </div>
                <span className="text-xs text-muted-foreground mt-2">
                  {new Date(item.date).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                  })}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
