/**
 * Audit Analytics Component
 *
 * Comprehensive analytics dashboard for audit logs:
 * - Tenant-wise view
 * - User-wise view
 * - Organization-wise view
 * - Interactive charts and tables
 */

'use client';

import React, { useState, useEffect } from 'react';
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
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import {
  Building2,
  Users,
  User as UserIcon,
  TrendingUp,
  Activity,
  AlertTriangle,
  Calendar,
  Download,
} from 'lucide-react';
import { H2 } from '@/components/common/Typography';
import { toast } from 'sonner';
import { logger } from '@/lib/logger';
import { User as PrismaUser } from '@prisma/client';
import { Tenant as PrismaTenant } from '@prisma/client';

interface Props {
  tenantId?: string;
}

type ViewType = 'tenant' | 'user' | 'organization';
type PeriodType = '7d' | '30d' | '90d' | '1y';

// Analytics data interfaces
interface TenantAnalytics {
  tenantId: string;
  tenantName: string;
  subdomain: string | null;
  totalEvents: number;
}

interface UserAnalytics {
  userId: string;
  userName: string;
  userEmail: string;
  userRole: string;
  totalActions: number;
}

interface OrganizationAnalytics {
  orgId: string;
  orgName: string;
  totalEvents: number;
}

const COLORS = [
  '#3b82f6',
  '#10b981',
  '#f59e0b',
  '#ef4444',
  '#8b5cf6',
  '#ec4899',
];

