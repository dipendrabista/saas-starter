/**
 * Audit Dashboard Component
 *
 * Comprehensive audit logging dashboard for viewing and analyzing audit events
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
import { Button } from '@/components/common/Button';
import { H1, H2, H3, P } from '@/components/common/Typography';
import {
  Search,
  Filter,
  Download,
  RefreshCw,
  Eye,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Clock,
  User,
  Shield,
  FileText,
  TrendingUp,
  Calendar,
  BarChart3,
} from 'lucide-react';
import { useAudit } from '@/lib/audit/hooks';
import { logger } from '@/lib/logger';

interface AuditEvent {
  id: string;
  action: string;
  resource: string;
  resourceId?: string;
  actor: {
    id: string;
    name: string;
    email: string;
    role: string;
  };
  target?: {
    id: string;
    name: string;
    type: string;
  };
  metadata?: Record<string, any>;
  created: string;
  severity?: string;
  category?: string;
}

interface AuditStats {
  summary: {
    totalEvents: number;
    events24h: number;
    events7d: number;
    events30d: number;
    errorRate: number;
    avgEventsPerDay: number;
  };
  distributions: {
    severity: Record<string, number>;
    hourly: Array<{ hour: number; count: number }>;
    daily: Array<{ date: string; count: number }>;
  };
  topItems: {
    actions: Array<{ action: string; count: number }>;
    resources: Array<{ resource: string; count: number }>;
    actors: Array<{ actorId: string; count: number }>;
  };
}

export function AuditDashboard() {
  const [events, setEvents] = useState<AuditEvent[]>([]);
  const [stats, setStats] = useState<AuditStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedResource, setSelectedResource] = useState('');
  const [selectedAction, setSelectedAction] = useState('');
  const [dateRange, setDateRange] = useState('24h');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(20);

  const { logEvent } = useAudit();

  // Fetch audit events
  const fetchEvents = async () => {
    try {
      setLoading(true);

      const params = new URLSearchParams({
        limit: itemsPerPage.toString(),
        offset: ((currentPage - 1) * itemsPerPage).toString(),
      });

      if (searchQuery) params.append('action', searchQuery);
      if (selectedResource) params.append('resource', selectedResource);
      if (selectedAction) params.append('action', selectedAction);
      if (dateRange !== 'all') {
        const endDate = new Date();
        const startDate = new Date();

        switch (dateRange) {
          case '24h':
            startDate.setHours(startDate.getHours() - 24);
            break;
          case '7d':
            startDate.setDate(startDate.getDate() - 7);
            break;
          case '30d':
            startDate.setDate(startDate.getDate() - 30);
            break;
        }

        params.append('startDate', startDate.toISOString());
        params.append('endDate', endDate.toISOString());
      }

      const response = await fetch(`/api/audit?${params}`);
      const data = await response.json();

      if (data.success) {
        setEvents(data.data);
      }

      // Log the audit dashboard access
      await logEvent({
        action: 'audit.dashboard_accessed',
        resource: 'audit',
        metadata: {
          searchQuery,
          selectedResource,
          selectedAction,
          dateRange,
        },
      });
    } catch (error) {
      logger.error('Error fetching audit events:', error as Error);
    } finally {
      setLoading(false);
    }
  };

  // Fetch audit statistics
  const fetchStats = async () => {
    try {
      const params = new URLSearchParams();
      if (dateRange !== 'all') {
        const endDate = new Date();
        const startDate = new Date();

        switch (dateRange) {
          case '24h':
            startDate.setHours(startDate.getHours() - 24);
            break;
          case '7d':
            startDate.setDate(startDate.getDate() - 7);
            break;
          case '30d':
            startDate.setDate(startDate.getDate() - 30);
            break;
        }

        params.append('startDate', startDate.toISOString());
        params.append('endDate', endDate.toISOString());
      }

      const response = await fetch(`/api/audit/stats?${params}`);
      const data = await response.json();

      if (data.success) {
        setStats(data.data);
      }
    } catch (error) {
      logger.error('Error fetching audit stats:', error as Error);
    }
  };

  useEffect(() => {
    fetchEvents();
    fetchStats();
  }, [currentPage, searchQuery, selectedResource, selectedAction, dateRange]);

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical':
        return 'text-red-600 dark:text-red-400 bg-red-500/10';
      case 'high':
        return 'text-orange-600 bg-orange-50';
      case 'medium':
        return 'text-yellow-600 dark:text-yellow-400 bg-yellow-500/10';
      case 'low':
        return 'text-green-600 dark:text-green-400 bg-green-500/10';
      default:
        return 'text-muted-foreground bg-muted';
    }
  };

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'critical':
        return <XCircle className="h-4 w-4" />;
      case 'high':
        return <AlertTriangle className="h-4 w-4" />;
      case 'medium':
        return <Clock className="h-4 w-4" />;
      case 'low':
        return <CheckCircle className="h-4 w-4" />;
      default:
        return <Eye className="h-4 w-4" />;
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  const exportAuditLogs = async () => {
    try {
      const params = new URLSearchParams({
        limit: '1000',
        offset: '0',
      });

      if (searchQuery) params.append('action', searchQuery);
      if (selectedResource) params.append('resource', selectedResource);
      if (selectedAction) params.append('action', selectedAction);

      const response = await fetch(`/api/audit?${params}`);
      const data = await response.json();

      if (data.success) {
        const csv = convertToCSV(data.data);
        downloadCSV(
          csv,
          `audit-logs-${new Date().toISOString().split('T')[0]}.csv`
        );
      }

      // Log the export action
      await logEvent({
        action: 'audit.exported',
        resource: 'audit',
        metadata: {
          recordCount: data.data.length,
        },
      });
    } catch (error) {
      logger.error('Error exporting audit logs:', error as Error);
    }
  };

  const convertToCSV = (events: AuditEvent[]) => {
    const headers = [
      'Timestamp',
      'Action',
      'Resource',
      'Actor',
      'Target',
      'Severity',
      'Category',
    ];
    const rows = events.map((event) => [
      formatDate(event.created),
      event.action,
      event.resource,
      event.actor.name,
      event.target?.name || '',
      event.severity || 'low',
      event.category || '',
    ]);

    return [headers, ...rows].map((row) => row.join(',')).join('\n');
  };

  const downloadCSV = (csv: string, filename: string) => {
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <H1 className="text-3xl">Audit Dashboard</H1>
          <P>Monitor and analyze system activities and user actions</P>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={exportAuditLogs}
            className="flex items-center gap-2"
          >
            <Download className="h-4 w-4" />
            Export
          </Button>
          <Button
            variant="outline"
            onClick={() => {
              fetchEvents();
              fetchStats();
            }}
            className="flex items-center gap-2"
          >
            <RefreshCw className="h-4 w-4" />
            Refresh
          </Button>
        </div>
      </div>

      {/* Statistics Cards */}
      {stats && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Total Events
              </CardTitle>
              <BarChart3 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-foreground">
                {stats.summary.totalEvents.toLocaleString()}
              </div>
              <p className="text-xs text-muted-foreground">
                {stats.summary.avgEventsPerDay} avg/day
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Last 24 Hours
              </CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-foreground">
                {stats.summary.events24h.toLocaleString()}
              </div>
              <p className="text-xs text-muted-foreground">
                {stats.summary.events7d} in last 7 days
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Error Rate</CardTitle>
              <AlertTriangle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-foreground">
                {stats.summary.errorRate}%
              </div>
              <p className="text-xs text-muted-foreground">Failed operations</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Active Users
              </CardTitle>
              <User className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-foreground">
                {stats.topItems.actors.length}
              </div>
              <p className="text-xs text-muted-foreground">Unique actors</p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle>Filters</CardTitle>
          <CardDescription>
            Filter audit events by various criteria
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="text-sm font-medium">Search</label>
              <div className="relative">
                <Search className="absolute left-3 top-4 h-4 w-4 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Search actions..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border rounded-md"
                />
              </div>
            </div>

            <div>
              <label className="text-sm font-medium">Resource</label>
              <select
                value={selectedResource}
                onChange={(e) => setSelectedResource(e.target.value)}
                className="w-full px-3 py-2 border rounded-md"
              >
                <option value="">All Resources</option>
                <option value="user">User</option>
                <option value="tenant">Tenant</option>
                <option value="role">Role</option>
                <option value="permission">Permission</option>
                <option value="file">File</option>
                <option value="billing">Billing</option>
                <option value="system">System</option>
              </select>
            </div>

            <div>
              <label className="text-sm font-medium">Action</label>
              <select
                value={selectedAction}
                onChange={(e) => setSelectedAction(e.target.value)}
                className="w-full px-3 py-2 border rounded-md"
              >
                <option value="">All Actions</option>
                <option value="created">Created</option>
                <option value="updated">Updated</option>
                <option value="deleted">Deleted</option>
                <option value="accessed">Accessed</option>
                <option value="login">Login</option>
                <option value="logout">Logout</option>
              </select>
            </div>

            <div>
              <label className="text-sm font-medium">Date Range</label>
              <select
                value={dateRange}
                onChange={(e) => setDateRange(e.target.value)}
                className="w-full px-3 py-2 border rounded-md"
              >
                <option value="24h">Last 24 Hours</option>
                <option value="7d">Last 7 Days</option>
                <option value="30d">Last 30 Days</option>
                <option value="all">All Time</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Audit Events Table */}
      <Card>
        <CardHeader>
          <CardTitle>Audit Events</CardTitle>
          <CardDescription>
            Recent system activities and user actions
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
              <p className="text-muted-foreground mt-2">
                Loading audit events...
              </p>
            </div>
          ) : events.length === 0 ? (
            <div className="text-center py-8">
              <Shield className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">No audit events found</p>
            </div>
          ) : (
            <div className="space-y-4">
              {events.map((event) => (
                <div
                  key={event.id}
                  className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                >
                  <div className="flex items-center space-x-4">
                    <div
                      className={`p-2 rounded-full ${getSeverityColor(event.severity || 'low')}`}
                    >
                      {getSeverityIcon(event.severity || 'low')}
                    </div>
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="font-medium">{event.action}</span>
                        <span className="text-sm text-muted-foreground">
                          on
                        </span>
                        <span className="font-medium">{event.resource}</span>
                        {event.resourceId && (
                          <span className="text-sm text-muted-foreground">
                            ({event.resourceId})
                          </span>
                        )}
                      </div>
                      <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                        <span className="flex items-center space-x-1">
                          <User className="h-3 w-3" />
                          <span>{event.actor.name}</span>
                        </span>
                        <span className="flex items-center space-x-1">
                          <Calendar className="h-3 w-3" />
                          <span>{formatDate(event.created)}</span>
                        </span>
                        {event.target && (
                          <span className="flex items-center space-x-1">
                            <FileText className="h-3 w-3" />
                            <span>{event.target.name}</span>
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium ${getSeverityColor(event.severity || 'low')}`}
                    >
                      {event.severity || 'low'}
                    </span>
                    <Button variant="ghost" size="sm">
                      <Eye className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Pagination */}
          {events.length > 0 && (
            <div className="flex items-center justify-between mt-6">
              <p className="text-sm text-muted-foreground">
                Showing {(currentPage - 1) * itemsPerPage + 1} to{' '}
                {Math.min(currentPage * itemsPerPage, events.length)} of{' '}
                {events.length} events
              </p>
              <div className="flex space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    setCurrentPage((prev) => Math.max(1, prev - 1))
                  }
                  disabled={currentPage === 1}
                >
                  Previous
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage((prev) => prev + 1)}
                  disabled={events.length < itemsPerPage}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
