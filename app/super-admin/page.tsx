/**
 * Super Admin Dashboard
 *
 * Global dashboard for super admins to manage all tenants.
 * Only accessible to users with SUPER_ADMIN role.
 */

'use client';

import { useState, useEffect } from 'react';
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
import { H1, H2, H3, P } from '@/components/common/Typography';
import { Badge } from '@/components/common/Badge';
import { Input } from '@/components/common/Input';
import {
  Building2,
  Users,
  CreditCard,
  TrendingUp,
  Plus,
  Settings,
  Eye,
  MoreHorizontal,
  ChevronLeft,
  ChevronRight,
  Search,
  Filter,
  UserCircle,
  Pause,
  Play,
  Trash2,
  DollarSign,
  AlertTriangle,
} from 'lucide-react';
import { toast } from 'sonner';

interface Tenant {
  id: string;
  name: string;
  slug: string;
  subdomain?: string;
  domain?: string;
  subscription: string;
  isActive: boolean;
  createdAt: string;
  userCount: number;
  lastActivity: string;
}

interface SuperAdminStats {
  // Tenant Statistics
  totalTenants: number;
  activeTenants: number;
  inactiveTenants: number;

  // User Statistics
  totalUsers: number;
  activeUsers: number;
  inactiveUsers: number;
  totalAdmins: number;
  totalSuperAdmins: number;
  totalRegularUsers: number;

  // Subscription Statistics
  totalSubscriptions: number;

  // Distributions
  roleDistribution: Array<{ role: string; count: number }>;
  subscriptionDistribution: Array<{ plan: string; count: number }>;

  // Recent Activity
  recentTenants: Tenant[];

  // Calculated Metrics
  averageUsersPerTenant: string | number;
  tenantGrowthRate: number;

  // Revenue Statistics
  monthlyRecurringRevenue?: number;
  totalRevenue?: number;
  failedPayments?: number;
}