export default function AuditAnalytics({ tenantId }: Props) {
  const [view, setView] = useState<ViewType>('tenant');
  const [period, setPeriod] = useState<PeriodType>('30d');
  const [loading, setLoading] = useState(true);
  const [analytics, setAnalytics] = useState<any>(null);
  const [selectedOrg, setSelectedOrg] = useState<string | null>(null);
  const [selectedUser, setSelectedUser] = useState<string | null>(null);

  // Fetch analytics data
  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('access_token');
      if (!token) return;

      const params = new URLSearchParams({
        view,
        period,
        ...(tenantId && { tenantId }),
        ...(selectedOrg && { organizationId: selectedOrg }),
        ...(selectedUser && { userId: selectedUser }),
      });

      const response = await fetch(`/api/audit/analytics?${params}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setAnalytics(data.analytics);
      } else {
        const error = await response.json();
        toast.error(error.error || 'Failed to load analytics');
      }
    } catch (error) {
      logger.error('Error fetching analytics:', error as Error);
      toast.error('Failed to load analytics');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, [view, period, tenantId, selectedOrg, selectedUser]);

  // Export to CSV
  const exportToCSV = () => {
    if (!analytics) return;

    let csvContent = 'data:text/csv;charset=utf-8,';

    if (view === 'tenant' && analytics.tenants) {
      csvContent += 'Tenant ID,Tenant Name,Subdomain,Total Events\n';
      analytics.tenants.forEach((t: any) => {
        csvContent += `${t.tenantId},${t.tenantName},${t.subdomain},${t.totalEvents}\n`;
      });
    } else if (view === 'user' && analytics.users) {
      csvContent += 'User ID,User Name,User Email,Role,Total Actions\n';
      analytics.users.forEach((u: any) => {
        csvContent += `${u.userId},${u.userName},${u.userEmail},${u.userRole},${u.totalActions}\n`;
      });
    } else if (view === 'organization' && analytics.organizations) {
      csvContent += 'Organization ID,Organization Name,Total Events\n';
      analytics.organizations.forEach((o: any) => {
        csvContent += `${o.organizationId},${o.organizationName},${o.totalEvents}\n`;
      });
    }

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `audit-analytics-${view}-${period}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    toast.success('Analytics exported successfully');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!analytics) {
    return (
      <div className="text-center py-12">
        <AlertTriangle className="mx-auto h-12 w-12 text-muted-foreground" />
        <p className="mt-4 text-muted-foreground">
          No analytics data available
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header with Controls */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <H2>Audit Analytics</H2>
          <p className="text-muted-foreground mt-2">
            Comprehensive insights into audit logs
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {/* View Toggle */}
          <div className="flex rounded-lg border bg-background">
            <button
              onClick={() => setView('tenant')}
              className={`px-4 py-2 text-sm font-medium rounded-l-lg transition-colors ${
                view === 'tenant'
                  ? 'bg-primary text-primary-foreground'
                  : 'hover:bg-muted'
              }`}
            >
              <Building2 className="w-4 h-4 inline mr-2" />
              Tenants
            </button>
            <button
              onClick={() => setView('user')}
              className={`px-4 py-2 text-sm font-medium transition-colors ${
                view === 'user'
                  ? 'bg-primary text-primary-foreground'
                  : 'hover:bg-muted'
              }`}
            >
              <Users className="w-4 h-4 inline mr-2" />
              Users
            </button>
            <button
              onClick={() => setView('organization')}
              className={`px-4 py-2 text-sm font-medium rounded-r-lg transition-colors ${
                view === 'organization'
                  ? 'bg-primary text-primary-foreground'
                  : 'hover:bg-muted'
              }`}
            >
              <Activity className="w-4 h-4 inline mr-2" />
              Organizations
            </button>
          </div>

          {/* Period Selector */}
          <select
            value={period}
            onChange={(e) => setPeriod(e.target.value as PeriodType)}
            className="px-4 py-2 rounded-lg border bg-background"
          >
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="90d">Last 90 days</option>
            <option value="1y">Last year</option>
          </select>

          {/* Export Button */}
          <button
            onClick={exportToCSV}
            className="px-4 py-2 rounded-lg border bg-background hover:bg-muted transition-colors"
          >
            <Download className="w-4 h-4 inline mr-2" />
            Export
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      {analytics.summary && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-6 rounded-lg border bg-card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Events</p>
                <p className="text-2xl font-bold mt-2">
                  {analytics.summary.totalEvents.toLocaleString()}
                </p>
              </div>
              <Activity className="h-10 w-10 text-primary opacity-20" />
            </div>
          </div>

          <div className="p-6 rounded-lg border bg-card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Unique Actors</p>
                <p className="text-2xl font-bold mt-2">
                  {analytics.summary.uniqueActors.toLocaleString()}
                </p>
              </div>
              <UserIcon className="h-10 w-10 text-primary opacity-20" />
            </div>
          </div>

          <div className="p-6 rounded-lg border bg-card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Critical Events</p>
                <p className="text-2xl font-bold mt-2 text-destructive">
                  {analytics.summary.criticalEvents.toLocaleString()}
                </p>
              </div>
              <AlertTriangle className="h-10 w-10 text-destructive opacity-20" />
            </div>
          </div>
        </div>
      )}

      {/* Activity Trend Chart */}
      {analytics.trend && analytics.trend.length > 0 && (
        <div className="p-6 rounded-lg border bg-card">
          <h3 className="text-lg font-semibold mb-4 flex items-center">
            <TrendingUp className="w-5 h-5 mr-2" />
            Activity Trend
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={analytics.trend}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
              <XAxis
                dataKey="date"
                tickFormatter={(value) => new Date(value).toLocaleDateString()}
                className="text-xs"
              />
              <YAxis className="text-xs" />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'hsl(var(--card))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '8px',
                }}
                labelFormatter={(value) => new Date(value).toLocaleDateString()}
              />
              <Legend />
              <Line
                type="monotone"
                dataKey="count"
                stroke="hsl(var(--primary))"
                strokeWidth={2}
                name="Events"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Tenant-wise View */}
      {view === 'tenant' && analytics.tenants && (
        <>
          {/* Top Tenants Table */}
          <div className="rounded-lg border bg-card overflow-hidden">
            <div className="p-6 border-b">
              <h3 className="text-lg font-semibold flex items-center">
                <Building2 className="w-5 h-5 mr-2" />
                Top Tenants by Activity
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-muted/50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">
                      Tenant Name
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">
                      Subdomain
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider">
                      Total Events
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {analytics.tenants.map((tenant: TenantAnalytics, index: number) => (
                    <tr key={tenant.tenantId} className="hover:bg-muted/50">
                      <td className="px-6 py-4">
                        <div className="flex items-center">
                          <div className="flex-shrink-0 h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center mr-3">
                            <span className="text-sm font-medium text-primary">
                              {index + 1}
                            </span>
                          </div>
                          <span className="font-medium">
                            {tenant.tenantName}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-muted-foreground">
                        {tenant.subdomain}
                      </td>
                      <td className="px-6 py-4 text-right font-semibold">
                        {tenant.totalEvents.toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Category Breakdown Chart */}
          {analytics.categoryBreakdown &&
            analytics.categoryBreakdown.length > 0 && (
              <div className="p-6 rounded-lg border bg-card">
                <h3 className="text-lg font-semibold mb-4">
                  Events by Category (Top Tenant)
                </h3>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={analytics.categoryBreakdown
                        .filter(
                          (cb: any) =>
                            cb.tenantId === analytics.tenants[0]?.tenantId
                        )
                        .map((cb: any) => ({
                          name: cb.category,
                          value: cb.count,
                        }))}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={(entry) => `${entry.name}: ${entry.value}`}
                      outerRadius={100}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {analytics.categoryBreakdown.map(
                        (_: unknown, index: number) => (
                          <Cell
                            key={`cell-${index}`}
                            fill={COLORS[index % COLORS.length]}
                          />
                        )
                      )}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'hsl(var(--card))',
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px',
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            )}
        </>
      )}

      {/* User-wise View */}
      {view === 'user' && analytics.users && (
        <>
          {/* Top Users Table */}
          <div className="rounded-lg border bg-card overflow-hidden">
            <div className="p-6 border-b">
              <h3 className="text-lg font-semibold flex items-center">
                <Users className="w-5 h-5 mr-2" />
                Top Users by Activity
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-muted/50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">
                      User
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">
                      Email
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">
                      Role
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider">
                      Total Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {analytics.users.map((user: UserAnalytics, index: number) => (
                    <tr key={user.userId} className="hover:bg-muted/50">
                      <td className="px-6 py-4">
                        <div className="flex items-center">
                          <div className="flex-shrink-0 h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center mr-3">
                            <UserIcon className="w-4 h-4 text-primary" />
                          </div>
                          <span className="font-medium">{user.userName}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-muted-foreground">
                        {user.userEmail}
                      </td>
                      <td className="px-6 py-4">
                        <span className="px-2 py-1 text-xs rounded-full bg-primary/10 text-primary">
                          {user.userRole}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right font-semibold">
                        {user.totalActions.toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* User Actions Chart */}
          {analytics.actionBreakdown &&
            analytics.actionBreakdown.length > 0 && (
              <div className="p-6 rounded-lg border bg-card">
                <h3 className="text-lg font-semibold mb-4">
                  Top Actions (Most Active User)
                </h3>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart
                    data={analytics.actionBreakdown
                      .filter(
                        (ab: any) => ab.userId === analytics.users[0]?.userId
                      )
                      .map((ab: any) => ({
                        action: ab.action,
                        count: ab.count,
                      }))}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      className="stroke-muted"
                    />
                    <XAxis
                      dataKey="action"
                      angle={-45}
                      textAnchor="end"
                      height={100}
                    />
                    <YAxis />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'hsl(var(--card))',
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px',
                      }}
                    />
                    <Bar dataKey="count" fill="hsl(var(--primary))" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
        </>
      )}

      {/* Organization-wise View */}
      {view === 'organization' && analytics.organizations && (
        <>
          {/* Organizations Table */}
          <div className="rounded-lg border bg-card overflow-hidden">
            <div className="p-6 border-b">
              <h3 className="text-lg font-semibold flex items-center">
                <Activity className="w-5 h-5 mr-2" />
                Organizations Activity
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-muted/50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">
                      Organization
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider">
                      Total Events
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {analytics.organizations.map((org: OrganizationAnalytics, index: number) => (
                    <tr key={org.orgId} className="hover:bg-muted/50">
                      <td className="px-6 py-4">
                        <div className="flex items-center">
                          <div className="flex-shrink-0 h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center mr-3">
                            <span className="text-sm font-medium text-primary">
                              {index + 1}
                            </span>
                          </div>
                          <span className="font-medium">
                            {org.orgName}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right font-semibold">
                        {org.totalEvents.toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Organization Users Breakdown */}
          {analytics.userBreakdown && analytics.userBreakdown.length > 0 && (
            <div className="p-6 rounded-lg border bg-card">
              <h3 className="text-lg font-semibold mb-4">
                Top Users (First Organization)
              </h3>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart
                  data={analytics.userBreakdown
                    .filter(
                      (ub: any) =>
                        ub.organizationId ===
                        analytics.organizations[0]?.organizationId
                    )
                    .slice(0, 10)
                    .map((ub: any) => ({
                      user: ub.userName,
                      count: ub.actionsCount,
                    }))}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    className="stroke-muted"
                  />
                  <XAxis
                    dataKey="user"
                    angle={-45}
                    textAnchor="end"
                    height={100}
                  />
                  <YAxis />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'hsl(var(--card))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px',
                    }}
                  />
                  <Bar dataKey="count" fill="hsl(var(--primary))" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </>
      )}
    </div>
  );
}
