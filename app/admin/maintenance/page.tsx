/**
 * Admin Maintenance Control Panel
 * 
 * Allows authorized users to manage maintenance mode
 * Requires admin:maintenance permission
 */

'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { usePermissions } from '@/hooks/usePermissions';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { Input } from '@/components/common/Input';
import { Textarea } from '@/components/common/Textarea';
import { H1, H2, P } from '@/components/common/Typography';
import { Badge } from '@/components/common/Badge';
import { 
  Wrench, 
  Play, 
  Pause, 
  Clock, 
  Calendar,
  AlertTriangle,
  CheckCircle,
  History,
  Settings,
  Users,
  Globe,
  Building2,
  ChevronDown,
  Edit,
  RefreshCw,
  Shield,
  Zap
} from 'lucide-react';
import { toast } from 'sonner';
import { logger } from '@/lib/logger';

interface MaintenanceMode {
  id: string;
  isActive: boolean;
  modeType: string;
  startTime?: string;
  endTime?: string;
  message: string;
  allowedIps: string[];
  allowedUsers: string[];
  createdAt: string;
  tenant?: {
    id: string;
    name: string;
    subdomain: string;
  };
}

interface Tenant {
  id: string;
  name: string;
  subdomain: string;
  domain?: string;
  isActive: boolean;
}

