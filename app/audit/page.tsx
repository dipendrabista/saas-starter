/**
 * Unified Audit Dashboard
 *
 * Single audit dashboard with role-based data filtering:
 * - SUPER_ADMIN: See all tenants' audit logs (platform-wide)
 * - TENANT_ADMIN: See only their tenant's audit logs (full tenant access)
 * - ORGANIZATION_MANAGER: See only their organization's audit logs
 */

'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { usePermissions } from '@/hooks/usePermissions';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { H1, P } from '@/components/common/Typography';
import { Badge } from '@/components/common/Badge';
import {
  Shield,
  Download,
  RefreshCw,
  Search,
  Filter,
  Eye,
  Building2,
  Calendar,
  User,
  Users,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Clock,
  Globe,
} from 'lucide-react';
import { toast } from 'sonner';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import * as XLSX from 'xlsx';
import RightSidebar from '@/components/common/RightSidebar';
import AuditAnalytics from '@/components/audit/AuditAnalytics';
import { logger } from '@/lib/logger';
import { Tenant } from '@prisma/client';

interface AuditLog {
  id: string;
  action: string;
  resource: string;
  resourceId?: string;
  actorId: string;
  actorName: string;
  actorEmail?: string;
  actorRole?: string;
  tenantId?: string;
  tenantName?: string;
  targetId?: string;
  targetName?: string;
  metadata?: unknown;
  severity: string;
  category: string;
  ipAddress?: string;
  userAgent?: string;
  timestamp: string;
}

interface AuditStats {
  totalEvents: number;
  events24h: number;
  events7d: number;
  events30d: number;
  criticalEvents: number;
  highEvents: number;
  mediumEvents: number;
  lowEvents: number;
  uniqueActors: number;
  errorRate: number;
}

interface FilterOption {
  value: string;
  label: string;
  count: number;
}

// Reports Content Component
function ReportsContent({ reportData, isLoading, isSuperAdmin }: any) {
  const COLORS = [
    '#3b82f6',
    '#10b981',
    '#f59e0b',
    '#ef4444',
    '#8b5cf6',
    '#ec4899',
  ];

  if (isLoading) {
    return (
      <div className="text-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
        <P className="text-muted-foreground">Loading reports...</P>
      </div>
    );
  }

  if (!reportData) {
    return (
      <div className="text-center py-12">
        <Shield className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
        <P className="text-muted-foreground">No report data available</P>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">
              Sensitive Events
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-destructive">
              {reportData.sensitiveEvents || 0}
            </div>
            <P className="text-xs text-muted-foreground mt-2">
              Delete & Critical Events
            </P>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Active Users</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-blue-600 dark:text-blue-400">
              {reportData.topUsers?.length || 0}
            </div>
            <P className="text-xs text-muted-foreground mt-2">
              In last 30 days
            </P>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Total Events</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-600 dark:text-green-400">
              {reportData.eventsPerDay?.reduce(
                (sum: number, day: any) => sum + day.count,
                0
              ) || 0}
            </div>
            <P className="text-xs text-muted-foreground mt-2">Last 30 days</P>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top 5 Active Users */}
        <Card>
          <CardHeader>
            <CardTitle>Top 5 Active Users</CardTitle>
            <CardDescription>Users with most audit events</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={reportData.topUsers}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis
                  dataKey="name"
                  angle={-45}
                  textAnchor="end"
                  height={100}
                />
                <YAxis />
                <RechartsTooltip />
                <Bar dataKey="count" fill="#3b82f6" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Severity Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Severity Distribution</CardTitle>
            <CardDescription>Events by severity level</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={reportData.severityDistribution}
                  dataKey="count"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  label
                >
                  {reportData.severityDistribution?.map(
                    (entry: unknown, index: number) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={COLORS[index % COLORS.length]}
                      />
                    )
                  )}
                </Pie>
                <RechartsTooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Events Per Day Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Most Active Days</CardTitle>
          <CardDescription>
            Event activity over the last 30 days
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={reportData.eventsPerDay}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" angle={-45} textAnchor="end" height={100} />
              <YAxis />
              <RechartsTooltip />
              <Legend />
              <Line
                type="monotone"
                dataKey="count"
                stroke="#3b82f6"
                strokeWidth={2}
                dot={{ r: 4 }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Event Types */}
        <Card>
          <CardHeader>
            <CardTitle>Top Event Types</CardTitle>
            <CardDescription>Most common audit actions</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={reportData.eventTypes} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" />
                <YAxis dataKey="name" type="category" width={150} />
                <RechartsTooltip />
                <Bar dataKey="count" fill="#10b981" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Category Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Category Distribution</CardTitle>
            <CardDescription>Events by category</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={reportData.categoryDistribution}
                  dataKey="count"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  label
                >
                  {reportData.categoryDistribution?.map(
                    (entry: unknown, index: number) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={COLORS[index % COLORS.length]}
                      />
                    )
                  )}
                </Pie>
                <RechartsTooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Hourly Distribution */}
      <Card>
        <CardHeader>
          <CardTitle>Hourly Activity Pattern (Last 24 Hours)</CardTitle>
          <CardDescription>Events distribution by hour</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={reportData.hourlyDistribution}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="hour" />
              <YAxis />
              <RechartsTooltip />
              <Bar dataKey="count" fill="#8b5cf6" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}

