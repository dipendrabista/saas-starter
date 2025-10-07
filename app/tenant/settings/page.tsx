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
import { H1, H2, P, Lead } from '@/components/common/Typography';
import { Input } from '@/components/common/Input';
import { Label } from '@/components/common/Label';
import { Badge } from '@/components/common/Badge';
import {
  Building2,
  Save,
  Loader2,
  AlertCircle,
  CheckCircle,
  Settings,
  Globe,
  Calendar,
  Crown,
  Palette,
  Upload,
  Image,
  Eye,
  Copy,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth, makeAuthenticatedRequest } from '@/hooks/useAuth';
import { FileUpload } from '@/components/common/FileUpload';
import { ColorPicker } from '@/components/common/ColorPicker';
import { useTheme } from '@/hooks/useTheme';
import { AdminOnly } from '@/lib/auth/role-guard';

interface TenantData {
  id: string;
  name: string;
  slug: string;
  domain: string | null;
  subdomain: string | null;
  logo: string | null;
  subscription: string;
  isActive: boolean;
  trialEndsAt: string | null;
  createdAt: string;
  updatedAt: string;
  settings: { [key: string]: any };
}

export default function TenantSettingsPage() {
  const router = useRouter();
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const { colorScheme, setColorScheme } = useTheme();
  const [tenantData, setTenantData] = useState<TenantData | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState('basic');

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    domain: '',
    subdomain: '',
    logo: '',
    primaryColor: '#0066CC',
    secondaryColor: '#FF6B35',
    accentColor: '#00C896',
    fontFamily: 'Inter',
  });

  useEffect(() => {
    if (isAuthenticated && user) {
      fetchTenantData();
    } else if (!authLoading) {
      setLoading(false);
      setError('Please log in to view tenant settings.');
    }
  }, [isAuthenticated, user, authLoading]);

  const fetchTenantData = async () => {
    try {
      setLoading(true);
      const response = await makeAuthenticatedRequest('/api/tenant');

      if (!response.ok) {
        if (response.status === 401) {
          throw new Error('Authentication required. Please log in.');
        }
        if (response.status === 403) {
          const errorData = await response.json();
          throw new Error(
            errorData.error ||
              'Insufficient permissions to access tenant information'
          );
        }
        throw new Error('Failed to fetch tenant information');
      }

      const result = await response.json();
      setTenantData(result.data);
      setFormData({
        name: result.data.name || '',
        domain: result.data.domain || '',
        subdomain: result.data.subdomain || '',
        logo: result.data.logo || '',
        primaryColor: result.data.settings?.primaryColor || '#0066CC',
        secondaryColor: result.data.settings?.secondaryColor || '#FF6B35',
        accentColor: result.data.settings?.accentColor || '#00C896',
        fontFamily: result.data.settings?.fontFamily || 'Inter',
      });
    } catch (error: any) {
      console.error('Error fetching tenant data:', error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      setError(null);
      setSuccess(null);

      // Structure data for backend API
      const {
        primaryColor,
        secondaryColor,
        accentColor,
        fontFamily,
        ...basicData
      } = formData;

      const requestData = {
        ...basicData,
        settings: {
          primaryColor,
          secondaryColor,
          accentColor,
          fontFamily,
        },
      };

      const response = await makeAuthenticatedRequest('/api/tenant', {
        method: 'PUT',
        body: JSON.stringify(requestData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.error('Tenant update error:', errorData);
        throw new Error(
          errorData.error || 'Failed to update tenant information'
        );
      }

      const result = await response.json();
      setTenantData(result.data);
      setSuccess('Tenant information updated successfully!');

      // Clear success message after 3 seconds
      setTimeout(() => setSuccess(null), 3000);
    } catch (error: any) {
      console.error('Error updating tenant:', error);
      setError(error.message);
    } finally {
      setSaving(false);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleFileUpload = (files: File[]) => {
    if (files.length > 0) {
      const file = files[0];
      if (file) {
        // In a real app, you would upload the file to a storage service
        // For now, we'll create a local URL
        const logoUrl = URL.createObjectURL(file);
        handleInputChange('logo', logoUrl);
      }
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setSuccess('Copied to clipboard!');
    setTimeout(() => setSuccess(null), 2000);
  };

  const generateSubdomainUrl = () => {
    if (formData.subdomain) {
      return `http://${formData.subdomain}.localhost:3000`;
    }
    return '';
  };

  const getSubscriptionBadgeVariant = (subscription: string) => {
    switch (subscription) {
      case 'FREE':
        return 'secondary';
      case 'PRO':
        return 'default';
      case 'ENTERPRISE':
        return 'destructive';
      default:
        return 'secondary';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  if (authLoading || loading) {
    return (
      <div className="animate-pulse space-y-6">
        <div className="h-8 bg-muted rounded w-1/3" />
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <div className="h-96 bg-muted rounded" />
          <div className="lg:col-span-3 h-96 bg-muted rounded" />
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="text-center">
        <H1 className="text-2xl font-bold text-destructive mb-4">
          Authentication Required
        </H1>
        <P className="text-muted-foreground mb-4">
          Please log in to view tenant settings.
        </P>
        <Button onClick={() => router.push('/auth/login')}>Go to Login</Button>
      </div>
    );
  }

  if (error && !tenantData) {
    return (
      <div className="text-center">
        <H1 className="text-2xl font-bold text-destructive mb-4">
          Error Loading Tenant
        </H1>
        <P className="text-muted-foreground mb-4">{error}</P>
        <Button onClick={fetchTenantData}>Try Again</Button>
      </div>
    );
  }

  return (
    <AdminOnly>
      <div>
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-primary/10 rounded-lg">
              <Settings className="h-6 w-6 text-primary" />
            </div>
            <div>
              <H1 className="text-3xl font-bold">Tenant Settings</H1>
              <Lead className="text-muted-foreground">
                Manage your tenant's branding and configuration
              </Lead>
            </div>
          </div>
        </div>

        {/* Success/Error Messages */}
        {success && (
          <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg flex items-center gap-3">
            <CheckCircle className="h-5 w-5 text-green-600" />
            <P className="text-green-800">{success}</P>
          </div>
        )}

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center gap-3">
            <AlertCircle className="h-5 w-5 text-red-600" />
            <P className="text-red-800">{error}</P>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Settings Navigation */}
          <div className="lg:col-span-1">
            <Card>
              <CardContent className="p-0">
                <nav className="space-y-1">
                  <button
                    onClick={() => setActiveTab('basic')}
                    className={`w-full flex items-center space-x-3 px-4 py-3 text-left transition-colors ${
                      activeTab === 'basic'
                        ? 'bg-primary text-primary-foreground'
                        : 'hover:bg-muted'
                    }`}
                  >
                    <Building2 className="h-4 w-4" />
                    <span>Basic Info</span>
                  </button>
                  <button
                    onClick={() => setActiveTab('branding')}
                    className={`w-full flex items-center space-x-3 px-4 py-3 text-left transition-colors ${
                      activeTab === 'branding'
                        ? 'bg-primary text-primary-foreground'
                        : 'hover:bg-muted'
                    }`}
                  >
                    <Palette className="h-4 w-4" />
                    <span>Branding</span>
                  </button>
                  <button
                    onClick={() => setActiveTab('domains')}
                    className={`w-full flex items-center space-x-3 px-4 py-3 text-left transition-colors ${
                      activeTab === 'domains'
                        ? 'bg-primary text-primary-foreground'
                        : 'hover:bg-muted'
                    }`}
                  >
                    <Globe className="h-4 w-4" />
                    <span>Domains</span>
                  </button>
                </nav>
              </CardContent>
            </Card>
          </div>

          {/* Settings Content */}
          <div className="lg:col-span-3">
            {/* Basic Information Tab */}
            {activeTab === 'basic' && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Building2 className="h-5 w-5" />
                    Basic Information
                  </CardTitle>
                  <CardDescription>
                    Update your tenant's basic information
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="name">Tenant Name</Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) =>
                        handleInputChange('name', e.target.value)
                      }
                      placeholder="Enter tenant name"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Application Logo</Label>
                    <div className="flex items-center space-x-4">
                      {formData.logo && (
                        <div className="h-16 w-16 rounded-lg border-2 border-dashed border-muted-foreground/25 flex items-center justify-center overflow-hidden">
                          <img
                            src={formData.logo}
                            alt="Application logo"
                            className="h-full w-full object-cover"
                          />
                        </div>
                      )}
                      <div className="flex-1">
                        <FileUpload
                          onFileSelect={handleFileUpload}
                          maxFiles={1}
                          maxSize={5}
                          acceptedTypes={['image/*']}
                          className="w-full"
                        />
                        <P className="text-sm text-muted-foreground mt-2">
                          Upload a logo or enter a URL below
                        </P>
                      </div>
                    </div>
                    <Input
                      value={formData.logo}
                      onChange={(e) =>
                        handleInputChange('logo', e.target.value)
                      }
                      placeholder="https://example.com/logo.png"
                    />
                  </div>

                  <Button
                    onClick={handleSave}
                    disabled={saving}
                    className="w-full"
                  >
                    {saving ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Saving...
                      </>
                    ) : (
                      <>
                        <Save className="mr-2 h-4 w-4" />
                        Save Changes
                      </>
                    )}
                  </Button>
                </CardContent>
              </Card>
            )}

            {/* Branding Tab */}
            {activeTab === 'branding' && (
              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Palette className="h-5 w-5" />
                      Brand Colors
                    </CardTitle>
                    <CardDescription>
                      Customize your organization's brand colors
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <div className="space-y-2">
                        <Label>Primary Color</Label>
                        <div className="flex items-center space-x-2">
                          <div
                            className="h-10 w-10 rounded border"
                            style={{ backgroundColor: formData.primaryColor }}
                          />
                          <Input
                            value={formData.primaryColor}
                            onChange={(e) =>
                              handleInputChange('primaryColor', e.target.value)
                            }
                            placeholder="#0066CC"
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label>Secondary Color</Label>
                        <div className="flex items-center space-x-2">
                          <div
                            className="h-10 w-10 rounded border"
                            style={{ backgroundColor: formData.secondaryColor }}
                          />
                          <Input
                            value={formData.secondaryColor}
                            onChange={(e) =>
                              handleInputChange(
                                'secondaryColor',
                                e.target.value
                              )
                            }
                            placeholder="#FF6B35"
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label>Accent Color</Label>
                        <div className="flex items-center space-x-2">
                          <div
                            className="h-10 w-10 rounded border"
                            style={{ backgroundColor: formData.accentColor }}
                          />
                          <Input
                            value={formData.accentColor}
                            onChange={(e) =>
                              handleInputChange('accentColor', e.target.value)
                            }
                            placeholder="#00C896"
                          />
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Typography</CardTitle>
                    <CardDescription>
                      Customize fonts and typography
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="fontFamily">Font Family</Label>
                      <Input
                        id="fontFamily"
                        value={formData.fontFamily}
                        onChange={(e) =>
                          handleInputChange('fontFamily', e.target.value)
                        }
                        placeholder="Inter, sans-serif"
                      />
                    </div>
                  </CardContent>
                </Card>

                <Button
                  onClick={handleSave}
                  disabled={saving}
                  className="w-full"
                >
                  {saving ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save className="mr-2 h-4 w-4" />
                      Save Branding
                    </>
                  )}
                </Button>
              </div>
            )}

            {/* Domains Tab */}
            {activeTab === 'domains' && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Globe className="h-5 w-5" />
                    Domain Settings
                  </CardTitle>
                  <CardDescription>
                    Configure your organization's domain and subdomain
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="subdomain">Subdomain</Label>
                    <div className="flex items-center space-x-2">
                      <Input
                        id="subdomain"
                        value={formData.subdomain}
                        onChange={(e) =>
                          handleInputChange('subdomain', e.target.value)
                        }
                        placeholder="your-org"
                        className="flex-1"
                      />
                      <span className="text-muted-foreground">
                        .localhost:3000
                      </span>
                    </div>
                    {formData.subdomain && (
                      <div className="flex items-center space-x-2 p-3 bg-muted rounded-lg">
                        <span className="text-sm font-medium">Your URL:</span>
                        <code className="text-sm bg-background px-2 py-1 rounded">
                          {generateSubdomainUrl()}
                        </code>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() =>
                            copyToClipboard(generateSubdomainUrl())
                          }
                        >
                          <Copy className="h-3 w-3" />
                        </Button>
                      </div>
                    )}
                    <P className="text-sm text-muted-foreground">
                      This will be your organization's unique subdomain
                    </P>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="domain">Custom Domain</Label>
                    <Input
                      id="domain"
                      value={formData.domain}
                      onChange={(e) =>
                        handleInputChange('domain', e.target.value)
                      }
                      placeholder="example.com"
                    />
                    <P className="text-sm text-muted-foreground">
                      Optional custom domain for your organization
                    </P>
                  </div>

                  <Button
                    onClick={handleSave}
                    disabled={saving}
                    className="w-full"
                  >
                    {saving ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Saving...
                      </>
                    ) : (
                      <>
                        <Save className="mr-2 h-4 w-4" />
                        Save Domain Settings
                      </>
                    )}
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>
        </div>

        <div className="mt-8">
          {/* Tenant Status */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Crown className="h-5 w-5" />
                Organization Status
              </CardTitle>
              <CardDescription>
                Current status and subscription information
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {tenantData && (
                <>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <P className="font-medium">Status</P>
                      <Badge
                        variant={tenantData.isActive ? 'default' : 'secondary'}
                      >
                        {tenantData.isActive ? 'Active' : 'Inactive'}
                      </Badge>
                    </div>

                    <div className="flex items-center justify-between">
                      <P className="font-medium">Subscription</P>
                      <Badge
                        variant={getSubscriptionBadgeVariant(
                          tenantData.subscription
                        )}
                      >
                        {tenantData.subscription}
                      </Badge>
                    </div>

                    {tenantData.trialEndsAt && (
                      <div className="flex items-center justify-between">
                        <P className="font-medium">Trial Ends</P>
                        <P className="text-sm text-muted-foreground">
                          {formatDate(tenantData.trialEndsAt)}
                        </P>
                      </div>
                    )}

                    <div className="flex items-center justify-between">
                      <P className="font-medium">Created</P>
                      <P className="text-sm text-muted-foreground">
                        {formatDate(tenantData.createdAt)}
                      </P>
                    </div>

                    <div className="flex items-center justify-between">
                      <P className="font-medium">Last Updated</P>
                      <P className="text-sm text-muted-foreground">
                        {formatDate(tenantData.updatedAt)}
                      </P>
                    </div>
                  </div>

                  <div className="pt-4 border-t">
                    <H2 className="text-lg font-semibold mb-3">
                      Organization ID
                    </H2>
                    <P className="text-sm text-muted-foreground font-mono bg-muted p-2 rounded">
                      {tenantData.id}
                    </P>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </AdminOnly>
  );
}
