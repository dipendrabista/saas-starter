/**
 * Project Configuration Component
 *
 * Project setup and configuration interface for new projects.
 * Copy this file to your new project for project configuration functionality.
 */

'use client';

import { useState, useEffect } from 'react';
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
import {
  Settings,
  Plus,
  Edit,
  Trash2,
  Shield,
  Database,
  Users,
  Key,
  Check,
  X,
  ArrowRight,
  Copy,
  Download,
  Upload,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/hooks/useAuth';
import { authorizationService } from '@/lib/auth/authorization';
import type { AuthUser } from '@/lib/auth/types';

interface ProjectTemplate {
  id: string;
  name: string;
  description: string;
  category: string;
  settings: Record<string, any>;
  roles: Record<string, any>;
  permissions: Record<string, any>;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

interface ProjectConfig {
  name: string;
  description: string;
  slug: string;
  settings: {
    theme: string;
    features: string[];
    integrations: string[];
    security: Record<string, any>;
  };
  roles: Array<{
    name: string;
    description: string;
    permissions: string[];
  }>;
  permissions: Array<{
    name: string;
    resource: string;
    action: string;
    description: string;
  }>;
}

interface ProjectConfigurationProps {
  onProjectCreated?: (projectId: string) => void;
  className?: string;
}

export function ProjectConfiguration({
  onProjectCreated,
  className,
}: ProjectConfigurationProps) {
  const { user: currentUser, isAdmin } = useAuth();
  const [templates, setTemplates] = useState<ProjectTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedTemplate, setSelectedTemplate] =
    useState<ProjectTemplate | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingTemplate, setEditingTemplate] =
    useState<ProjectTemplate | null>(null);
  const [currentStep, setCurrentStep] = useState(1);
  const [projectConfig, setProjectConfig] = useState<ProjectConfig>({
    name: '',
    description: '',
    slug: '',
    settings: {
      theme: 'default',
      features: [],
      integrations: [],
      security: {},
    },
    roles: [],
    permissions: [],
  });

  // Load templates
  const loadTemplates = async () => {
    try {
      setLoading(true);
      setError(null);

      // Implement load templates logic
      const templatesData: ProjectTemplate[] = [
        {
          id: '1',
          name: 'SaaS Starter',
          description:
            'Complete SaaS application with user management, subscriptions, and billing',
          category: 'SaaS',
          settings: {
            theme: 'default',
            features: ['auth', 'subscriptions', 'billing', 'analytics'],
            integrations: ['stripe', 'email'],
            security: { mfa: true, sso: false },
          },
          roles: {
            admin: { name: 'Administrator', permissions: ['*'] },
            user: { name: 'User', permissions: ['read:own'] },
          },
          permissions: {
            'user:read': { resource: 'user', action: 'read' },
            'user:write': { resource: 'user', action: 'write' },
          },
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          id: '2',
          name: 'Content Management',
          description:
            'Content management system with role-based access control',
          category: 'CMS',
          settings: {
            theme: 'default',
            features: ['auth', 'content', 'media', 'seo'],
            integrations: ['storage', 'cdn'],
            security: { mfa: false, sso: true },
          },
          roles: {
            editor: { name: 'Editor', permissions: ['content:write'] },
            viewer: { name: 'Viewer', permissions: ['content:read'] },
          },
          permissions: {
            'content:read': { resource: 'content', action: 'read' },
            'content:write': { resource: 'content', action: 'write' },
          },
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      setTemplates(templatesData);
    } catch (error) {
      console.error('Error loading templates:', error);
      setError('Failed to load project templates');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTemplates();
  }, []);

  // Handle template selection
  const handleTemplateSelect = (template: ProjectTemplate) => {
    setSelectedTemplate(template);
    setProjectConfig({
      name: '',
      description: '',
      slug: '',
      settings: template.settings,
      roles: Object.entries(template.roles).map(([key, role]) => ({
        name: role.name,
        description: `Role: ${role.name}`,
        permissions: role.permissions,
      })),
      permissions: Object.entries(template.permissions).map(([key, perm]) => ({
        name: key,
        resource: perm.resource,
        action: perm.action,
        description: `Permission: ${key}`,
      })),
    });
    setCurrentStep(2);
  };

  // Handle project creation
  const handleCreateProject = async () => {
    try {
      // Implement project creation logic
      const projectId = 'new-project-id';
      onProjectCreated?.(projectId);
    } catch (error) {
      console.error('Error creating project:', error);
      setError('Failed to create project');
    }
  };

  // Handle template creation
  const handleCreateTemplate = async () => {
    try {
      // Implement template creation logic
      await loadTemplates();
      setShowCreateModal(false);
    } catch (error) {
      console.error('Error creating template:', error);
      setError('Failed to create template');
    }
  };

  // Handle template edit
  const handleEditTemplate = (template: ProjectTemplate) => {
    setEditingTemplate(template);
    setShowEditModal(true);
  };

  // Handle template delete
  const handleDeleteTemplate = async (templateId: string) => {
    if (!confirm('Are you sure you want to delete this template?')) return;

    try {
      // Implement template deletion logic
      await loadTemplates();
    } catch (error) {
      console.error('Error deleting template:', error);
      setError('Failed to delete template');
    }
  };

  // Handle export template
  const handleExportTemplate = (template: ProjectTemplate) => {
    const dataStr = JSON.stringify(template, null, 2);
    const dataUri =
      'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr);

    const exportFileDefaultName = `${template.name.toLowerCase().replace(/\s+/g, '-')}-template.json`;

    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };

  // Handle import template
  const handleImportTemplate = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (e) => {
          try {
            const template = JSON.parse(e.target?.result as string);
            // Implement template import logic
            console.log('Imported template:', template);
          } catch (error) {
            console.error('Error parsing template file:', error);
            setError('Invalid template file format');
          }
        };
        reader.readAsText(file);
      }
    };
    input.click();
  };

  if (!isAdmin()) {
    return (
      <Card className={cn('border-destructive', className)}>
        <CardContent className="pt-6">
          <div className="text-center">
            <Shield className="h-12 w-12 text-destructive mx-auto mb-4" />
            <H3>Access Denied</H3>
            <P>You don't have permission to configure projects.</P>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className={cn('space-y-6', className)}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <H1>Project Configuration</H1>
          <P className="text-muted-foreground">
            Set up new projects with predefined templates
          </P>
        </div>
        <div className="flex items-center space-x-2">
          <Button variant="outline" onClick={handleImportTemplate}>
            <Upload className="h-4 w-4 mr-2" />
            Import Template
          </Button>
          <Button onClick={() => setShowCreateModal(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Create Template
          </Button>
        </div>
      </div>

      {/* Step Indicator */}
      {currentStep > 1 && (
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <div
                  className={cn(
                    'w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium',
                    currentStep >= 1
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-muted text-muted-foreground'
                  )}
                >
                  1
                </div>
                <P
                  className={cn(
                    'text-sm',
                    currentStep >= 1
                      ? 'text-primary font-medium'
                      : 'text-muted-foreground'
                  )}
                >
                  Choose Template
                </P>
              </div>
              <ArrowRight className="h-4 w-4 text-muted-foreground" />
              <div className="flex items-center space-x-2">
                <div
                  className={cn(
                    'w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium',
                    currentStep >= 2
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-muted text-muted-foreground'
                  )}
                >
                  2
                </div>
                <P
                  className={cn(
                    'text-sm',
                    currentStep >= 2
                      ? 'text-primary font-medium'
                      : 'text-muted-foreground'
                  )}
                >
                  Configure Project
                </P>
              </div>
              <ArrowRight className="h-4 w-4 text-muted-foreground" />
              <div className="flex items-center space-x-2">
                <div
                  className={cn(
                    'w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium',
                    currentStep >= 3
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-muted text-muted-foreground'
                  )}
                >
                  3
                </div>
                <P
                  className={cn(
                    'text-sm',
                    currentStep >= 3
                      ? 'text-primary font-medium'
                      : 'text-muted-foreground'
                  )}
                >
                  Create Project
                </P>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Step 1: Template Selection */}
      {currentStep === 1 && (
        <div className="space-y-6">
          {loading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
              <P>Loading templates...</P>
            </div>
          ) : error ? (
            <div className="text-center py-8">
              <div className="text-destructive mb-4">{error}</div>
              <Button onClick={loadTemplates} variant="outline">
                Try Again
              </Button>
            </div>
          ) : templates.length === 0 ? (
            <div className="text-center py-8">
              <Settings className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <H3>No templates available</H3>
              <P className="text-muted-foreground mb-4">
                Get started by creating your first project template.
              </P>
              <Button onClick={() => setShowCreateModal(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Create Template
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {templates.map((template) => (
                <Card
                  key={template.id}
                  className="relative hover:shadow-lg transition-shadow"
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="text-lg">
                          {template.name}
                        </CardTitle>
                        <CardDescription className="mt-2">
                          {template.description}
                        </CardDescription>
                        <div className="flex items-center space-x-2 mt-3">
                          <Badge variant="outline">{template.category}</Badge>
                          <Badge
                            variant={
                              template.isActive ? 'default' : 'secondary'
                            }
                          >
                            {template.isActive ? 'Active' : 'Inactive'}
                          </Badge>
                        </div>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleEditTemplate(template)}
                        >
                          <Edit className="h-3 w-3" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleExportTemplate(template)}
                        >
                          <Download className="h-3 w-3" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDeleteTemplate(template.id)}
                          className="text-destructive hover:text-destructive"
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <div className="space-y-3">
                      {/* Features */}
                      <div>
                        <P className="text-sm font-medium mb-2">Features</P>
                        <div className="flex flex-wrap gap-1">
                          {template.settings.features.map((feature) => (
                            <Badge
                              key={feature}
                              variant="secondary"
                              className="text-xs"
                            >
                              {feature}
                            </Badge>
                          ))}
                        </div>
                      </div>

                      {/* Integrations */}
                      <div>
                        <P className="text-sm font-medium mb-2">Integrations</P>
                        <div className="flex flex-wrap gap-1">
                          {template.settings.integrations.map((integration) => (
                            <Badge
                              key={integration}
                              variant="outline"
                              className="text-xs"
                            >
                              {integration}
                            </Badge>
                          ))}
                        </div>
                      </div>

                      {/* Stats */}
                      <div className="flex items-center justify-between text-sm text-muted-foreground">
                        <div className="flex items-center space-x-1">
                          <Users className="h-3 w-3" />
                          <span>
                            {Object.keys(template.roles).length} roles
                          </span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Key className="h-3 w-3" />
                          <span>
                            {Object.keys(template.permissions).length}{' '}
                            permissions
                          </span>
                        </div>
                      </div>

                      {/* Action */}
                      <Button
                        onClick={() => handleTemplateSelect(template)}
                        className="w-full"
                      >
                        Use Template
                        <ArrowRight className="h-4 w-4 ml-2" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Step 2: Project Configuration */}
      {currentStep === 2 && selectedTemplate && (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Configure Your Project</CardTitle>
              <CardDescription>
                Based on the "{selectedTemplate.name}" template
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Basic Information */}
              <div className="space-y-4">
                <H3>Basic Information</H3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">
                      Project Name
                    </label>
                    <input
                      type="text"
                      value={projectConfig.name}
                      onChange={(e) =>
                        setProjectConfig((prev) => ({
                          ...prev,
                          name: e.target.value,
                        }))
                      }
                      className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                      placeholder="Enter project name"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">
                      Slug
                    </label>
                    <input
                      type="text"
                      value={projectConfig.slug}
                      onChange={(e) =>
                        setProjectConfig((prev) => ({
                          ...prev,
                          slug: e.target.value,
                        }))
                      }
                      className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                      placeholder="project-slug"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Description
                  </label>
                  <textarea
                    value={projectConfig.description}
                    onChange={(e) =>
                      setProjectConfig((prev) => ({
                        ...prev,
                        description: e.target.value,
                      }))
                    }
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                    rows={3}
                    placeholder="Enter project description"
                  />
                </div>
              </div>

              {/* Settings Preview */}
              <div className="space-y-4">
                <H3>Settings</H3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <P className="text-sm font-medium mb-2">Theme</P>
                    <Badge variant="outline">
                      {projectConfig.settings.theme}
                    </Badge>
                  </div>
                  <div>
                    <P className="text-sm font-medium mb-2">Security</P>
                    <div className="flex items-center space-x-2">
                      <Badge
                        variant={
                          projectConfig.settings.security.mfa
                            ? 'default'
                            : 'secondary'
                        }
                      >
                        MFA:{' '}
                        {projectConfig.settings.security.mfa
                          ? 'Enabled'
                          : 'Disabled'}
                      </Badge>
                      <Badge
                        variant={
                          projectConfig.settings.security.sso
                            ? 'default'
                            : 'secondary'
                        }
                      >
                        SSO:{' '}
                        {projectConfig.settings.security.sso
                          ? 'Enabled'
                          : 'Disabled'}
                      </Badge>
                    </div>
                  </div>
                </div>
              </div>

              {/* Roles Preview */}
              <div className="space-y-4">
                <H3>Roles ({projectConfig.roles.length})</H3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {projectConfig.roles.map((role, index) => (
                    <div key={index} className="p-3 border rounded-lg">
                      <P className="font-medium">{role.name}</P>
                      <P className="text-sm text-muted-foreground">
                        {role.description}
                      </P>
                      <div className="flex flex-wrap gap-1 mt-2">
                        {role.permissions.slice(0, 3).map((permission) => (
                          <Badge
                            key={permission}
                            variant="secondary"
                            className="text-xs"
                          >
                            {permission}
                          </Badge>
                        ))}
                        {role.permissions.length > 3 && (
                          <Badge variant="outline" className="text-xs">
                            +{role.permissions.length - 3} more
                          </Badge>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center justify-between pt-4 border-t">
                <Button variant="outline" onClick={() => setCurrentStep(1)}>
                  Back to Templates
                </Button>
                <Button onClick={() => setCurrentStep(3)}>
                  Continue
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Step 3: Create Project */}
      {currentStep === 3 && (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Create Project</CardTitle>
              <CardDescription>
                Review your configuration and create the project
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Configuration Summary */}
              <div className="space-y-4">
                <H3>Configuration Summary</H3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 border rounded-lg">
                    <P className="font-medium mb-2">Project Details</P>
                    <P className="text-sm text-muted-foreground">
                      Name: {projectConfig.name}
                    </P>
                    <P className="text-sm text-muted-foreground">
                      Slug: {projectConfig.slug}
                    </P>
                    <P className="text-sm text-muted-foreground">
                      Template: {selectedTemplate?.name}
                    </P>
                  </div>
                  <div className="p-4 border rounded-lg">
                    <P className="font-medium mb-2">Features</P>
                    <div className="flex flex-wrap gap-1">
                      {projectConfig.settings.features.map((feature) => (
                        <Badge
                          key={feature}
                          variant="secondary"
                          className="text-xs"
                        >
                          {feature}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center justify-between pt-4 border-t">
                <Button variant="outline" onClick={() => setCurrentStep(2)}>
                  Back to Configuration
                </Button>
                <Button onClick={handleCreateProject}>
                  <Check className="h-4 w-4 mr-2" />
                  Create Project
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
