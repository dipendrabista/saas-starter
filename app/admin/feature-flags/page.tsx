'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { Input } from '@/components/common/Input';
import { Label } from '@/components/common/Label';
import { Badge } from '@/components/common/Badge';
import { H1, H2, P, Lead } from '@/components/common/Typography';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/common/Dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/common/Select';
import { Switch } from '@/components/common/Switch';
import { Textarea } from '@/components/common/Textarea';
import { useConfirmation, ConfirmationModal } from '@/components/common/ConfirmationModal';
import { useAuth, makeAuthenticatedRequest } from '@/hooks/useAuth';
import { usePermissions } from '@/hooks/usePermissions';
import { logger } from '@/lib/logger';
import {
  Plus,
  Settings,
  ToggleLeft,
  ToggleRight,
  Users,
  Building2,
  Globe,
  Trash2,
  Edit,
  Eye,
  BarChart3,
  RefreshCw,
  AlertCircle,
  CheckCircle,
  Clock,
  Target,
  Zap,
} from 'lucide-react';

interface FeatureFlag {
  id: string;
  name: string;
  description?: string;
  isEnabled: boolean;
  scope: 'global' | 'tenant' | 'user';
  rolloutPercentage: number;
  conditions?: string;
  createdAt: string;
  updatedAt: string;
  tenantFlags?: Array<{
    id: string;
    tenantId: string;
    isEnabled: boolean;
    rolloutPercentage: number;
    tenant: {
      id: string;
      name: string;
      subdomain: string;
    };
  }>;
  userFlags?: Array<{
    id: string;
    userId: string;
    isEnabled: boolean;
    user: {
      id: string;
      name: string;
      email: string;
    };
  }>;
}

interface FeatureFlagStats {
  totalFlags: number;
  enabledFlags: number;
  tenantFlags: number;
  userFlags: number;
  globalFlags: number;
}