export default function SuperAdminPage() {
  const router = useRouter();
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const { hasPermission, isLoading: permissionsLoading } = usePermissions();
  const [stats, setStats] = useState<SuperAdminStats | null>(null);
  const [loading, setLoading] = useState(true);

  // ✅ Super Admin Only Access
  useEffect(() => {
    if (authLoading || permissionsLoading) return;

    if (!isAuthenticated || !user) {
      router.push('/auth/login');
      return;
    }

    if (!hasPermission('super_admin:view_dashboard')) {
      router.push('/dashboard');
      toast.error('Access denied. Super Admin only.');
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

  // Delete confirmation modal states
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [tenantToDelete, setTenantToDelete] = useState<Tenant | null>(null);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');

  // Suspend/Activate modal states
  const [showSuspendModal, setShowSuspendModal] = useState(false);
  const [tenantToSuspend, setTenantToSuspend] = useState<Tenant | null>(null);

  // Change plan modal states
  const [showPlanModal, setShowPlanModal] = useState(false);
  const [tenantToChangePlan, setTenantToChangePlan] = useState<Tenant | null>(
    null
  );
  const [selectedPlan, setSelectedPlan] = useState<string>('');

  // Pagination state for Recent Tenants
  const [currentPage, setCurrentPage] = useState(1);
  const tenantsPerPage = 2;

  // Helper function to get tenant URL (for opening)
  const getTenantUrl = (tenant: Tenant) => {
    if (tenant.subdomain) {
      return `http://${tenant.subdomain}.localhost:3000`;
    } else if (tenant.domain) {
      return `http://${tenant.domain}`;
    } else {
      return `http://localhost:3000`;
    }
  };

  // Helper function to get tenant display URL (for showing in UI)
  const getTenantDisplayUrl = (tenant: Tenant) => {
    if (tenant.subdomain) {
      return `${tenant.subdomain}.localhost:3000`;
    } else if (tenant.domain) {
      return tenant.domain;
    } else {
      return 'No domain';
    }
  };

  // Helper function to open tenant app in new tab
  const openTenantApp = (tenant: Tenant) => {
    const url = getTenantUrl(tenant);
    window.open(url, '_blank');
  };

  // Simple tenant list without filters (filters available in management page)
  const allTenants = stats?.recentTenants || [];

  // Pagination calculations
  const indexOfLastTenant = currentPage * tenantsPerPage;
  const indexOfFirstTenant = indexOfLastTenant - tenantsPerPage;
  const currentTenants = allTenants.slice(
    indexOfFirstTenant,
    indexOfLastTenant
  );
  const totalPages = Math.ceil(allTenants.length / tenantsPerPage);

  // Pagination handlers
  const goToNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
    }
  };

  const goToPreviousPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
    }
  };

  const goToPage = (pageNumber: number) => {
    setCurrentPage(pageNumber);
  };

  // Helper function to format role names
  const formatRoleName = (role: string) => {
    return role
      .split('_')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(' ');
  };

  // Tenant action handlers
  const handleViewTenant = (tenantId: string) => {
    window.location.href = `/super-admin/tenants/${tenantId}`;
  };

  const handleViewUsers = (tenantId: string) => {
    window.location.href = `/super-admin/tenants/${tenantId}/users`;
  };

  const handleSuspendTenant = (tenant: Tenant) => {
    setTenantToSuspend(tenant);
    setShowSuspendModal(true);
  };

  const confirmSuspendTenant = async () => {
    if (!tenantToSuspend) return;

    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(
        `/api/super-admin/tenants/${tenantToSuspend.id}`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ isActive: !tenantToSuspend.isActive }),
        }
      );

      if (response.ok) {
        toast.success(
          `Tenant ${tenantToSuspend.isActive ? 'suspended' : 'activated'} successfully`
        );
        setShowSuspendModal(false);
        setTenantToSuspend(null);
        fetchStats(); // Refresh data
      } else {
        const error = await response.json();
        toast.error(error.error || 'Failed to update tenant status');
      }
    } catch (error) {
      toast.error('An error occurred');
    }
  };

  const cancelSuspendTenant = () => {
    setShowSuspendModal(false);
    setTenantToSuspend(null);
  };

  const handleChangePlan = (tenant: Tenant) => {
    setTenantToChangePlan(tenant);
    setSelectedPlan(tenant.subscription);
    setShowPlanModal(true);
  };

  const confirmChangePlan = async () => {
    if (!tenantToChangePlan || !selectedPlan) return;

    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(
        `/api/super-admin/tenants/${tenantToChangePlan.id}`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ subscription: selectedPlan }),
        }
      );

      if (response.ok) {
        toast.success('Subscription plan updated successfully');
        setShowPlanModal(false);
        setTenantToChangePlan(null);
        setSelectedPlan('');
        fetchStats(); // Refresh data
      } else {
        const error = await response.json();
        toast.error(error.error || 'Failed to update subscription plan');
      }
    } catch (error) {
      toast.error('An error occurred');
    }
  };

  const cancelChangePlan = () => {
    setShowPlanModal(false);
    setTenantToChangePlan(null);
    setSelectedPlan('');
  };

  const handleDeleteTenant = (tenant: Tenant) => {
    setTenantToDelete(tenant);
    setShowDeleteModal(true);
    setDeleteConfirmText('');
  };

  const confirmDeleteTenant = async () => {
    if (!tenantToDelete) return;

    if (deleteConfirmText !== tenantToDelete.name) {
      toast.error('Deletion cancelled - name did not match');
      return;
    }

    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(
        `/api/super-admin/tenants/${tenantToDelete.id}`,
        {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.ok) {
        toast.success('Tenant deleted successfully');
        setShowDeleteModal(false);
        setTenantToDelete(null);
        setDeleteConfirmText('');
        fetchStats(); // Refresh data
      } else {
        const error = await response.json();
        toast.error(error.error || 'Failed to delete tenant');
      }
    } catch (error) {
      toast.error('An error occurred');
    }
  };

  const cancelDeleteTenant = () => {
    setShowDeleteModal(false);
    setTenantToDelete(null);
    setDeleteConfirmText('');
  };

  useEffect(() => {
    if (isAuthenticated && user?.role === 'super_admin') {
      fetchStats();
    }
  }, [isAuthenticated, user]);

  const fetchStats = async () => {
    try {
      const token = localStorage.getItem('access_token');
      if (!token) {
        toast.error('Authentication token not found');
        setLoading(false);
        return;
      }

      const response = await fetch('/api/super-admin/stats', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setStats(data);
      } else {
        const errorData = await response.json();
        toast.error(errorData.error || 'Failed to fetch super admin stats');
      }
    } catch (error) {
      toast.error('Failed to fetch super admin stats');
    } finally {
      setLoading(false);
    }
  };

  if (authLoading || permissionsLoading || loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <P>Loading super admin dashboard...</P>
        </div>
      </div>
    );
  }

  if (!isAuthenticated || user?.role !== 'super_admin') {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6">
            <div className="text-center">
              <H3 className="mb-2">Access Denied</H3>
              <P className="text-muted-foreground">
                You need super admin privileges to access this page.
              </P>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <H1>Super Admin Dashboard</H1>
          <P className="text-muted-foreground mt-2">
            Manage all tenants and system-wide settings
          </P>
        </div>
        <div className="flex gap-2">
          <Button
            onClick={() => (window.location.href = '/super-admin/tenants')}
          >
            <Building2 className="h-4 w-4 mr-2" />
            Manage Tenants
          </Button>
          <Button
            variant="outline"
            onClick={() => (window.location.href = '/super-admin/tenants')}
          >
            <Plus className="h-4 w-4 mr-2" />
            Create Tenant
          </Button>
        </div>
      </div>

      {/* Stats Cards - Database Driven */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Tenants</CardTitle>
            <Building2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">
              {stats?.totalTenants || 0}
            </div>
            <P className="text-xs text-muted-foreground">
              {stats?.activeTenants || 0} active • {stats?.inactiveTenants || 0}{' '}
              inactive
            </P>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Users</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">
              {stats?.totalUsers || 0}
            </div>
            <P className="text-xs text-muted-foreground">
              {stats?.activeUsers || 0} active • {stats?.inactiveUsers || 0}{' '}
              inactive
            </P>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Monthly Revenue
            </CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">
              ${stats?.monthlyRecurringRevenue?.toLocaleString() || '0'}
            </div>
            <P className="text-xs text-muted-foreground">
              ${stats?.totalRevenue?.toLocaleString() || '0'} total revenue
            </P>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Admins</CardTitle>
            <Settings className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">
              {(stats?.totalAdmins || 0) + (stats?.totalSuperAdmins || 0)}
            </div>
            <P className="text-xs text-muted-foreground">
              {stats?.totalSuperAdmins || 0} super • {stats?.totalAdmins || 0}{' '}
              regular
            </P>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Avg Users/Tenant
            </CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">
              {stats?.averageUsersPerTenant || '0.00'}
            </div>
            <P className="text-xs text-muted-foreground">
              {stats?.failedPayments || 0} failed payments
            </P>
          </CardContent>
        </Card>
      </div>

      {/* Additional Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        {/* Role Distribution */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Users by Role</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {stats?.roleDistribution?.map((item) => (
                <div
                  key={item.role}
                  className="flex items-center justify-between"
                >
                  <span className="text-sm text-muted-foreground">
                    {formatRoleName(item.role)}
                  </span>
                  <span className="text-sm font-semibold">{item.count}</span>
                </div>
              )) || <P className="text-xs text-muted-foreground">No data</P>}
            </div>
          </CardContent>
        </Card>

        {/* Subscription Distribution */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">
              Tenants by Plan
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {stats?.subscriptionDistribution?.map((item) => (
                <div
                  key={item.plan}
                  className="flex items-center justify-between"
                >
                  <span className="text-sm text-muted-foreground uppercase">
                    {item.plan}
                  </span>
                  <span className="text-sm font-semibold">{item.count}</span>
                </div>
              )) || <P className="text-xs text-muted-foreground">No data</P>}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Tenants - Quick Overview */}
      <div className="mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
            <div>
              <CardTitle>Recent Tenants</CardTitle>
              <CardDescription>
                Quick overview of recent organizations
              </CardDescription>
            </div>
            <div className="flex items-center gap-4">
              {totalPages > 1 && (
                <P className="text-sm text-muted-foreground">
                  Page {currentPage} of {totalPages}
                </P>
              )}
              <Button
                variant="outline"
                size="sm"
                onClick={() => (window.location.href = '/super-admin/tenants')}
              >
                View All ({allTenants.length})
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {currentTenants.map((tenant) => (
                <div
                  key={tenant.id}
                  className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                >
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center">
                      <Building2 className="h-4 w-4 text-primary" />
                    </div>
                    <div>
                      <H2 className="font-semibold text-sm">{tenant.name}</H2>
                      <P className="text-xs text-muted-foreground">
                        {getTenantDisplayUrl(tenant)}
                      </P>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="text-right mr-2 space-y-1">
                      <div className="flex items-center gap-2 justify-end">
                        <Badge
                          variant={tenant.isActive ? 'default' : 'secondary'}
                          className="text-xs"
                        >
                          {tenant.isActive ? 'Active' : 'Inactive'}
                        </Badge>
                        <Badge
                          className={`text-xs ${
                            tenant.subscription === 'FREE'
                              ? 'bg-muted text-muted-foreground'
                              : tenant.subscription === 'PRO'
                                ? 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-200'
                                : 'bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-200'
                          }`}
                        >
                          {tenant.subscription}
                        </Badge>
                      </div>
                      <P className="text-xs text-muted-foreground">
                        {tenant.userCount} users
                      </P>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      className="text-xs"
                      onClick={() => openTenantApp(tenant)}
                      title={`Open ${tenant.name} app in new tab`}
                    >
                      <Eye className="h-3 w-3 mr-1" />
                      Open App
                    </Button>

                    {/* Quick Actions Dropdown */}
                    <div className="relative group">
                      <Button
                        size="sm"
                        variant="outline"
                        className="text-xs px-2"
                        title="More actions"
                      >
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>

                      {/* Dropdown Menu */}
                      <div className="absolute right-0 mt-2 w-48 bg-background border rounded-lg shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-10">
                        <div className="py-1">
                          <button
                            onClick={() => handleViewTenant(tenant.id)}
                            className="w-full px-4 py-2 text-sm text-left hover:bg-muted flex items-center gap-2"
                          >
                            <Eye className="h-4 w-4" />
                            View Details
                          </button>
                          <button
                            onClick={() => handleViewUsers(tenant.id)}
                            className="w-full px-4 py-2 text-sm text-left hover:bg-muted flex items-center gap-2"
                          >
                            <UserCircle className="h-4 w-4" />
                            View Users
                          </button>
                          <button
                            onClick={() => handleSuspendTenant(tenant)}
                            className="w-full px-4 py-2 text-sm text-left hover:bg-muted flex items-center gap-2"
                          >
                            {tenant.isActive ? (
                              <>
                                <Pause className="h-4 w-4" />
                                Suspend Tenant
                              </>
                            ) : (
                              <>
                                <Play className="h-4 w-4" />
                                Activate Tenant
                              </>
                            )}
                          </button>
                          <button
                            onClick={() => handleChangePlan(tenant)}
                            className="w-full px-4 py-2 text-sm text-left hover:bg-muted flex items-center gap-2"
                          >
                            <CreditCard className="h-4 w-4" />
                            Change Plan
                          </button>
                          <button
                            onClick={() =>
                              (window.location.href = `/super-admin/tenants/${tenant.id}/settings`)
                            }
                            className="w-full px-4 py-2 text-sm text-left hover:bg-muted flex items-center gap-2"
                          >
                            <Settings className="h-4 w-4" />
                            Settings
                          </button>
                          <div className="border-t my-1"></div>
                          <button
                            onClick={() => handleDeleteTenant(tenant)}
                            className="w-full px-4 py-2 text-sm text-left hover:bg-destructive/10 text-destructive flex items-center gap-2"
                          >
                            <Trash2 className="h-4 w-4" />
                            Delete Tenant
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
              {(!stats?.recentTenants || stats.recentTenants.length === 0) && (
                <div className="text-center py-8 text-muted-foreground">
                  <Building2 className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  <P>No tenants found</P>
                </div>
              )}
            </div>

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between mt-6 pt-4 border-t">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={goToPreviousPage}
                  disabled={currentPage === 1}
                  className="gap-2"
                >
                  <ChevronLeft className="h-4 w-4" />
                  Previous
                </Button>

                <div className="flex items-center gap-2">
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                    (pageNum) => (
                      <Button
                        key={pageNum}
                        variant={
                          currentPage === pageNum ? 'default' : 'outline'
                        }
                        size="sm"
                        onClick={() => goToPage(pageNum)}
                        className="w-8 h-8 p-0"
                      >
                        {pageNum}
                      </Button>
                    )
                  )}
                </div>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={goToNextPage}
                  disabled={currentPage === totalPages}
                  className="gap-2"
                >
                  Next
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && tenantToDelete && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <Card className="w-full max-w-md">
            <CardHeader>
              <CardTitle className="text-xl font-semibold text-destructive flex items-center gap-2">
                <AlertTriangle className="h-5 w-5" />
                Delete Tenant
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <P className="text-muted-foreground">
                  ⚠️ <strong>WARNING:</strong> This action cannot be undone.
                </P>
                <P className="text-muted-foreground">
                  This will permanently delete{' '}
                  <strong className="text-foreground">
                    {tenantToDelete.name}
                  </strong>{' '}
                  and all associated data including:
                </P>
                <ul className="list-disc list-inside text-sm text-muted-foreground space-y-1 ml-4">
                  <li>All users ({tenantToDelete.userCount})</li>
                  <li>All projects and organizations</li>
                  <li>All files and data</li>
                  <li>All settings and configurations</li>
                </ul>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">
                  Type{' '}
                  <span className="font-bold text-destructive">
                    {tenantToDelete.name}
                  </span>{' '}
                  to confirm:
                </label>
                <Input
                  type="text"
                  value={deleteConfirmText}
                  onChange={(e) => setDeleteConfirmText(e.target.value)}
                  placeholder="Enter tenant name"
                  className="w-full"
                  autoFocus
                />
              </div>

              <div className="flex gap-4 pt-4">
                <Button
                  variant="outline"
                  onClick={cancelDeleteTenant}
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button
                  variant="destructive"
                  onClick={confirmDeleteTenant}
                  disabled={deleteConfirmText !== tenantToDelete.name}
                  className="flex-1"
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete Permanently
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Suspend/Activate Confirmation Modal */}
      {showSuspendModal && tenantToSuspend && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <Card className="w-full max-w-md">
            <CardHeader>
              <CardTitle className="text-xl font-semibold flex items-center gap-2">
                {tenantToSuspend.isActive ? (
                  <>
                    <Pause className="h-5 w-5 text-orange-500" />
                    Suspend Tenant
                  </>
                ) : (
                  <>
                    <Play className="h-5 w-5 text-green-500" />
                    Activate Tenant
                  </>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <P className="text-muted-foreground">
                Are you sure you want to{' '}
                <strong>
                  {tenantToSuspend.isActive ? 'suspend' : 'activate'}
                </strong>{' '}
                <strong className="text-foreground">
                  {tenantToSuspend.name}
                </strong>
                ?
              </P>

              {tenantToSuspend.isActive && (
                <div className="bg-orange-50 dark:bg-orange-950 p-4 rounded-lg space-y-2">
                  <P className="text-sm font-semibold text-orange-900 dark:text-orange-100">
                    ⚠️ Warning: Suspending will:
                  </P>
                  <ul className="list-disc list-inside text-sm text-orange-800 dark:text-orange-200 space-y-1 ml-2">
                    <li>Block all users from logging in</li>
                    <li>Prevent access to tenant resources</li>
                    <li>Users: {tenantToSuspend.userCount}</li>
                  </ul>
                </div>
              )}

              {!tenantToSuspend.isActive && (
                <div className="bg-green-50 dark:bg-green-950 p-4 rounded-lg">
                  <P className="text-sm text-green-800 dark:text-green-200">
                    ✓ Activating will restore full access for all{' '}
                    {tenantToSuspend.userCount} users.
                  </P>
                </div>
              )}

              <div className="flex gap-4 pt-4">
                <Button
                  variant="outline"
                  onClick={cancelSuspendTenant}
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button
                  variant={tenantToSuspend.isActive ? 'destructive' : 'default'}
                  onClick={confirmSuspendTenant}
                  className="flex-1"
                >
                  {tenantToSuspend.isActive ? (
                    <>
                      <Pause className="h-4 w-4 mr-2" />
                      Suspend
                    </>
                  ) : (
                    <>
                      <Play className="h-4 w-4 mr-2" />
                      Activate
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Change Plan Modal */}
      {showPlanModal && tenantToChangePlan && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <Card className="w-full max-w-md">
            <CardHeader>
              <CardTitle className="text-xl font-semibold flex items-center gap-2">
                <CreditCard className="h-5 w-5 text-primary" />
                Change Subscription Plan
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <P className="text-muted-foreground">
                  Select a new subscription plan for{' '}
                  <strong className="text-foreground">
                    {tenantToChangePlan.name}
                  </strong>
                </P>
                <P className="text-sm text-muted-foreground">
                  Current plan: <Badge>{tenantToChangePlan.subscription}</Badge>
                </P>
              </div>

              <div className="space-y-3">
                {['FREE', 'PRO', 'ENTERPRISE'].map((plan) => (
                  <label
                    key={plan}
                    className={`flex items-center gap-4 p-4 border-2 rounded-lg cursor-pointer transition-all ${
                      selectedPlan === plan
                        ? 'border-primary bg-primary/5'
                        : 'border-border hover:border-primary/50'
                    }`}
                  >
                    <input
                      type="radio"
                      name="plan"
                      value={plan}
                      checked={selectedPlan === plan}
                      onChange={(e) => setSelectedPlan(e.target.value)}
                      className="w-4 h-4 text-primary"
                    />
                    <div className="flex-1">
                      <P className="font-semibold">{plan}</P>
                      <P className="text-sm text-muted-foreground">
                        {plan === 'FREE' && 'Basic features, limited resources'}
                        {plan === 'PRO' && 'Advanced features, more resources'}
                        {plan === 'ENTERPRISE' &&
                          'Full features, unlimited resources'}
                      </P>
                    </div>
                    <div className="text-lg font-bold text-primary">
                      {plan === 'FREE' && '$0'}
                      {plan === 'PRO' && '$29'}
                      {plan === 'ENTERPRISE' && '$99'}
                    </div>
                  </label>
                ))}
              </div>

              <div className="flex gap-4 pt-4">
                <Button
                  variant="outline"
                  onClick={cancelChangePlan}
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button
                  onClick={confirmChangePlan}
                  disabled={
                    !selectedPlan ||
                    selectedPlan === tenantToChangePlan.subscription
                  }
                  className="flex-1"
                >
                  <CreditCard className="h-4 w-4 mr-2" />
                  Update Plan
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
