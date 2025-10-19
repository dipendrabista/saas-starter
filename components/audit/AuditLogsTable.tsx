/**
 * Audit Logs Table Component
 *
 * Displays audit logs in a table format with filtering and pagination
 */

'use client';

import { useState, useEffect } from 'react';
import { format } from 'date-fns';
import {
  Download,
  Search,
  Filter,
  Eye,
  AlertCircle,
  CheckCircle,
  XCircle,
  Info,
} from 'lucide-react';
import { Button } from '@/components/common/Button';
import { Input } from '@/components/common/Input';
import { TableSkeleton } from '@/components/common/Skeleton';
import { EmptyStates } from '@/components/common/EmptyState';
import toast from '@/lib/toast-enhanced';
import { exportToCSV, formatters } from '@/lib/utils/csv-export';
import { logger } from '@/lib/logger';

interface AuditLog {
  id: string;
  action: string;
  resource: string;
  resourceId?: string;
  actorId: string;
  actorName: string;
  actorEmail?: string;
  actorRole?: string;
  targetId?: string;
  targetName?: string;
  metadata?: unknown;
  severity: string;
  category: string;
  ipAddress?: string;
  userAgent?: string;
  timestamp: string;
}

interface FilterOption {
  value: string;
  label: string;
  count: number;
}

interface AuditLogsTableProps {
  tenantId?: string;
  userId?: string;
  showFilters?: boolean;
}