export default function UnifiedAuditPage() {
  const router = useRouter();
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const { hasPermission, isLoading: permissionsLoading } = usePermissions();

  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [stats, setStats] = useState<AuditStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isExporting, setIsExporting] = useState(false);

  // Modal state
  const [selectedLog, setSelectedLog] = useState<AuditLog | null>(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);

  // Tab state
  const [activeTab, setActiveTab] = useState<'logs' | 'reports' | 'analytics'>(
    'logs'
  );

  // Reports data
  const [reportData, setReportData] = useState<any>(null);
  const [isLoadingReports, setIsLoadingReports] = useState(false);
  const [reportTenantFilter, setReportTenantFilter] = useState('all'); // For tenant selection in reports
  const [tenantComparison, setTenantComparison] = useState<any>(null);
  const [isLoadingComparison, setIsLoadingComparison] = useState(false);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [severityFilter, setSeverityFilter] = useState('all');
  const [tenantFilter, setTenantFilter] = useState('all');
  const [userFilter, setUserFilter] = useState('all');
  const [dateRange, setDateRange] = useState('7d');
  const [customDateFrom, setCustomDateFrom] = useState('');
  const [customDateTo, setCustomDateTo] = useState('');
  const [showCustomDatePicker, setShowCustomDatePicker] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Database-driven filter options
  const [categories, setCategories] = useState<FilterOption[]>([]);
  const [severities, setSeverities] = useState<FilterOption[]>([]);
  const [tenants, setTenants] = useState<FilterOption[]>([]);
  const [users, setUsers] = useState<FilterOption[]>([]);

  // ✅ Database-driven: Check authentication and permissions
  useEffect(() => {
    // Wait for both auth and permissions to load
    if (authLoading || permissionsLoading) {
      return;
    }

    if (!isAuthenticated || !user) {
      router.push('/auth/login');
      return;
    }

    // ✅ Database-driven: Check if user has audit:read permission
    if (!hasPermission('audit:read')) {
      router.push('/dashboard');
      toast.error('You do not have permission to access audit logs');
      return;
    }
  }, [
    isAuthenticated,
    user,
    authLoading,
    permissionsLoading,
    router,
    hasPermission,
  ]);

  // ✅ Database-driven: Fetch data based on permissions
  useEffect(() => {
    if (user && hasPermission('audit:read')) {
      fetchAuditLogs();
      fetchStats();
      fetchFilterOptions();
    }
  }, [
    user,
    page,
    categoryFilter,
    severityFilter,
    tenantFilter,
    userFilter,
    dateRange,
  ]);

  // ✅ Database-driven: Fetch reports based on permissions
  useEffect(() => {
    if (
      activeTab === 'reports' &&
      user &&
      hasPermission('audit:view_reports')
    ) {
      fetchReports();
      if (hasPermission('admin:super_access')) {
        fetchTenantComparison();
      }
    }
  }, [reportTenantFilter, activeTab, user, hasPermission]);

  const fetchAuditLogs = async () => {
    try {
      setIsLoading(true);

      const token = localStorage.getItem('access_token');
      if (!token) {
        toast.error('Authentication token not found');
        return;
      }

      const params = new URLSearchParams({
        page: page.toString(),
        category: categoryFilter,
        severity: severityFilter,
        tenant: tenantFilter,
        user: userFilter,
        dateRange: dateRange,
      });

      // Add custom date range if selected
      if (dateRange === 'custom' && customDateFrom && customDateTo) {
        params.set('dateFrom', customDateFrom);
        params.set('dateTo', customDateTo);
      }

      if (searchQuery && searchQuery.trim()) {
        params.append('search', searchQuery);
      }

      const response = await fetch(`/api/audit/logs?${params}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to fetch audit logs');
      }

      const data = await response.json();
      setLogs(data.logs || []);
      setTotalPages(data.totalPages || 1);
    } catch (error) {
      logger.error('Error fetching audit logs:', error as Error);
      toast.error('Failed to load audit logs');
    } finally {
      setIsLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const token = localStorage.getItem('access_token');
      if (!token) return;

      const response = await fetch(`/api/audit/stats?dateRange=${dateRange}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setStats(data);
      }
    } catch (error) {
      logger.error('Error fetching stats:', error as Error);
    }
  };

  const fetchFilterOptions = async () => {
    try {
      const token = localStorage.getItem('access_token');
      if (!token) return;

      const response = await fetch('/api/audit/filters', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const result = await response.json();
        const data = result.data || result;
        setCategories(data.categories || []);
        setSeverities(data.severities || []);
        setTenants(data.tenants || []);
        setUsers(data.users || []);
      }
    } catch (error) {
      logger.error('Error fetching filter options:', error as Error);
    }
  };

  // Handle log click to show details
  const handleLogClick = (log: AuditLog) => {
    setSelectedLog(log);
    setShowDetailsModal(true);
  };

  const closeDetailsModal = () => {
    setSelectedLog(null);
    setShowDetailsModal(false);
  };

  // Parse metadata to extract old and new values for diff
  const parseMetadataForDiff = (metadata: any) => {
    if (!metadata) return null;

    // Check for common change patterns
    if (metadata.oldValue && metadata.newValue) {
      return { old: metadata.oldValue, new: metadata.newValue };
    }
    if (metadata.before && metadata.after) {
      return { old: metadata.before, new: metadata.after };
    }
    if (metadata.previous && metadata.current) {
      return { old: metadata.previous, new: metadata.current };
    }
    if (metadata.changes) {
      return { changes: metadata.changes };
    }
    return null;
  };

  // Parse User Agent to extract browser and OS
  const parseUserAgent = (userAgent: string) => {
    if (!userAgent) return { browser: 'Unknown', os: 'Unknown' };

    let browser = 'Unknown';
    let os = 'Unknown';

    // Browser detection
    if (userAgent.includes('Chrome')) browser = 'Chrome';
    else if (userAgent.includes('Firefox')) browser = 'Firefox';
    else if (userAgent.includes('Safari') && !userAgent.includes('Chrome'))
      browser = 'Safari';
    else if (userAgent.includes('Edge')) browser = 'Edge';
    else if (userAgent.includes('Opera')) browser = 'Opera';

    // OS detection
    if (userAgent.includes('Windows')) os = 'Windows';
    else if (userAgent.includes('Mac OS')) os = 'macOS';
    else if (userAgent.includes('Linux')) os = 'Linux';
    else if (userAgent.includes('Android')) os = 'Android';
    else if (userAgent.includes('iOS')) os = 'iOS';

    return { browser, os };
  };

  // Fetch reports data
  const fetchReports = async () => {
    try {
      setIsLoadingReports(true);
      const token = localStorage.getItem('access_token');
      if (!token) {
        logger.error('No access token found');
        return;
      }

      const url =
        reportTenantFilter === 'all'
          ? '/api/audit/reports'
          : `/api/audit/reports?tenantId=${reportTenantFilter}`;

      logger.info(
        'Fetching reports with token:',
        token.substring(0, 20) + '...'
      );

      const response = await fetch(url, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setReportData(data);
      } else {
        const errorData = await response
          .json()
          .catch(() => ({ error: 'Unknown error' }));
        logger.error('Reports API error:', response.status, errorData);
        toast.error(
          `Failed to load reports: ${errorData.error || response.statusText}`
        );
      }
    } catch (error) {
      logger.error('Error fetching reports:', error as Error);
      toast.error('Failed to load reports');
    } finally {
      setIsLoadingReports(false);
    }
  };

  const fetchTenantComparison = async () => {
    try {
      setIsLoadingComparison(true);
      const token = localStorage.getItem('access_token');
      if (!token) return;

      const response = await fetch('/api/audit/reports/tenant-comparison', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setTenantComparison(data);
      }
    } catch (error) {
      logger.error('Error fetching tenant comparison:', error as Error);
      toast.error('Failed to load tenant comparison');
    } finally {
      setIsLoadingComparison(false);
    }
  };

  // Enhanced export with multiple formats
  const handleExport = async (format: 'csv' | 'json' | 'excel' = 'csv') => {
    try {
      setIsExporting(true);

      const token = localStorage.getItem('access_token');
      if (!token) {
        toast.error('Authentication token not found');
        return;
      }

      const params = new URLSearchParams({
        category: categoryFilter,
        severity: severityFilter,
        dateRange: dateRange,
        export: 'true',
      });

      if (searchQuery) {
        params.append('search', searchQuery);
      }

      const response = await fetch(`/api/audit/logs?${params}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to export audit logs');
      }

      const data = await response.json();
      const logs = data.logs || [];

      if (logs.length === 0) {
        toast.error('No logs to export');
        return;
      }

      const filename = `audit-logs-${new Date().toISOString().split('T')[0]}`;

      if (format === 'csv') {
        const csv = convertToCSV(logs);
        downloadFile(csv, `${filename}.csv`, 'text/csv');
        toast.success(`${logs.length} logs exported to CSV`);
      } else if (format === 'json') {
        const json = JSON.stringify(logs, null, 2);
        downloadFile(json, `${filename}.json`, 'application/json');
        toast.success(`${logs.length} logs exported to JSON`);
      } else if (format === 'excel') {
        exportToExcel(logs, filename);
        toast.success(`${logs.length} logs exported to Excel`);
      }
    } catch (error) {
      logger.error('Error exporting audit logs:', error as Error);
      toast.error('Failed to export audit logs');
    } finally {
      setIsExporting(false);
    }
  };

  const convertToCSV = (logs: AuditLog[]) => {
    const headers = [
      'Timestamp',
      'Action',
      'Resource',
      'Actor',
      'Severity',
      'Category',
      isSuperAdmin ? 'Tenant' : null,
    ].filter(Boolean);

    const rows = logs.map((log) =>
      [
        new Date(log.timestamp).toLocaleString(),
        log.action,
        log.resource,
        log.actorName,
        log.severity,
        log.category,
        isSuperAdmin ? log.tenantName || 'N/A' : null,
      ].filter((v) => v !== null)
    );

    return [headers, ...rows].map((row) => row.join(',')).join('\n');
  };

  const downloadFile = (content: string, filename: string, type: string) => {
    const blob = new Blob([content], { type });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const exportToExcel = (logs: AuditLog[], filename: string) => {
    // Prepare data for Excel
    const excelData = logs.map((log) => ({
      Timestamp: new Date(log.timestamp).toLocaleString(),
      Action: log.action,
      Resource: log.resource,
      'Resource ID': log.resourceId || 'N/A',
      'Actor Name': log.actorName || 'System',
      'Actor Email': log.actorEmail || 'N/A',
      'Actor Role': log.actorRole || 'N/A',
      ...(isSuperAdmin && { Tenant: log.tenantName || 'N/A' }),
      Severity: log.severity,
      Category: log.category,
      'IP Address': log.ipAddress || 'N/A',
      Metadata: log.metadata ? JSON.stringify(log.metadata) : 'N/A',
    }));

    // Create workbook and worksheet
    const ws = XLSX.utils.json_to_sheet(excelData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Audit Logs');

    // Auto-size columns
    const maxWidth = 50;
    const colWidths = Object.keys(excelData[0] || {}).map((key) => ({
      wch: Math.min(
        maxWidth,
        Math.max(
          key.length,
          ...excelData.map((row: any) =>
            row[key] ? String(row[key]).length : 0
          )
        )
      ),
    }));
    ws['!cols'] = colWidths;

    // Write file
    XLSX.writeFile(wb, `${filename}.xlsx`);
  };

  const getSeverityColor = (severity: string) => {
    switch (severity.toLowerCase()) {
      case 'critical':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
      case 'high':
        return 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
      case 'low':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      default:
        return 'bg-muted text-muted-foreground';
    }
  };

  const getSeverityIcon = (severity: string) => {
    switch (severity.toLowerCase()) {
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

  if (authLoading || !user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <P>Loading...</P>
        </div>
      </div>
    );
  }

  // ✅ Database-driven: Check if user has audit:read permission
  if (!hasPermission('audit:read')) {
    return null;
  }

  // ✅ Database-driven: Check super admin permissions
  const isSuperAdmin = hasPermission('admin:super_access');

  return (
    <div className="container mx-auto px-4 py-8 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-4 mb-2">
            <div className="p-2 bg-primary/10 rounded-lg">
              <Shield className="h-6 w-6 text-primary" />
            </div>
            <H1>Audit Logs</H1>
          </div>
          <P className="text-muted-foreground">
            {isSuperAdmin
              ? 'Monitor all system activities across all tenants'
              : 'Track all activities within your organization'}
          </P>
          {isSuperAdmin && (
            <Badge className="mt-2 bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200">
              <Globe className="h-3 w-3 mr-1" />
              Platform-wide View
            </Badge>
          )}
          {!isSuperAdmin && (
            <Badge className="mt-2 bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
              <Building2 className="h-3 w-3 mr-1" />
              Organization View
            </Badge>
          )}
        </div>
        <div className="flex gap-2">
          {/* Export Dropdown */}
          <div className="relative">
            <Button
              variant="outline"
              disabled={isExporting}
              className="flex items-center gap-2"
              onClick={() => handleExport('csv')}
            >
              <Download className="h-4 w-4" />
              {isExporting ? 'Exporting...' : 'Export'}
            </Button>
            {!isExporting && (
              <div className="absolute right-0 mt-2 w-48 bg-background border rounded-md shadow-lg z-10 hidden group-hover:block">
                <button
                  onClick={() => handleExport('csv')}
                  className="w-full text-left px-4 py-2 hover:bg-muted text-sm"
                >
                  📄 Export as CSV
                </button>
                <button
                  onClick={() => handleExport('json')}
                  className="w-full text-left px-4 py-2 hover:bg-muted text-sm"
                >
                  📋 Export as JSON
                </button>
                <button
                  onClick={() => handleExport('excel')}
                  className="w-full text-left px-4 py-2 hover:bg-muted text-sm"
                >
                  📊 Export as Excel
                </button>
              </div>
            )}
          </div>
          <Button
            variant="outline"
            onClick={() => {
              if (activeTab === 'logs') {
                fetchAuditLogs();
                fetchStats();
              } else {
                fetchReports();
              }
            }}
            className="flex items-center gap-2"
          >
            <RefreshCw className="h-4 w-4" />
            Refresh
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-4 border-b">
        <button
          onClick={() => setActiveTab('logs')}
          className={`px-4 py-2 font-medium transition-colors ${
            activeTab === 'logs'
              ? 'text-primary border-b-2 border-primary'
              : 'text-muted-foreground hover:text-foreground'
          }`}
        >
          📋 Audit Logs
        </button>
        <button
          onClick={() => {
            setActiveTab('reports');
            if (!reportData) fetchReports();
          }}
          className={`px-4 py-2 font-medium transition-colors ${
            activeTab === 'reports'
              ? 'text-primary border-b-2 border-primary'
              : 'text-muted-foreground hover:text-foreground'
          }`}
        >
          📊 Reports & Analytics
        </button>
        <button
          onClick={() => setActiveTab('analytics')}
          className={`px-4 py-2 font-medium transition-colors ${
            activeTab === 'analytics'
              ? 'text-primary border-b-2 border-primary'
              : 'text-muted-foreground hover:text-foreground'
          }`}
        >
          📈 Advanced Analytics
        </button>
      </div>

      {/* Logs Tab Content */}
      {activeTab === 'logs' && (
        <>
          {/* Statistics Cards */}
          {stats && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    Total Events
                  </CardTitle>
                  <Shield className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-foreground">
                    {(stats.totalEvents || 0).toLocaleString()}
                  </div>
                  <P className="text-xs text-muted-foreground">
                    {stats.events24h || 0} in last 24h
                  </P>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    Critical Events
                  </CardTitle>
                  <XCircle className="h-4 w-4 text-destructive" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-destructive">
                    {stats.criticalEvents || 0}
                  </div>
                  <P className="text-xs text-muted-foreground">
                    {stats.highEvents || 0} high severity
                  </P>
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
                    {stats.uniqueActors || 0}
                  </div>
                  <P className="text-xs text-muted-foreground">Unique actors</P>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    Error Rate
                  </CardTitle>
                  <AlertTriangle className="h-4 w-4 text-orange-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-foreground">
                    {(stats.errorRate || 0).toFixed(1)}%
                  </div>
                  <P className="text-xs text-muted-foreground">
                    Failed operations
                  </P>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Filters */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Filter className="h-5 w-5" />
                Filters
              </CardTitle>
              <CardDescription>
                Filter audit events by various criteria
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                {/* Full-Text Search */}
                <div>
                  <label className="text-sm font-medium mb-2 block">
                    <Search className="h-4 w-4 inline mr-1" />
                    Full-Text Search
                  </label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <input
                      type="text"
                      placeholder="Search in action, resource, IP, metadata... (e.g., test.com, billing)"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          fetchAuditLogs();
                        }
                      }}
                      className="w-full pl-10 pr-4 py-2 border rounded-md bg-background text-sm"
                    />
                  </div>
                  <P className="text-xs text-muted-foreground mt-2">
                    🔍 Searches: Actions, Resources, IPs, Metadata, User Agents
                  </P>
                </div>

                {/* Category */}
                <div>
                  <label className="text-sm font-medium mb-2 block">
                    Category
                  </label>
                  <select
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                    className="w-full px-3 py-2 border rounded-md bg-background"
                  >
                    <option value="all">All Categories</option>
                    {categories.map((cat) => (
                      <option key={cat.value} value={cat.value}>
                        {cat.label} ({cat.count})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Severity */}
                <div>
                  <label className="text-sm font-medium mb-2 block">
                    Severity
                  </label>
                  <select
                    value={severityFilter}
                    onChange={(e) => setSeverityFilter(e.target.value)}
                    className="w-full px-3 py-2 border rounded-md bg-background"
                  >
                    <option value="all">All Severities</option>
                    {severities.map((sev) => (
                      <option key={sev.value} value={sev.value}>
                        {sev.label} ({sev.count})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Date Range */}
                <div>
                  <label className="text-sm font-medium mb-2 block">
                    <Calendar className="h-4 w-4 inline mr-1" />
                    Date Range
                  </label>
                  <select
                    value={dateRange}
                    onChange={(e) => {
                      setDateRange(e.target.value);
                      if (e.target.value === 'custom') {
                        setShowCustomDatePicker(true);
                      } else {
                        setShowCustomDatePicker(false);
                        setCustomDateFrom('');
                        setCustomDateTo('');
                      }
                    }}
                    className="w-full px-3 py-2 border rounded-md bg-background"
                  >
                    <option value="today">Today</option>
                    <option value="yesterday">Yesterday</option>
                    <option value="24h">Last 24 Hours</option>
                    <option value="7d">Last 7 Days</option>
                    <option value="30d">Last 30 Days</option>
                    <option value="custom">Custom Date Range</option>
                    <option value="all">All Time</option>
                  </select>
                </div>
              </div>

              {/* Custom Date Picker */}
              {showCustomDatePicker && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4 p-4 bg-muted/30 rounded-lg border-2 border-primary/20">
                  <div>
                    <label className="text-sm font-medium mb-2 block">
                      <Calendar className="h-4 w-4 inline mr-1" />
                      From Date
                    </label>
                    <input
                      type="date"
                      value={customDateFrom}
                      onChange={(e) => setCustomDateFrom(e.target.value)}
                      max={
                        customDateTo || new Date().toISOString().split('T')[0]
                      }
                      className="w-full px-3 py-2 border rounded-md bg-background"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-2 block">
                      <Calendar className="h-4 w-4 inline mr-1" />
                      To Date
                    </label>
                    <input
                      type="date"
                      value={customDateTo}
                      onChange={(e) => setCustomDateTo(e.target.value)}
                      min={customDateFrom}
                      max={new Date().toISOString().split('T')[0]}
                      className="w-full px-3 py-2 border rounded-md bg-background"
                    />
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                {/* Tenant Filter (Super Admin only) */}
                {isSuperAdmin && tenants.length > 0 && (
                  <div>
                    <label className="text-sm font-medium mb-2 block">
                      <Building2 className="h-4 w-4 inline mr-1" />
                      Tenant
                    </label>
                    <select
                      value={tenantFilter}
                      onChange={(e) => setTenantFilter(e.target.value)}
                      className="w-full px-3 py-2 border rounded-md bg-background"
                    >
                      <option value="all">All Tenants</option>
                      {tenants.map((tenant) => (
                        <option key={tenant.value} value={tenant.value}>
                          {tenant.label} ({tenant.count})
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {/* User Filter */}
                {users.length > 0 && (
                  <div>
                    <label className="text-sm font-medium mb-2 block">
                      <User className="h-4 w-4 inline mr-1" />
                      User
                    </label>
                    <select
                      value={userFilter}
                      onChange={(e) => setUserFilter(e.target.value)}
                      className="w-full px-3 py-2 border rounded-md bg-background"
                    >
                      <option value="all">All Users</option>
                      {users.map((user) => (
                        <option key={user.value} value={user.value}>
                          {user.label} ({user.count})
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {/* Clear Filters */}
                <div className="flex items-end">
                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={() => {
                      setSearchQuery('');
                      setCategoryFilter('all');
                      setSeverityFilter('all');
                      setTenantFilter('all');
                      setUserFilter('all');
                      setDateRange('7d');
                      setCustomDateFrom('');
                      setCustomDateTo('');
                      setShowCustomDatePicker(false);
                      setPage(1);
                    }}
                  >
                    <XCircle className="h-4 w-4 mr-2" />
                    Clear All Filters
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Audit Logs Table */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
              <CardDescription>
                {isLoading ? 'Loading...' : `${logs.length} events found`}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                  <P className="text-muted-foreground">
                    Loading audit events...
                  </P>
                </div>
              ) : logs.length === 0 ? (
                <div className="text-center py-12">
                  <Shield className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <P className="text-muted-foreground">No audit events found</P>
                </div>
              ) : (
                <div className="space-y-3">
                  {logs.map((log) => (
                    <div
                      key={log.id}
                      onClick={() => handleLogClick(log)}
                      className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors cursor-pointer"
                    >
                      <div className="flex items-center space-x-4 flex-1">
                        <div
                          className={`p-2 rounded-full ${getSeverityColor(log.severity)}`}
                        >
                          {getSeverityIcon(log.severity)}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center space-x-2 mb-2">
                            <span className="font-medium">{log.action}</span>
                            <span className="text-sm text-muted-foreground">
                              on
                            </span>
                            <span className="font-medium">{log.resource}</span>
                            {log.resourceId && (
                              <span className="text-sm text-muted-foreground font-mono">
                                ({log.resourceId.substring(0, 8)}...)
                              </span>
                            )}
                          </div>
                          <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                            <span className="flex items-center space-x-1">
                              <User className="h-3 w-3" />
                              <span>{log.actorName}</span>
                            </span>
                            <span className="flex items-center space-x-1">
                              <Calendar className="h-3 w-3" />
                              <span>
                                {new Date(log.timestamp).toLocaleString()}
                              </span>
                            </span>
                            {isSuperAdmin && log.tenantName && (
                              <span className="flex items-center space-x-1">
                                <Building2 className="h-3 w-3" />
                                <span>{log.tenantName}</span>
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Badge className={getSeverityColor(log.severity)}>
                          {log.severity}
                        </Badge>
                        <Badge variant="outline">{log.category}</Badge>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Pagination */}
              {logs.length > 0 && totalPages > 1 && (
                <div className="flex items-center justify-between mt-6 pt-6 border-t">
                  <P className="text-sm text-muted-foreground">
                    Page {page} of {totalPages}
                  </P>
                  <div className="flex space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                      disabled={page === 1}
                    >
                      Previous
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        setPage((prev) => Math.min(totalPages, prev + 1))
                      }
                      disabled={page === totalPages}
                    >
                      Next
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </>
      )}

      {/* Reports Tab Content */}
      {activeTab === 'reports' && (
        <div className="space-y-6">
          {/* Tenant Filter & Comparison (Super Admin Only) */}
          {isSuperAdmin && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Building2 className="h-5 w-5" />
                  Tenant Analytics
                </CardTitle>
                <CardDescription>
                  View platform-wide analytics or drill down into specific
                  tenants
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Tenant Filter */}
                <div className="flex flex-col sm:flex-row gap-4">
                  <div className="flex-1">
                    <label className="text-sm font-medium mb-2 block">
                      Select Tenant
                    </label>
                    <select
                      value={reportTenantFilter}
                      onChange={(e) => setReportTenantFilter(e.target.value)}
                      className="w-full px-3 py-2 border rounded-lg bg-background"
                    >
                      <option value="all">
                        🌐 All Tenants (Platform-Wide)
                      </option>
                      {tenants.map((tenant) => (
                        <option key={tenant.value} value={tenant.value}>
                          {tenant.label} ({tenant.count} events)
                        </option>
                      ))}
                    </select>
                  </div>
                  {reportData?.tenantInfo && (
                    <div className="flex items-end">
                      <div className="px-4 py-2 bg-primary/10 rounded-lg">
                        <div className="text-xs text-muted-foreground">
                          Viewing
                        </div>
                        <div className="font-semibold">
                          {reportData.tenantInfo.name}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {reportData.tenantInfo.subscription}
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Tenant Comparison Table */}
                {tenantComparison && (
                  <div className="mt-6">
                    <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                      <Users className="h-5 w-5" />
                      Tenant Comparison (Last 30 Days)
                    </h3>
                    <div className="overflow-x-auto">
                      <table className="w-full border-collapse">
                        <thead>
                          <tr className="border-b bg-muted/50">
                            <th className="text-left p-4 font-semibold">
                              Tenant
                            </th>
                            <th className="text-left p-4 font-semibold">
                              Subscription
                            </th>
                            <th className="text-right p-4 font-semibold">
                              Total Events
                            </th>
                            <th className="text-right p-4 font-semibold">
                              Last 30d
                            </th>
                            <th className="text-right p-4 font-semibold">
                              Critical
                            </th>
                            <th className="text-right p-4 font-semibold">
                              Active Users
                            </th>
                            <th className="text-center p-4 font-semibold">
                              Actions
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {tenantComparison.tenants.map(
                            (tenant: Tenant, idx: number) => (
                              <tr
                                key={tenant.tenantId}
                                className={`border-b hover:bg-muted/30 transition-colors ${
                                  !tenant.isActive ? 'opacity-50' : ''
                                }`}
                              >
                                <td className="p-4">
                                  <div className="flex items-center gap-2">
                                    <Building2 className="h-4 w-4 text-primary" />
                                    <div>
                                      <div className="font-medium">
                                        {tenant.tenantName}
                                      </div>
                                      <div className="text-xs text-muted-foreground">
                                        {tenant.tenantSlug}
                                      </div>
                                    </div>
                                    {!tenant.isActive && (
                                      <span className="text-xs px-2 py-1 bg-red-100 dark:bg-red-900/20 text-red-600 dark:text-red-400 rounded">
                                        Inactive
                                      </span>
                                    )}
                                  </div>
                                </td>
                                <td className="p-4">
                                  <span
                                    className={`px-2 py-1 text-xs font-medium rounded ${
                                      tenant.subscription === 'ENTERPRISE'
                                        ? 'bg-purple-100 dark:bg-purple-900/20 text-purple-700 dark:text-purple-300'
                                        : tenant.subscription === 'PRO'
                                          ? 'bg-blue-100 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300'
                                          : 'bg-muted text-muted-foreground'
                                    }`}
                                  >
                                    {tenant.subscription}
                                  </span>
                                </td>
                                <td className="p-4 text-right font-mono">
                                  {tenant.stats.totalEvents.toLocaleString()}
                                </td>
                                <td className="p-4 text-right font-mono font-semibold">
                                  {tenant.stats.last30DaysEvents.toLocaleString()}
                                </td>
                                <td className="p-4 text-right">
                                  {tenant.stats.criticalEvents > 0 ? (
                                    <span className="px-2 py-1 bg-red-100 dark:bg-red-900/20 text-red-600 dark:text-red-400 rounded text-sm font-semibold">
                                      {tenant.stats.criticalEvents}
                                    </span>
                                  ) : (
                                    <span className="text-muted-foreground">
                                      0
                                    </span>
                                  )}
                                </td>
                                <td className="p-4 text-right font-mono">
                                  {tenant.stats.activeUsers}
                                </td>
                                <td className="p-4 text-center">
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() =>
                                      setReportTenantFilter(tenant.tenantId)
                                    }
                                  >
                                    <Eye className="h-4 w-4 mr-1" />
                                    View Details
                                  </Button>
                                </td>
                              </tr>
                            )
                          )}
                        </tbody>
                        <tfoot>
                          <tr className="border-t-2 bg-primary/5 font-bold">
                            <td colSpan={2} className="p-4">
                              Platform Totals
                            </td>
                            <td className="p-4 text-right font-mono">
                              {tenantComparison.platformTotals.totalEvents.toLocaleString()}
                            </td>
                            <td className="p-4 text-right font-mono">
                              {tenantComparison.platformTotals.last30DaysEvents.toLocaleString()}
                            </td>
                            <td className="p-4 text-right font-mono">
                              {tenantComparison.platformTotals.criticalEvents.toLocaleString()}
                            </td>
                            <td className="p-4 text-right font-mono">
                              {tenantComparison.platformTotals.activeUsers.toLocaleString()}
                            </td>
                            <td className="p-4"></td>
                          </tr>
                        </tfoot>
                      </table>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Charts */}
          <ReportsContent
            reportData={reportData}
            isLoading={isLoadingReports}
            isSuperAdmin={isSuperAdmin}
          />
        </div>
      )}

      {/* Audit Log Details Sidebar */}
      <RightSidebar
        isOpen={showDetailsModal}
        onClose={closeDetailsModal}
        width="lg"
        showFullScreenToggle={true}
        icon={
          selectedLog && (
            <div
              className={`p-2 rounded-full ${getSeverityColor(selectedLog.severity)}`}
            >
              {getSeverityIcon(selectedLog.severity)}
            </div>
          )
        }
        title={selectedLog?.action}
        subtitle={
          selectedLog && new Date(selectedLog.timestamp).toLocaleString()
        }
        footer={
          <div className="flex justify-end gap-4">
            <Button variant="outline" onClick={closeDetailsModal}>
              Close
            </Button>
          </div>
        }
      >
        {selectedLog && (
          <div className="space-y-6">
            {/* Basic Information */}
            <div>
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <Eye className="h-5 w-5 text-primary" />
                Basic Information
              </h3>
              <div className="grid grid-cols-2 gap-4 bg-muted/30 p-4 rounded-lg">
                <div>
                  <label className="text-sm font-medium text-muted-foreground">
                    Action
                  </label>
                  <p className="font-mono text-sm mt-2">{selectedLog.action}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">
                    Resource
                  </label>
                  <p className="font-mono text-sm mt-2">
                    {selectedLog.resource}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">
                    Resource ID
                  </label>
                  <p className="font-mono text-sm mt-2">
                    {selectedLog.resourceId || 'N/A'}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">
                    Category
                  </label>
                  <Badge>{selectedLog.category}</Badge>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">
                    Severity
                  </label>
                  <Badge
                    variant={
                      selectedLog.severity === 'CRITICAL'
                        ? 'destructive'
                        : 'default'
                    }
                  >
                    {selectedLog.severity}
                  </Badge>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">
                    Timestamp
                  </label>
                  <p className="text-sm mt-2">
                    {new Date(selectedLog.timestamp).toLocaleString('en-US', {
                      dateStyle: 'full',
                      timeStyle: 'long',
                    })}
                  </p>
                </div>
              </div>
            </div>

            {/* Actor Information */}
            <div>
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <User className="h-5 w-5 text-primary" />
                Actor Information
              </h3>
              <div className="grid grid-cols-2 gap-4 bg-muted/30 p-4 rounded-lg">
                <div>
                  <label className="text-sm font-medium text-muted-foreground">
                    Name
                  </label>
                  <p className="text-sm mt-2">
                    {selectedLog.actorName || 'System'}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">
                    Email
                  </label>
                  <p className="text-sm mt-2">
                    {selectedLog.actorEmail || 'N/A'}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">
                    Role
                  </label>
                  <Badge>{selectedLog.actorRole || 'N/A'}</Badge>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">
                    IP Address
                  </label>
                  <p className="font-mono text-sm mt-2">
                    {selectedLog.ipAddress || 'N/A'}
                  </p>
                </div>
                {isSuperAdmin && selectedLog.tenantName && (
                  <div className="col-span-2">
                    <label className="text-sm font-medium text-muted-foreground">
                      Tenant
                    </label>
                    <p className="text-sm mt-2 flex items-center gap-2">
                      <Building2 className="h-4 w-4" />
                      {selectedLog.tenantName}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* User Agent (Browser & OS) */}
            {selectedLog.userAgent && (
              <div>
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  <Globe className="h-5 w-5 text-primary" />
                  User Agent & Device Information
                </h3>
                <div className="bg-muted/30 p-4 rounded-lg space-y-3">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium text-muted-foreground">
                        Browser
                      </label>
                      <p className="text-sm mt-2 font-medium">
                        {parseUserAgent(selectedLog.userAgent).browser}
                      </p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-muted-foreground">
                        Operating System
                      </label>
                      <p className="text-sm mt-2 font-medium">
                        {parseUserAgent(selectedLog.userAgent).os}
                      </p>
                    </div>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">
                      Full User Agent
                    </label>
                    <p className="font-mono text-xs mt-2 bg-background p-2 rounded border break-all">
                      {selectedLog.userAgent}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Change Details (Diff View) */}
            {selectedLog.metadata &&
              parseMetadataForDiff(selectedLog.metadata) && (
                <div>
                  <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                    <RefreshCw className="h-5 w-5 text-primary" />
                    Change Details (Old vs New)
                  </h3>
                  {(() => {
                    const diff = parseMetadataForDiff(selectedLog.metadata);
                    if (diff?.old && diff?.new) {
                      return (
                        <div className="grid grid-cols-2 gap-4">
                          {/* Old Value */}
                          <div>
                            <div className="bg-red-50 dark:bg-red-950/30 border-2 border-red-200 dark:border-red-800 rounded-lg p-4">
                              <div className="flex items-center gap-2 mb-2">
                                <XCircle className="h-4 w-4 text-destructive" />
                                <label className="text-sm font-semibold text-red-700 dark:text-red-400">
                                  Old Value
                                </label>
                              </div>
                              <pre className="font-mono text-xs bg-background p-4 rounded border overflow-x-auto">
                                {JSON.stringify(diff.old, null, 2)}
                              </pre>
                            </div>
                          </div>

                          {/* New Value */}
                          <div>
                            <div className="bg-green-50 dark:bg-green-950/30 border-2 border-green-200 dark:border-green-800 rounded-lg p-4">
                              <div className="flex items-center gap-2 mb-2">
                                <CheckCircle className="h-4 w-4 text-green-600 dark:text-green-400" />
                                <label className="text-sm font-semibold text-green-700 dark:text-green-400">
                                  New Value
                                </label>
                              </div>
                              <pre className="font-mono text-xs bg-background p-4 rounded border overflow-x-auto">
                                {JSON.stringify(diff.new, null, 2)}
                              </pre>
                            </div>
                          </div>
                        </div>
                      );
                    } else if (diff?.changes) {
                      return (
                        <div className="bg-blue-50 dark:bg-blue-950/30 border-2 border-blue-200 dark:border-blue-800 rounded-lg p-4">
                          <div className="flex items-center gap-2 mb-2">
                            <AlertTriangle className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                            <label className="text-sm font-semibold text-blue-700 dark:text-blue-400">
                              Changes Made
                            </label>
                          </div>
                          <pre className="font-mono text-xs bg-background p-4 rounded border overflow-x-auto">
                            {JSON.stringify(diff.changes, null, 2)}
                          </pre>
                        </div>
                      );
                    }
                    return null;
                  })()}
                </div>
              )}

            {/* Raw Metadata */}
            {selectedLog.metadata && (
              <div>
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  <Filter className="h-5 w-5 text-primary" />
                  Raw Metadata
                </h3>
                <div className="bg-muted/30 p-4 rounded-lg">
                  <pre className="font-mono text-xs overflow-x-auto bg-background p-4 rounded border">
                    {JSON.stringify(selectedLog.metadata, null, 2)}
                  </pre>
                </div>
              </div>
            )}
          </div>
        )}
      </RightSidebar>

      {/* Analytics Tab Content */}
      {activeTab === 'analytics' && (
        <div className="mt-6">
          <AuditAnalytics tenantId={user?.tenantId || undefined} />
        </div>
      )}
    </div>
  );
}