export default function FeatureFlagsPage() {
  const router = useRouter();
  const { user } = useAuth();
  const { hasPermission, permissions, isLoading } = usePermissions();
  const { confirm } = useConfirmation();

  const [featureFlags, setFeatureFlags] = useState<FeatureFlag[]>([]);
  const [stats, setStats] = useState<FeatureFlagStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Dialog states
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showStatsDialog, setShowStatsDialog] = useState(false);
  const [editingFlag, setEditingFlag] = useState<FeatureFlag | null>(null);

  // Form states
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    isEnabled: false,
    scope: 'global' as 'global' | 'tenant' | 'user',
    rolloutPercentage: 0,
    conditions: '',
  });

  // Check permissions
  const canView = hasPermission('admin:feature_flags_view');
  const canCreate = hasPermission('admin:feature_flags_create');
  const canUpdate = hasPermission('admin:feature_flags_update');
  const canDelete = hasPermission('admin:feature_flags_delete');



  useEffect(() => {
    // Don't redirect while permissions are still loading
    if (isLoading) return;
    
    if (!canView) {
      router.push('/dashboard');
      return;
    }
    fetchFeatureFlags();
    fetchStats();
  }, [canView, router, isLoading]);

  const fetchFeatureFlags = async () => {
    try {
      setLoading(true);
      const response = await makeAuthenticatedRequest('/api/feature-flags');
      if (response.ok) {
        const data = await response.json();
        setFeatureFlags(data.featureFlags || []);
      } else {
        setError('Failed to fetch feature flags');
      }
    } catch (error) {
      logger.error('Failed to fetch feature flags', error as Error, {
        context: 'FeatureFlagsPage.fetchFeatureFlags'
      });
      setError('Failed to fetch feature flags');
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await makeAuthenticatedRequest('/api/feature-flags/stats');
      if (response.ok) {
        const data = await response.json();
        setStats(data.stats);
      }
    } catch (error) {
      logger.error('Failed to fetch feature flag stats', error as Error, {
        context: 'FeatureFlagsPage.fetchStats'
      });
    }
  };

  const handleCreateFlag = async () => {
    try {
      const response = await makeAuthenticatedRequest('/api/feature-flags', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          conditions: formData.conditions ? JSON.parse(formData.conditions) : undefined,
        }),
      });

      if (response.ok) {
        setSuccess('Feature flag created successfully');
        setShowCreateDialog(false);
        resetForm();
        fetchFeatureFlags();
        fetchStats();
      } else {
        const errorData = await response.json();
        setError(errorData.error || 'Failed to create feature flag');
      }
    } catch (error) {
      logger.error('Failed to create feature flag', error as Error, {
        context: 'FeatureFlagsPage.handleCreateFlag'
      });
      setError('Failed to create feature flag');
    }
  };

  const handleUpdateFlag = async () => {
    if (!editingFlag) return;

    try {
      const response = await makeAuthenticatedRequest(`/api/feature-flags/${editingFlag.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          conditions: formData.conditions ? JSON.parse(formData.conditions) : undefined,
        }),
      });

      if (response.ok) {
        setSuccess('Feature flag updated successfully');
        setShowEditDialog(false);
        setEditingFlag(null);
        resetForm();
        fetchFeatureFlags();
        fetchStats();
      } else {
        const errorData = await response.json();
        setError(errorData.error || 'Failed to update feature flag');
      }
    } catch (error) {
      logger.error('Failed to update feature flag', error as Error, {
        context: 'FeatureFlagsPage.handleUpdateFlag'
      });
      setError('Failed to update feature flag');
    }
  };

  const handleDeleteFlag = async (flag: FeatureFlag) => {
    const confirmed = await confirm(
      'Delete Feature Flag',
      `Are you sure you want to delete the feature flag "${flag.name}"? This action cannot be undone.`
    );

    if (!confirmed) return;

    try {
      const response = await makeAuthenticatedRequest(`/api/feature-flags/${flag.id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setSuccess('Feature flag deleted successfully');
        fetchFeatureFlags();
        fetchStats();
      } else {
        const errorData = await response.json();
        setError(errorData.error || 'Failed to delete feature flag');
      }
    } catch (error) {
      logger.error('Failed to delete feature flag', error as Error, {
        context: 'FeatureFlagsPage.handleDeleteFlag'
      });
      setError('Failed to delete feature flag');
    }
  };

  const handleToggleFlag = async (flag: FeatureFlag) => {
    try {
      const response = await makeAuthenticatedRequest(`/api/feature-flags/${flag.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          isEnabled: !flag.isEnabled,
        }),
      });

      if (response.ok) {
        setSuccess(`Feature flag ${!flag.isEnabled ? 'enabled' : 'disabled'} successfully`);
        fetchFeatureFlags();
        fetchStats();
      } else {
        const errorData = await response.json();
        setError(errorData.error || 'Failed to toggle feature flag');
      }
    } catch (error) {
      logger.error('Failed to toggle feature flag', error as Error, {
        context: 'FeatureFlagsPage.handleToggleFlag'
      });
      setError('Failed to toggle feature flag');
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      isEnabled: false,
      scope: 'global',
      rolloutPercentage: 0,
      conditions: '',
    });
  };

  const openEditDialog = (flag: FeatureFlag) => {
    setEditingFlag(flag);
    setFormData({
      name: flag.name,
      description: flag.description || '',
      isEnabled: flag.isEnabled,
      scope: flag.scope,
      rolloutPercentage: flag.rolloutPercentage,
      conditions: flag.conditions || '',
    });
    setShowEditDialog(true);
  };

  const getScopeIcon = (scope: string) => {
    switch (scope) {
      case 'global':
        return <Globe className="h-4 w-4" />;
      case 'tenant':
        return <Building2 className="h-4 w-4" />;
      case 'user':
        return <Users className="h-4 w-4" />;
      default:
        return <Settings className="h-4 w-4" />;
    }
  };

  const getScopeColor = (scope: string) => {
    switch (scope) {
      case 'global':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200';
      case 'tenant':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      case 'user':
        return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200';
    }
  };

  if (!canView) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <AlertCircle className="h-12 w-12 text-destructive mx-auto mb-4" />
          <H1>Access Denied</H1>
          <P>You don't have permission to view feature flags.</P>
        </div>
      </div>
    );
  }

  // Show loading while permissions are being loaded
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <RefreshCw className="h-8 w-8 animate-spin mx-auto mb-4" />
          <P>Loading permissions...</P>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <RefreshCw className="h-8 w-8 animate-spin mx-auto mb-4" />
          <P>Loading feature flags...</P>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <H1>Feature Flags</H1>
          <Lead>Manage feature flags for your application</Lead>
        </div>
        <div className="flex items-center space-x-2">
          <Button
            variant="outline"
            onClick={() => fetchStats()}
            className="flex items-center space-x-2"
          >
            <BarChart3 className="h-4 w-4" />
            <span>Stats</span>
          </Button>
          {canCreate && (
            <Button
              onClick={() => setShowCreateDialog(true)}
              className="flex items-center space-x-2"
            >
              <Plus className="h-4 w-4" />
              <span>Create Flag</span>
            </Button>
          )}
        </div>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-2">
                <Target className="h-4 w-4 text-muted-foreground" />
                <div>
                  <p className="text-sm font-medium">Total Flags</p>
                  <p className="text-2xl font-bold">{stats.totalFlags}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-2">
                <CheckCircle className="h-4 w-4 text-green-600" />
                <div>
                  <p className="text-sm font-medium">Enabled</p>
                  <p className="text-2xl font-bold">{stats.enabledFlags}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-2">
                <Globe className="h-4 w-4 text-blue-600" />
                <div>
                  <p className="text-sm font-medium">Global</p>
                  <p className="text-2xl font-bold">{stats.globalFlags}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-2">
                <Building2 className="h-4 w-4 text-green-600" />
                <div>
                  <p className="text-sm font-medium">Tenant</p>
                  <p className="text-2xl font-bold">{stats.tenantFlags}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-2">
                <Users className="h-4 w-4 text-purple-600" />
                <div>
                  <p className="text-sm font-medium">User</p>
                  <p className="text-2xl font-bold">{stats.userFlags}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Error/Success Messages */}
      {error && (
        <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-4">
          <div className="flex items-center space-x-2">
            <AlertCircle className="h-4 w-4 text-destructive" />
            <p className="text-sm text-destructive">{error}</p>
          </div>
        </div>
      )}

      {success && (
        <div className="bg-green-500/10 border border-green-500/20 rounded-lg p-4">
          <div className="flex items-center space-x-2">
            <CheckCircle className="h-4 w-4 text-green-600" />
            <p className="text-sm text-green-600">{success}</p>
          </div>
        </div>
      )}

      {/* Feature Flags List */}
      <div className="grid gap-4">
        {featureFlags.map((flag) => (
          <Card key={flag.id}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <H2 className="text-lg font-semibold">{flag.name}</H2>
                    <Badge className={getScopeColor(flag.scope)}>
                      <div className="flex items-center space-x-1">
                        {getScopeIcon(flag.scope)}
                        <span className="capitalize">{flag.scope}</span>
                      </div>
                    </Badge>
                    {flag.isEnabled ? (
                      <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                        <CheckCircle className="h-3 w-3 mr-1" />
                        Enabled
                      </Badge>
                    ) : (
                      <Badge className="bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200">
                        <Clock className="h-3 w-3 mr-1" />
                        Disabled
                      </Badge>
                    )}
                  </div>
                  
                  {flag.description && (
                    <P className="text-muted-foreground mb-3">{flag.description}</P>
                  )}

                  <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                    <div className="flex items-center space-x-1">
                      <Target className="h-3 w-3" />
                      <span>{flag.rolloutPercentage}% rollout</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Building2 className="h-3 w-3" />
                      <span>{flag.tenantFlags?.length || 0} tenants</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Users className="h-3 w-3" />
                      <span>{flag.userFlags?.length || 0} users</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Clock className="h-3 w-3" />
                      <span>Updated {new Date(flag.updatedAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  {canUpdate && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleToggleFlag(flag)}
                      className="flex items-center space-x-1"
                    >
                      {flag.isEnabled ? (
                        <ToggleRight className="h-4 w-4" />
                      ) : (
                        <ToggleLeft className="h-4 w-4" />
                      )}
                      <span>{flag.isEnabled ? 'Disable' : 'Enable'}</span>
                    </Button>
                  )}
                  
                  {canUpdate && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => openEditDialog(flag)}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                  )}
                  
                  {canDelete && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDeleteFlag(flag)}
                      className="text-destructive hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Create Feature Flag Dialog */}
      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Create Feature Flag</DialogTitle>
            <DialogDescription>
              Create a new feature flag to control feature availability.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div>
              <Label htmlFor="name">Flag Name</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g., new_dashboard"
              />
            </div>

            <div>
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Describe what this feature flag controls"
                rows={3}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="scope">Scope</Label>
                <Select
                  value={formData.scope}
                  onValueChange={(value: 'global' | 'tenant' | 'user') =>
                    setFormData({ ...formData, scope: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="global">Global</SelectItem>
                    <SelectItem value="tenant">Tenant</SelectItem>
                    <SelectItem value="user">User</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="rollout">Rollout Percentage</Label>
                <Input
                  id="rollout"
                  type="number"
                  min="0"
                  max="100"
                  value={formData.rolloutPercentage}
                  onChange={(e) =>
                    setFormData({ ...formData, rolloutPercentage: parseInt(e.target.value) || 0 })
                  }
                />
              </div>
            </div>

            <div>
              <Label htmlFor="conditions">Conditions (JSON)</Label>
              <Textarea
                id="conditions"
                value={formData.conditions}
                onChange={(e) => setFormData({ ...formData, conditions: e.target.value })}
                placeholder='[{"type": "user_role", "operator": "equals", "value": "admin"}]'
                rows={4}
              />
            </div>

            <div className="flex items-center space-x-2">
              <Switch
                id="enabled"
                checked={formData.isEnabled}
                onCheckedChange={(checked) =>
                  setFormData({ ...formData, isEnabled: checked })
                }
              />
              <Label htmlFor="enabled">Enable by default</Label>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowCreateDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleCreateFlag}>Create Flag</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Feature Flag Dialog */}
      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit Feature Flag</DialogTitle>
            <DialogDescription>
              Update the feature flag settings.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div>
              <Label htmlFor="edit-name">Flag Name</Label>
              <Input
                id="edit-name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                disabled
              />
            </div>

            <div>
              <Label htmlFor="edit-description">Description</Label>
              <Textarea
                id="edit-description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={3}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="edit-scope">Scope</Label>
                <Select
                  value={formData.scope}
                  onValueChange={(value: 'global' | 'tenant' | 'user') =>
                    setFormData({ ...formData, scope: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="global">Global</SelectItem>
                    <SelectItem value="tenant">Tenant</SelectItem>
                    <SelectItem value="user">User</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="edit-rollout">Rollout Percentage</Label>
                <Input
                  id="edit-rollout"
                  type="number"
                  min="0"
                  max="100"
                  value={formData.rolloutPercentage}
                  onChange={(e) =>
                    setFormData({ ...formData, rolloutPercentage: parseInt(e.target.value) || 0 })
                  }
                />
              </div>
            </div>

            <div>
              <Label htmlFor="edit-conditions">Conditions (JSON)</Label>
              <Textarea
                id="edit-conditions"
                value={formData.conditions}
                onChange={(e) => setFormData({ ...formData, conditions: e.target.value })}
                rows={4}
              />
            </div>

            <div className="flex items-center space-x-2">
              <Switch
                id="edit-enabled"
                checked={formData.isEnabled}
                onCheckedChange={(checked) =>
                  setFormData({ ...formData, isEnabled: checked })
                }
              />
              <Label htmlFor="edit-enabled">Enable by default</Label>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowEditDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleUpdateFlag}>Update Flag</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