export function AuditLogsTable({
  tenantId,
  userId,
  showFilters = true,
}: AuditLogsTableProps) {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [severityFilter, setSeverityFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Database-driven filter options
  const [categories, setCategories] = useState<FilterOption[]>([]);
  const [severities, setSeverities] = useState<FilterOption[]>([]);
  const [isLoadingFilters, setIsLoadingFilters] = useState(true);

  // Fetch filter options from database
  useEffect(() => {
    fetchFilterOptions();
  }, [tenantId]);

  // Fetch audit logs
  useEffect(() => {
    fetchAuditLogs();
  }, [page, categoryFilter, severityFilter, tenantId, userId]);

  const fetchFilterOptions = async () => {
    try {
      setIsLoadingFilters(true);

      // Get token from localStorage (Google OAuth) or cookies
      const accessToken = localStorage.getItem('access_token');

      const headers: HeadersInit = {
        'Content-Type': 'application/json',
      };

      // Add Authorization header if token exists in localStorage
      if (accessToken) {
        headers['Authorization'] = `Bearer ${accessToken}`;
      }

      const response = await fetch('/api/audit/filters', {
        credentials: 'include',
        headers,
      });

      if (response.ok) {
        const data = await response.json();
        setCategories(data.data.categories || []);
        setSeverities(data.data.severities || []);
      }
    } catch (error) {
      logger.error('Failed to fetch filter options:', error as Error);
      // Set default options if fetch fails
      setCategories([
        { value: 'AUTHENTICATION', label: 'Authentication', count: 0 },
        { value: 'AUTHORIZATION', label: 'Authorization', count: 0 },
        { value: 'DATA_ACCESS', label: 'Data Access', count: 0 },
        { value: 'DATA_MODIFICATION', label: 'Data Modification', count: 0 },
        { value: 'SYSTEM_ADMINISTRATION', label: 'System Admin', count: 0 },
        { value: 'ERROR', label: 'Errors', count: 0 },
      ]);
      setSeverities([
        { value: 'CRITICAL', label: 'Critical', count: 0 },
        { value: 'HIGH', label: 'High', count: 0 },
        { value: 'MEDIUM', label: 'Medium', count: 0 },
        { value: 'LOW', label: 'Low', count: 0 },
      ]);
    } finally {
      setIsLoadingFilters(false);
    }
  };

  const fetchAuditLogs = async () => {
    try {
      setIsLoading(true);
      const params = new URLSearchParams({
        page: page.toString(),
        limit: '50',
        ...(categoryFilter !== 'all' && { category: categoryFilter }),
        ...(severityFilter !== 'all' && { severity: severityFilter }),
        ...(tenantId && { tenantId }),
        ...(userId && { userId }),
        ...(searchQuery && { search: searchQuery }),
      });

      // Get token from localStorage (Google OAuth) or cookies
      const accessToken = localStorage.getItem('access_token');

      const headers: HeadersInit = {
        'Content-Type': 'application/json',
      };

      // Add Authorization header if token exists in localStorage
      if (accessToken) {
        headers['Authorization'] = `Bearer ${accessToken}`;
      }

      const response = await fetch(`/api/audit/logs?${params}`, {
        credentials: 'include', // For cookie-based auth
        headers,
      });
      if (!response.ok) throw new Error('Failed to fetch audit logs');

      const data = await response.json();
      setLogs(data.logs);
      setTotalPages(data.totalPages || 1);
    } catch (error) {
      logger.error('Failed to fetch audit logs:', error as Error);
      toast.error('Failed to load audit logs');
    } finally {
      setIsLoading(false);
    }
  };

  // Handle search
  const handleSearch = () => {
    setPage(1);
    fetchAuditLogs();
  };

  // Handle export
  const handleExport = () => {
    const columns = [
      { key: 'timestamp', label: 'Timestamp', format: formatters.datetime },
      { key: 'action', label: 'Action' },
      { key: 'category', label: 'Category' },
      { key: 'severity', label: 'Severity' },
      { key: 'actorName', label: 'Actor' },
      { key: 'actorEmail', label: 'Email' },
      { key: 'resource', label: 'Resource' },
      { key: 'resourceId', label: 'Resource ID' },
      { key: 'ipAddress', label: 'IP Address' },
    ];

    exportToCSV(logs, columns, {
      filename: `audit-logs-${new Date().toISOString()}.csv`,
    });

    toast.success('Audit logs exported successfully');
  };

  // Get severity icon and color
  const getSeverityDisplay = (severity: string) => {
    switch (severity) {
      case 'CRITICAL':
        return { icon: XCircle, color: 'text-red-600 dark:text-red-400', bg: 'bg-red-500/10' };
      case 'HIGH':
        return {
          icon: AlertCircle,
          color: 'text-orange-600',
          bg: 'bg-orange-50',
        };
      case 'MEDIUM':
        return { icon: Info, color: 'text-yellow-600 dark:text-yellow-400', bg: 'bg-yellow-500/10' };
      case 'LOW':
        return {
          icon: CheckCircle,
          color: 'text-green-600 dark:text-green-400',
          bg: 'bg-green-500/10',
        };
      default:
        return { icon: Info, color: 'text-muted-foreground', bg: 'bg-muted' };
    }
  };

  if (isLoading) {
    return <TableSkeleton rows={10} columns={7} />;
  }

  return (
    <div className="space-y-4">
      {/* Filters */}
      {showFilters && (
        <div className="flex flex-wrap gap-4 items-center justify-between">
          <div className="flex gap-2 flex-1 max-w-md">
            <Input
              type="text"
              placeholder="Search logs..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              className="flex-1"
            />
            <Button onClick={handleSearch} variant="outline">
              <Search className="h-4 w-4" />
            </Button>
          </div>

          <div className="flex gap-2">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="px-3 py-2 border rounded-md text-sm"
              disabled={isLoadingFilters}
            >
              <option value="all">
                All Categories {!isLoadingFilters && `(${logs.length})`}
              </option>
              {categories.map((cat) => (
                <option key={cat.value} value={cat.value}>
                  {cat.label} ({cat.count})
                </option>
              ))}
            </select>

            <select
              value={severityFilter}
              onChange={(e) => setSeverityFilter(e.target.value)}
              className="px-3 py-2 border rounded-md text-sm"
              disabled={isLoadingFilters}
            >
              <option value="all">
                All Severities {!isLoadingFilters && `(${logs.length})`}
              </option>
              {severities.map((sev) => (
                <option key={sev.value} value={sev.value}>
                  {sev.label} ({sev.count})
                </option>
              ))}
            </select>

            <Button onClick={handleExport} variant="outline">
              <Download className="h-4 w-4 mr-2" />
              Export
            </Button>
          </div>
        </div>
      )}

      {/* Table */}
      {logs.length === 0 ? (
        <EmptyStates.NoData
          title="No audit logs found"
          description="No audit logs match your current filters."
        />
      ) : (
        <div className="border rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-muted border-b">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase">
                    Time
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase">
                    Action
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase">
                    Actor
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase">
                    Resource
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase">
                    Category
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase">
                    Severity
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase">
                    IP
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {logs.map((log) => {
                  const severityDisplay = getSeverityDisplay(log.severity);
                  const SeverityIcon = severityDisplay.icon;

                  return (
                    <tr key={log.id} className="hover:bg-muted">
                      <td className="px-4 py-3 text-sm text-foreground">
                        {format(new Date(log.timestamp), 'MMM dd, HH:mm:ss')}
                      </td>
                      <td className="px-4 py-3 text-sm font-medium text-foreground">
                        {log.action}
                      </td>
                      <td className="px-4 py-3 text-sm">
                        <div>
                          <div className="font-medium text-foreground">
                            {log.actorName}
                          </div>
                          {log.actorEmail && (
                            <div className="text-xs text-muted-foreground">
                              {log.actorEmail}
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-sm">
                        <div className="font-medium text-foreground">
                          {log.resource}
                        </div>
                        {log.resourceId && (
                          <div className="text-xs text-muted-foreground font-mono">
                            {log.resourceId.slice(0, 8)}...
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3 text-sm text-muted-foreground">
                        <span className="text-xs bg-muted px-2 py-1 rounded">
                          {log.category}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm">
                        <div
                          className={`flex items-center gap-2 ${severityDisplay.color}`}
                        >
                          <SeverityIcon className="h-4 w-4" />
                          <span className="text-xs font-medium">
                            {log.severity}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-sm text-muted-foreground font-mono">
                        {log.ipAddress}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <Button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            variant="outline"
          >
            Previous
          </Button>
          <span className="text-sm text-muted-foreground">
            Page {page} of {totalPages}
          </span>
          <Button
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            variant="outline"
          >
            Next
          </Button>
        </div>
      )}
    </div>
  );
}