export default function MaintenanceControlPage() {
  const { user } = useAuth();
  const { hasPermission } = usePermissions();
  const [maintenanceMode, setMaintenanceMode] = useState<MaintenanceMode | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showScheduleForm, setShowScheduleForm] = useState(false);
  const [showBypassForm, setShowBypassForm] = useState(false);
  const [showEditForm, setShowEditForm] = useState(false);
  const [history, setHistory] = useState<MaintenanceMode[]>([]);
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [selectedTenantId, setSelectedTenantId] = useState<string>('');
  const [showTenantSelector, setShowTenantSelector] = useState(false);
  const [blockAllTenants, setBlockAllTenants] = useState(false);
  const [historyPage, setHistoryPage] = useState(1);
  const [historyTotalPages, setHistoryTotalPages] = useState(1);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [showTemplates, setShowTemplates] = useState(false);
  const [formData, setFormData] = useState({
    modeType: 'full',
    startTime: '',
    endTime: '',
    message: '',
    allowedIps: '',
    allowedUsers: ''
  });

  // Quick templates for common maintenance scenarios
  const maintenanceTemplates = [
    {
      name: 'Database Maintenance',
      modeType: 'full',
      message: 'We are performing scheduled database maintenance to improve performance. The system will be temporarily unavailable.',
      allowedUsers: '',
      allowedIps: ''
    },
    {
      name: 'Security Update',
      modeType: 'partial',
      message: 'We are applying critical security updates. Some features may be temporarily unavailable.',
      allowedUsers: '',
      allowedIps: '127.0.0.1, ::1'
    },
    {
      name: 'Server Migration',
      modeType: 'full',
      message: 'We are migrating to new servers for better performance. The system will be down for approximately 2 hours.',
      allowedUsers: '',
      allowedIps: ''
    },
    {
      name: 'Emergency Maintenance',
      modeType: 'full',
      message: 'Emergency maintenance is in progress. We apologize for any inconvenience.',
      allowedUsers: '',
      allowedIps: ''
    }
  ];

  // Check permissions
  const canManageMaintenance = hasPermission('admin:maintenance');
  const canScheduleMaintenance = hasPermission('admin:maintenance_schedule');
  const canViewMaintenance = hasPermission('admin:maintenance_view');
  const canConfigureBypass = hasPermission('admin:maintenance_bypass');
  
  // Check if user is super admin
  const isSuperAdmin = user?.role === 'super_admin' || hasPermission('super_admin:all');

  useEffect(() => {
    if (canViewMaintenance) {
      // Initialize with current user's tenant
      if (user?.tenantId) {
        setSelectedTenantId(user.tenantId);
      }
      
      // Fetch tenants if super admin
      if (isSuperAdmin) {
        fetchTenants();
      }
      
      fetchMaintenanceStatus();
      fetchMaintenanceHistory();
    }
  }, [canViewMaintenance, isSuperAdmin, user?.tenantId]);

  // Refetch maintenance data when selected tenant changes
  useEffect(() => {
    if (selectedTenantId && canViewMaintenance) {
      fetchMaintenanceStatus();
      fetchMaintenanceHistory();
    }
  }, [selectedTenantId, canViewMaintenance]);

  const fetchTenants = async () => {
    try {
      const accessToken = localStorage.getItem('access_token');
      const headers: HeadersInit = {};
      
      if (accessToken) {
        headers['Authorization'] = `Bearer ${accessToken}`;
      }

      const response = await fetch('/api/super-admin/tenants', {
        headers
      });
      if (response.ok) {
        const data = await response.json();
        setTenants(data.tenants || []);
      }
    } catch (error) {
      logger.error('Failed to fetch tenants', error as Error);
    }
  };

  const fetchMaintenanceStatus = async () => {
    try {
      const accessToken = localStorage.getItem('access_token');
      const headers: HeadersInit = {};
      
      if (accessToken) {
        headers['Authorization'] = `Bearer ${accessToken}`;
      }

      const url = selectedTenantId && isSuperAdmin 
        ? `/api/maintenance/status?tenantId=${selectedTenantId}`
        : '/api/maintenance/status';

      const response = await fetch(url, {
        headers
      });
      if (response.ok) {
        const data = await response.json();
        setMaintenanceMode(data);
      }
    } catch (error) {
      logger.error('Failed to fetch maintenance status', error as Error);
    }
  };

  const fetchMaintenanceHistory = async (page: number = 1) => {
    setHistoryLoading(true);
    try {
      const accessToken = localStorage.getItem('access_token');
      const headers: HeadersInit = {};
      
      if (accessToken) {
        headers['Authorization'] = `Bearer ${accessToken}`;
      }

      const url = selectedTenantId && isSuperAdmin 
        ? `/api/maintenance/history?limit=10&page=${page}&tenantId=${selectedTenantId}`
        : `/api/maintenance/history?limit=10&page=${page}`;

      const response = await fetch(url, {
        headers
      });
      if (response.ok) {
        const data = await response.json();
        setHistory(data.history || []);
        setHistoryTotalPages(data.totalPages || 1);
        setHistoryPage(page);
      }
    } catch (error) {
      logger.error('Failed to fetch maintenance history', error as Error);
    } finally {
      setHistoryLoading(false);
    }
  };

  const enableMaintenanceMode = async () => {
    if (!canManageMaintenance) {
      toast.error('You do not have permission to manage maintenance mode');
      return;
    }

    setIsLoading(true);
    try {
      const accessToken = localStorage.getItem('access_token');
      const headers: HeadersInit = {
        'Content-Type': 'application/json'
      };
      
      if (accessToken) {
        headers['Authorization'] = `Bearer ${accessToken}`;
      }

      const requestBody: any = {
        modeType: formData.modeType,
        message: formData.message,
        allowedIps: formData.allowedIps.split(',').map(ip => ip.trim()).filter(Boolean),
        allowedUsers: formData.allowedUsers.split(',').map(id => id.trim()).filter(Boolean)
      };

      // Add tenant ID for super admin
      if (selectedTenantId && isSuperAdmin) {
        requestBody.tenantId = selectedTenantId;
      }

      const response = await fetch('/api/maintenance/enable', {
        method: 'POST',
        headers,
        body: JSON.stringify(requestBody)
      });

      if (response.ok) {
        toast.success('Maintenance mode enabled');
        fetchMaintenanceStatus();
        setShowScheduleForm(false);
        setFormData({
          modeType: 'full',
          startTime: '',
          endTime: '',
          message: '',
          allowedIps: '',
          allowedUsers: ''
        });
      } else {
        const error = await response.json();
        toast.error(error.error || 'Failed to enable maintenance mode');
      }
    } catch (error) {
      toast.error('Error enabling maintenance mode');
      logger.error('Failed to enable maintenance mode', error as Error);
    } finally {
      setIsLoading(false);
    }
  };

  const disableMaintenanceMode = async () => {
    if (!canManageMaintenance) {
      toast.error('You do not have permission to manage maintenance mode');
      return;
    }

    setIsLoading(true);
    try {
      const accessToken = localStorage.getItem('access_token');
      const headers: HeadersInit = {
        'Content-Type': 'application/json'
      };
      
      if (accessToken) {
        headers['Authorization'] = `Bearer ${accessToken}`;
      }

      const requestBody: any = {};
      
      // Add tenant ID for super admin
      if (selectedTenantId && isSuperAdmin) {
        requestBody.tenantId = selectedTenantId;
      }

      const response = await fetch('/api/maintenance/disable', {
        method: 'POST',
        headers,
        body: Object.keys(requestBody).length > 0 ? JSON.stringify(requestBody) : undefined
      });

      if (response.ok) {
        toast.success('Maintenance mode disabled');
        fetchMaintenanceStatus();
      } else {
        const error = await response.json();
        toast.error(error.error || 'Failed to disable maintenance mode');
      }
    } catch (error) {
      toast.error('Error disabling maintenance mode');
      logger.error('Failed to disable maintenance mode', error as Error);
    } finally {
      setIsLoading(false);
    }
  };

  const editMaintenanceMode = async () => {
    if (!canManageMaintenance) {
      toast.error('You do not have permission to manage maintenance mode');
      return;
    }

    setIsLoading(true);
    try {
      const accessToken = localStorage.getItem('access_token');
      const headers: HeadersInit = {
        'Content-Type': 'application/json'
      };
      
      if (accessToken) {
        headers['Authorization'] = `Bearer ${accessToken}`;
      }

      const requestBody: any = {
        modeType: formData.modeType,
        message: formData.message,
        allowedIps: formData.allowedIps.split(',').map(ip => ip.trim()).filter(Boolean),
        allowedUsers: formData.allowedUsers.split(',').map(id => id.trim()).filter(Boolean)
      };

      // Add tenant ID for super admin
      if (selectedTenantId && isSuperAdmin) {
        requestBody.tenantId = selectedTenantId;
      }

      const response = await fetch('/api/maintenance/update', {
        method: 'PUT',
        headers,
        body: JSON.stringify(requestBody)
      });

      if (response.ok) {
        toast.success('Maintenance mode updated successfully');
        fetchMaintenanceStatus();
        setShowEditForm(false);
        setFormData({
          modeType: 'full',
          startTime: '',
          endTime: '',
          message: '',
          allowedIps: '',
          allowedUsers: ''
        });
      } else {
        const error = await response.json();
        toast.error(error.error || 'Failed to update maintenance mode');
      }
    } catch (error) {
      toast.error('Error updating maintenance mode');
      logger.error('Failed to update maintenance mode', error as Error);
    } finally {
      setIsLoading(false);
    }
  };

  const startEditMode = () => {
    if (maintenanceMode) {
      setFormData({
        modeType: maintenanceMode.modeType,
        startTime: maintenanceMode.startTime ? new Date(maintenanceMode.startTime).toISOString().slice(0, 16) : '',
        endTime: maintenanceMode.endTime ? new Date(maintenanceMode.endTime).toISOString().slice(0, 16) : '',
        message: maintenanceMode.message,
        allowedIps: maintenanceMode.allowedIps.join(', '),
        allowedUsers: maintenanceMode.allowedUsers.join(', ')
      });
      setShowEditForm(true);
    }
  };

  const applyTemplate = (template: any) => {
    setFormData({
      modeType: template.modeType,
      startTime: '',
      endTime: '',
      message: template.message,
      allowedIps: template.allowedIps,
      allowedUsers: template.allowedUsers
    });
    setShowTemplates(false);
    toast.success(`Applied template: ${template.name}`);
  };

  const previewMaintenance = () => {
    setShowPreview(true);
  };

  const getMaintenanceImpact = () => {
    if (blockAllTenants) {
      return {
        affectedTenants: tenants.length,
        affectedUsers: 'All users across all tenants',
        estimatedDowntime: formData.modeType === 'full' ? 'Complete system unavailability' : 'Limited functionality'
      };
    } else if (selectedTenantId) {
      const selectedTenant = tenants.find(t => t.id === selectedTenantId);
      return {
        affectedTenants: 1,
        affectedUsers: `Users in ${selectedTenant?.name || 'selected tenant'}`,
        estimatedDowntime: formData.modeType === 'full' ? 'Complete tenant unavailability' : 'Limited functionality'
      };
    }
    return {
      affectedTenants: 1,
      affectedUsers: 'Current tenant users',
      estimatedDowntime: formData.modeType === 'full' ? 'Complete system unavailability' : 'Limited functionality'
    };
  };

  const enableMaintenanceForAllTenants = async () => {
    if (!canManageMaintenance || !isSuperAdmin) {
      toast.error('You do not have permission to manage maintenance mode for all tenants');
      return;
    }

    setIsLoading(true);
    try {
      const accessToken = localStorage.getItem('access_token');
      const headers: HeadersInit = {
        'Content-Type': 'application/json'
      };
      
      if (accessToken) {
        headers['Authorization'] = `Bearer ${accessToken}`;
      }

      const requestBody = {
        modeType: formData.modeType,
        message: formData.message,
        allowedIps: formData.allowedIps.split(',').map(ip => ip.trim()).filter(Boolean),
        allowedUsers: formData.allowedUsers.split(',').map(id => id.trim()).filter(Boolean),
        allTenants: true
      };

      const response = await fetch('/api/maintenance/enable-all', {
        method: 'POST',
        headers,
        body: JSON.stringify(requestBody)
      });

      if (response.ok) {
        toast.success('Maintenance mode enabled for all tenants');
        fetchMaintenanceStatus();
        setShowScheduleForm(false);
        setFormData({
          modeType: 'full',
          startTime: '',
          endTime: '',
          message: '',
          allowedIps: '',
          allowedUsers: ''
        });
      } else {
        const error = await response.json();
        toast.error(error.error || 'Failed to enable maintenance mode for all tenants');
      }
    } catch (error) {
      toast.error('Error enabling maintenance mode for all tenants');
      logger.error('Failed to enable maintenance mode for all tenants', error as Error);
    } finally {
      setIsLoading(false);
    }
  };

  const scheduleMaintenance = async () => {
    if (!canScheduleMaintenance) {
      toast.error('You do not have permission to schedule maintenance');
      return;
    }

    setIsLoading(true);
    try {
      const accessToken = localStorage.getItem('access_token');
      const headers: HeadersInit = {
        'Content-Type': 'application/json'
      };
      
      if (accessToken) {
        headers['Authorization'] = `Bearer ${accessToken}`;
      }

      const requestBody: any = {
        startTime: formData.startTime,
        endTime: formData.endTime,
        message: formData.message,
        modeType: formData.modeType,
        allowedIps: formData.allowedIps.split(',').map(ip => ip.trim()).filter(Boolean),
        allowedUsers: formData.allowedUsers.split(',').map(id => id.trim()).filter(Boolean)
      };

      // Add tenant ID for super admin
      if (selectedTenantId && isSuperAdmin) {
        requestBody.tenantId = selectedTenantId;
      }

      const response = await fetch('/api/maintenance/schedule', {
        method: 'POST',
        headers,
        body: JSON.stringify(requestBody)
      });

      if (response.ok) {
        toast.success('Maintenance scheduled successfully');
        fetchMaintenanceStatus();
        fetchMaintenanceHistory();
        setShowScheduleForm(false);
        setFormData({
          modeType: 'full',
          startTime: '',
          endTime: '',
          message: '',
          allowedIps: '',
          allowedUsers: ''
        });
      } else {
        const error = await response.json();
        toast.error(error.error || 'Failed to schedule maintenance');
      }
    } catch (error) {
      toast.error('Error scheduling maintenance');
      logger.error('Failed to schedule maintenance', error as Error);
    } finally {
      setIsLoading(false);
    }
  };

  const getModeTypeBadge = (modeType: string) => {
    switch (modeType) {
      case 'full':
        return <Badge variant="destructive">Full Maintenance</Badge>;
      case 'partial':
        return <Badge variant="secondary">Partial Maintenance</Badge>;
      case 'scheduled':
        return <Badge variant="default">Scheduled Maintenance</Badge>;
      default:
        return <Badge variant="outline">Maintenance</Badge>;
    }
  };

  if (!canViewMaintenance) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <AlertTriangle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <H2>Access Denied</H2>
          <P className="text-muted-foreground">
            You do not have permission to view maintenance controls.
          </P>
        </div>
      </div>
    );
  }

  // Calculate maintenance statistics
  const getMaintenanceStats = () => {
    const activeMaintenances = history.filter(h => h.isActive).length;
    const totalMaintenances = history.length;
    const avgDuration = history.length > 0 ? 
      history.reduce((acc, h) => {
        if (h.endTime && h.startTime) {
          const duration = new Date(h.endTime).getTime() - new Date(h.startTime).getTime();
          return acc + duration;
        }
        return acc;
      }, 0) / history.length : 0;
    
    return {
      activeMaintenances,
      totalMaintenances,
      avgDurationMinutes: Math.round(avgDuration / (1000 * 60))
    };
  };

  const stats = getMaintenanceStats();

  return (
    <div className="space-y-6">
      <div>
        <H1 className="flex items-center gap-2">
          <Wrench className="w-6 h-6" />
          Maintenance Mode Controls
        </H1>
        <P className="text-muted-foreground">
          Manage system maintenance and scheduled downtime
        </P>
      </div>

      {/* Quick Stats Dashboard */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-red-100 dark:bg-red-900/20 rounded-lg flex items-center justify-center">
                <AlertTriangle className="w-5 h-5 text-red-600 dark:text-red-400" />
              </div>
              <div>
                <div className="text-2xl font-bold">{stats.activeMaintenances}</div>
                <div className="text-sm text-muted-foreground">Active Maintenance</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/20 rounded-lg flex items-center justify-center">
                <History className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <div className="text-2xl font-bold">{stats.totalMaintenances}</div>
                <div className="text-sm text-muted-foreground">Total Maintenance</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-green-100 dark:bg-green-900/20 rounded-lg flex items-center justify-center">
                <Clock className="w-5 h-5 text-green-600 dark:text-green-400" />
              </div>
              <div>
                <div className="text-2xl font-bold">{stats.avgDurationMinutes}m</div>
                <div className="text-sm text-muted-foreground">Avg Duration</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions Panel */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="w-5 h-5" />
            Quick Actions
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Button
              variant="outline"
              className="h-auto p-4 flex flex-col items-center gap-2"
              onClick={() => {
                setFormData({
                  modeType: 'full',
                  startTime: '',
                  endTime: '',
                  message: 'Emergency maintenance in progress. We apologize for any inconvenience.',
                  allowedIps: '',
                  allowedUsers: ''
                });
                setShowScheduleForm(true);
              }}
              disabled={!canManageMaintenance}
            >
              <AlertTriangle className="w-6 h-6 text-red-500" />
              <div className="text-center">
                <div className="font-medium">Emergency</div>
                <div className="text-xs text-muted-foreground">Full system down</div>
              </div>
            </Button>

            <Button
              variant="outline"
              className="h-auto p-4 flex flex-col items-center gap-2"
              onClick={() => {
                setFormData({
                  modeType: 'partial',
                  startTime: '',
                  endTime: '',
                  message: 'We are applying critical security updates. Some features may be temporarily unavailable.',
                  allowedIps: '127.0.0.1, ::1',
                  allowedUsers: ''
                });
                setShowScheduleForm(true);
              }}
              disabled={!canManageMaintenance}
            >
              <Shield className="w-6 h-6 text-blue-500" />
              <div className="text-center">
                <div className="font-medium">Security Update</div>
                <div className="text-xs text-muted-foreground">Partial access</div>
              </div>
            </Button>

            <Button
              variant="outline"
              className="h-auto p-4 flex flex-col items-center gap-2"
              onClick={() => {
                const now = new Date();
                const endTime = new Date(now.getTime() + 2 * 60 * 60 * 1000); // 2 hours from now
                setFormData({
                  modeType: 'scheduled',
                  startTime: now.toISOString().slice(0, 16),
                  endTime: endTime.toISOString().slice(0, 16),
                  message: 'We are performing scheduled database maintenance to improve performance. The system will be temporarily unavailable.',
                  allowedIps: '',
                  allowedUsers: ''
                });
                setShowScheduleForm(true);
              }}
              disabled={!canScheduleMaintenance}
            >
              <Calendar className="w-6 h-6 text-green-500" />
              <div className="text-center">
                <div className="font-medium">Scheduled</div>
                <div className="text-xs text-muted-foreground">2-hour window</div>
              </div>
            </Button>

            <Button
              variant="outline"
              className="h-auto p-4 flex flex-col items-center gap-2"
              onClick={previewMaintenance}
            >
              <Settings className="w-6 h-6 text-purple-500" />
              <div className="text-center">
                <div className="font-medium">Preview</div>
                <div className="text-xs text-muted-foreground">See user view</div>
              </div>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Current Status */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5" />
            Current Status
          </CardTitle>
        </CardHeader>
        <CardContent>
          {maintenanceMode?.isActive ? (
            <div className="space-y-4">
              {/* Status Header */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
                  <Badge variant="destructive" className="animate-pulse">ACTIVE</Badge>
                  {getModeTypeBadge(maintenanceMode.modeType)}
                </div>
                <div className="text-sm text-muted-foreground">
                  {maintenanceMode.endTime ? 
                    `Ends in ${Math.ceil((new Date(maintenanceMode.endTime).getTime() - Date.now()) / (1000 * 60))} minutes` :
                    'No end time set'
                  }
                </div>
              </div>
              
              {/* Status Details */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-3">
                  <div className="p-3 bg-muted/50 rounded-lg">
                    <div className="text-sm font-medium text-muted-foreground mb-1">Message</div>
                    <div className="text-sm">{maintenanceMode.message}</div>
                  </div>
                  
                  <div className="p-3 bg-muted/50 rounded-lg">
                    <div className="text-sm font-medium text-muted-foreground mb-1">Started</div>
                    <div className="text-sm">{new Date(maintenanceMode.startTime || maintenanceMode.createdAt).toLocaleString()}</div>
                  </div>
                  
                  {maintenanceMode.endTime && (
                    <div className="p-3 bg-muted/50 rounded-lg">
                      <div className="text-sm font-medium text-muted-foreground mb-1">Expected End</div>
                      <div className="text-sm">{new Date(maintenanceMode.endTime).toLocaleString()}</div>
                    </div>
                  )}
                </div>
                
                <div className="space-y-3">
                  {maintenanceMode.allowedIps.length > 0 && (
                    <div className="p-3 bg-green-50 dark:bg-green-950/20 rounded-lg">
                      <div className="text-sm font-medium text-green-700 dark:text-green-400 mb-1">Allowed IPs</div>
                      <div className="text-sm text-green-600 dark:text-green-300">{maintenanceMode.allowedIps.join(', ')}</div>
                    </div>
                  )}
                  
                  {maintenanceMode.allowedUsers.length > 0 && (
                    <div className="p-3 bg-blue-50 dark:bg-blue-950/20 rounded-lg">
                      <div className="text-sm font-medium text-blue-700 dark:text-blue-400 mb-1">Allowed Users</div>
                      <div className="text-sm text-blue-600 dark:text-blue-300">{maintenanceMode.allowedUsers.length} users can bypass</div>
                    </div>
                  )}
                  
                  <div className="p-3 bg-orange-50 dark:bg-orange-950/20 rounded-lg">
                    <div className="text-sm font-medium text-orange-700 dark:text-orange-400 mb-1">Impact</div>
                    <div className="text-sm text-orange-600 dark:text-orange-300">
                      {maintenanceMode.modeType === 'full' ? 'Complete system unavailability' : 
                       maintenanceMode.modeType === 'partial' ? 'Limited functionality' : 
                       'Scheduled maintenance'}
                    </div>
                  </div>
                </div>
              </div>

              {canManageMaintenance && (
                <div className="space-y-2">
                  <Button 
                    onClick={startEditMode}
                    disabled={isLoading}
                    variant="outline"
                    className="w-full"
                  >
                    <Edit className="w-4 h-4 mr-2" />
                    Edit Maintenance Mode
                  </Button>
                  <Button 
                    onClick={disableMaintenanceMode}
                    disabled={isLoading}
                    variant="destructive"
                    className="w-full"
                  >
                    <Pause className="w-4 h-4 mr-2" />
                    Disable Maintenance Mode
                  </Button>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center space-y-4">
              <CheckCircle className="w-12 h-12 text-green-500 mx-auto" />
              <P className="text-green-600 font-medium">System is running normally</P>
              {canScheduleMaintenance && (
                <Button 
                  onClick={() => setShowScheduleForm(true)}
                  variant="outline"
                >
                  <Calendar className="w-4 h-4 mr-2" />
                  Schedule Maintenance
                </Button>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Quick Actions */}
      {!maintenanceMode?.isActive && canManageMaintenance && (
        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {canScheduleMaintenance && (
              <Button 
                onClick={() => setShowScheduleForm(true)}
                className="w-full"
                variant="outline"
              >
                <Calendar className="w-4 h-4 mr-2" />
                Schedule Maintenance
              </Button>
            )}
            
            <Button 
              onClick={() => setShowScheduleForm(true)}
              className="w-full"
              variant="destructive"
            >
              <Play className="w-4 h-4 mr-2" />
              Enable Now (Emergency)
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Schedule Form */}
      {showScheduleForm && (
        <Card>
          <CardHeader>
            <CardTitle>Schedule Maintenance</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Tenant Selector for Super Admin in Schedule Form */}
            {isSuperAdmin && tenants.length > 0 && (
              <div>
                <label className="block text-sm font-medium mb-2">Target Tenant</label>
                <div className="relative">
                  <Button
                    variant="outline"
                    onClick={() => setShowTenantSelector(!showTenantSelector)}
                    className="w-full justify-between"
                  >
                    <span className="flex items-center gap-2">
                      <Building2 className="w-4 h-4" />
                      {selectedTenantId 
                        ? tenants.find(t => t.id === selectedTenantId)?.name || 'Select Tenant'
                        : 'Select Tenant'
                      }
                    </span>
                    <ChevronDown className="w-4 h-4" />
                  </Button>
                  
                  {showTenantSelector && (
                    <div className="absolute top-full left-0 right-0 mt-1 bg-background border rounded-md shadow-xl z-[9999] max-h-60 overflow-y-auto" style={{ zIndex: 9999 }}>
                      {tenants.map((tenant) => (
                        <button
                          key={tenant.id}
                          onClick={() => {
                            setSelectedTenantId(tenant.id);
                            setShowTenantSelector(false);
                          }}
                          className={`w-full text-left px-4 py-2 hover:bg-muted transition-colors ${
                            selectedTenantId === tenant.id ? 'bg-muted' : ''
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <Building2 className="w-4 h-4" />
                            <div>
                              <div className="font-medium">{tenant.name}</div>
                              <div className="text-sm text-muted-foreground">
                                {tenant.subdomain}.localhost:3000
                              </div>
                            </div>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Block All Tenants Option for Super Admin */}
            {isSuperAdmin && (
              <div className="flex items-center space-x-2 p-4 border rounded-lg bg-muted/50">
                <input
                  type="checkbox"
                  id="blockAllTenants"
                  checked={blockAllTenants}
                  onChange={(e) => {
                    setBlockAllTenants(e.target.checked);
                    if (e.target.checked) {
                      setSelectedTenantId('');
                    }
                  }}
                  className="w-4 h-4"
                />
                <label htmlFor="blockAllTenants" className="text-sm font-medium">
                  Block All Tenants (Enable maintenance mode for all tenants at once)
                </label>
              </div>
            )}

            {/* Quick Templates */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-sm font-medium">Quick Templates</label>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setShowTemplates(!showTemplates)}
                >
                  {showTemplates ? 'Hide' : 'Show'} Templates
                </Button>
              </div>
              
              {showTemplates && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mb-4">
                  {maintenanceTemplates.map((template, index) => (
                    <button
                      key={index}
                      onClick={() => applyTemplate(template)}
                      className="p-3 text-left border rounded-lg hover:bg-muted transition-colors"
                    >
                      <div className="font-medium text-sm">{template.name}</div>
                      <div className="text-xs text-muted-foreground mt-1">
                        {template.modeType === 'full' ? 'Full Block' : 'Partial Access'}
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Impact Assessment */}
            <div className="p-4 border rounded-lg bg-blue-50 dark:bg-blue-950/20">
              <h4 className="font-medium text-sm mb-2 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4" />
                Maintenance Impact Assessment
              </h4>
              <div className="space-y-1 text-sm">
                <div><strong>Affected Tenants:</strong> {getMaintenanceImpact().affectedTenants}</div>
                <div><strong>Affected Users:</strong> {getMaintenanceImpact().affectedUsers}</div>
                <div><strong>Impact:</strong> {getMaintenanceImpact().estimatedDowntime}</div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Mode Type</label>
              <select 
                value={formData.modeType}
                onChange={(e) => setFormData({...formData, modeType: e.target.value})}
                className="w-full p-2 border rounded-md"
              >
                <option value="full">Full Maintenance (All users blocked)</option>
                <option value="partial">Partial Maintenance (Some features disabled)</option>
                <option value="scheduled">Scheduled Maintenance (With advance notice)</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Start Time</label>
              <Input
                type="datetime-local"
                value={formData.startTime}
                onChange={(e) => setFormData({...formData, startTime: e.target.value})}
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">End Time</label>
              <Input
                type="datetime-local"
                value={formData.endTime}
                onChange={(e) => setFormData({...formData, endTime: e.target.value})}
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Message to Users</label>
              <Textarea
                value={formData.message}
                onChange={(e) => setFormData({...formData, message: e.target.value})}
                placeholder="Explain what maintenance is being performed..."
                rows={3}
              />
            </div>

            {canConfigureBypass && (
              <>
                <div>
                  <label className="block text-sm font-medium mb-2">Allowed IPs (comma-separated)</label>
                  <Input
                    value={formData.allowedIps}
                    onChange={(e) => setFormData({...formData, allowedIps: e.target.value})}
                    placeholder="192.168.1.1, 10.0.0.1"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Allowed User IDs (comma-separated)</label>
                  <Input
                    value={formData.allowedUsers}
                    onChange={(e) => setFormData({...formData, allowedUsers: e.target.value})}
                    placeholder="user1, user2, user3"
                  />
                </div>
              </>
            )}

            <div className="space-y-3">
              {/* Preview Button */}
              <Button 
                onClick={previewMaintenance}
                variant="outline"
                className="w-full"
              >
                <Settings className="w-4 h-4 mr-2" />
                Preview Maintenance Page
              </Button>
              
              {/* Action Buttons */}
              <div className="flex gap-3">
                {canManageMaintenance && !blockAllTenants && (
                  <Button 
                    onClick={enableMaintenanceMode}
                    disabled={isLoading}
                    className="flex-1"
                  >
                    <Play className="w-4 h-4 mr-2" />
                    Enable Now
                  </Button>
                )}
                
                {canManageMaintenance && blockAllTenants && isSuperAdmin && (
                  <Button 
                    onClick={enableMaintenanceForAllTenants}
                    disabled={isLoading}
                    className="flex-1"
                    variant="destructive"
                  >
                    <Play className="w-4 h-4 mr-2" />
                    Block All Tenants
                  </Button>
                )}
                
                {canScheduleMaintenance && (
                  <Button 
                    onClick={scheduleMaintenance}
                    disabled={isLoading}
                    variant="outline"
                    className="flex-1"
                  >
                    <Calendar className="w-4 h-4 mr-2" />
                    Schedule
                  </Button>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Edit Maintenance Form */}
      {showEditForm && (
        <Card>
          <CardHeader>
            <CardTitle>Edit Maintenance Mode</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Maintenance Type</label>
              <select
                value={formData.modeType}
                onChange={(e) => setFormData({...formData, modeType: e.target.value})}
                className="w-full p-2 border rounded-md"
              >
                <option value="full">Full Maintenance (Complete Block)</option>
                <option value="partial">Partial Maintenance (Limited Access)</option>
                <option value="scheduled">Scheduled Maintenance</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Message to Users</label>
              <Textarea
                value={formData.message}
                onChange={(e) => setFormData({...formData, message: e.target.value})}
                placeholder="Explain what maintenance is being performed..."
                rows={3}
              />
            </div>

            {canConfigureBypass && (
              <>
                <div>
                  <label className="block text-sm font-medium mb-2">Allowed IPs (comma-separated)</label>
                  <Input
                    value={formData.allowedIps}
                    onChange={(e) => setFormData({...formData, allowedIps: e.target.value})}
                    placeholder="192.168.1.1, 10.0.0.1"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Allowed User Emails (comma-separated)</label>
                  <Input
                    value={formData.allowedUsers}
                    onChange={(e) => setFormData({...formData, allowedUsers: e.target.value})}
                    placeholder="user1@example.com, user2@example.com"
                  />
                </div>
              </>
            )}

            <div className="flex gap-3">
              <Button 
                onClick={editMaintenanceMode}
                disabled={isLoading}
                className="flex-1"
              >
                <Edit className="w-4 h-4 mr-2" />
                Update Maintenance
              </Button>
              
              <Button 
                onClick={() => setShowEditForm(false)}
                disabled={isLoading}
                variant="outline"
                className="flex-1"
              >
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Maintenance Preview Modal */}
      {showPreview && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-background rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold">Maintenance Page Preview</h3>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowPreview(false)}
                >
                  Close
                </Button>
              </div>
              
              {/* Preview Content */}
              <div className="border rounded-lg p-6 bg-muted/20">
                <div className="text-center space-y-4">
                  <div className="w-16 h-16 mx-auto bg-orange-100 dark:bg-orange-900/20 rounded-full flex items-center justify-center">
                    <Wrench className="w-8 h-8 text-orange-600 dark:text-orange-400" />
                  </div>
                  
                  <div>
                    <h1 className="text-2xl font-bold text-foreground mb-2">
                      System Under Maintenance
                    </h1>
                    <div className="flex items-center justify-center gap-2 mb-4">
                      <Badge variant="destructive">
                        {formData.modeType === 'full' ? 'Full Maintenance' : 
                         formData.modeType === 'partial' ? 'Partial Maintenance' : 
                         'Scheduled Maintenance'}
                      </Badge>
                    </div>
                  </div>
                  
                  <div className="text-muted-foreground max-w-md mx-auto">
                    {formData.message || 'We are currently performing maintenance on our systems. Please check back later.'}
                  </div>
                  
                  {formData.startTime && (
                    <div className="bg-blue-50 dark:bg-blue-950/20 rounded-lg p-4">
                      <div className="flex items-center justify-center gap-2 text-sm">
                        <Clock className="w-4 h-4" />
                        <span>Maintenance started: {new Date(formData.startTime).toLocaleString()}</span>
                      </div>
                    </div>
                  )}
                  
                  {formData.endTime && (
                    <div className="bg-green-50 dark:bg-green-950/20 rounded-lg p-4">
                      <div className="flex items-center justify-center gap-2 text-sm">
                        <Calendar className="w-4 h-4" />
                        <span>Expected completion: {new Date(formData.endTime).toLocaleString()}</span>
                      </div>
                    </div>
                  )}
                  
                  <div className="pt-4">
                    <Button variant="outline" size="sm">
                      <RefreshCw className="w-4 h-4 mr-2" />
                      Refresh Page
                    </Button>
                  </div>
                </div>
              </div>
              
              <div className="mt-4 text-sm text-muted-foreground">
                This is how the maintenance page will appear to users when maintenance mode is active.
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Maintenance History */}
      {history.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <History className="w-5 h-5" />
                Maintenance History
              </div>
              <div className="text-sm text-muted-foreground">
                Page {historyPage} of {historyTotalPages}
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {historyLoading ? (
              <div className="flex items-center justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                <span className="ml-2">Loading history...</span>
              </div>
            ) : (
              <>
                <div className="space-y-4">
                  {history.map((item) => (
                    <div key={item.id} className="border rounded-lg p-4 hover:bg-muted/50 transition-colors">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                          {getModeTypeBadge(item.modeType)}
                          <Badge variant={item.isActive ? "destructive" : "secondary"}>
                            {item.isActive ? "Active" : "Completed"}
                          </Badge>
                          {item.tenant && (
                            <Badge variant="outline" className="text-xs">
                              <Building2 className="w-3 h-3 mr-1" />
                              {item.tenant.name}
                            </Badge>
                          )}
                        </div>
                        <span className="text-sm text-muted-foreground">
                          {new Date(item.createdAt).toLocaleString()}
                        </span>
                      </div>
                      
                      <div className="space-y-2">
                        <P className="text-sm font-medium">{item.message}</P>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs text-muted-foreground">
                          {item.startTime && (
                            <div className="flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              Started: {new Date(item.startTime).toLocaleString()}
                            </div>
                          )}
                          {item.endTime && (
                            <div className="flex items-center gap-1">
                              <CheckCircle className="w-3 h-3" />
                              Ended: {new Date(item.endTime).toLocaleString()}
                            </div>
                          )}
                          {item.allowedIps.length > 0 && (
                            <div className="flex items-center gap-1">
                              <Shield className="w-3 h-3" />
                              {item.allowedIps.length} IPs allowed
                            </div>
                          )}
                          {item.allowedUsers.length > 0 && (
                            <div className="flex items-center gap-1">
                              <Users className="w-3 h-3" />
                              {item.allowedUsers.length} users allowed
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                
                {/* Pagination Controls */}
                {historyTotalPages > 1 && (
                  <div className="flex items-center justify-between mt-6 pt-4 border-t">
                    <div className="text-sm text-muted-foreground">
                      Page {historyPage} of {historyTotalPages}
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => fetchMaintenanceHistory(historyPage - 1)}
                        disabled={historyPage <= 1 || historyLoading}
                      >
                        Previous
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => fetchMaintenanceHistory(historyPage + 1)}
                        disabled={historyPage >= historyTotalPages || historyLoading}
                      >
                        Next
                      </Button>
                    </div>
                  </div>
                )}
              </>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
