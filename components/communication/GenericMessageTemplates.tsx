/**
 * Generic Message Templates Component
 * 
 * Predefined message templates with variables, categories, and usage tracking
 */

'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { Badge } from '@/components/common/Badge';
import { Input } from '@/components/common/Input';
import { Textarea } from '@/components/common/Textarea';
import { 
  FileText, 
  Plus, 
  Edit, 
  Trash2, 
  Copy, 
  Search, 
  Filter, 
  Settings,
  Tag,
  User,
  Calendar,
  BarChart3,
  Eye,
  EyeOff,
  Check,
  X,
  Save,
  MoreVertical,
  BookOpen,
  MessageSquare,
  Mail,
  Bell,
  Send
} from 'lucide-react';
import { cn } from '@/lib/utils';

export interface MessageTemplate {
  id: string;
  name: string;
  description?: string;
  category: string;
  content: string;
  variables: string[];
  isActive: boolean;
  isPublic: boolean;
  createdBy: string;
  createdByName: string;
  usageCount: number;
  lastUsedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface TemplateUsage {
  id: string;
  templateId: string;
  userId: string;
  userName: string;
  contextType: string;
  contextId?: string;
  variables: Record<string, string>;
  usedAt: Date;
}

export interface MessageTemplatesProps {
  currentUser: { id: string; name: string; role?: string };
  templates: MessageTemplate[];
  usageStats?: TemplateUsage[];
  onCreateTemplate?: (template: Omit<MessageTemplate, 'id' | 'createdAt' | 'updatedAt' | 'createdBy' | 'createdByName' | 'usageCount'>) => Promise<void>;
  onUpdateTemplate?: (templateId: string, template: Partial<MessageTemplate>) => Promise<void>;
  onDeleteTemplate?: (templateId: string) => Promise<void>;
  onUseTemplate?: (templateId: string, variables: Record<string, string>, contextType: string, contextId?: string) => Promise<void>;
  onCopyTemplate?: (templateId: string) => Promise<void>;
  className?: string;
  theme?: 'default' | 'minimal' | 'modern' | 'dark';
  size?: 'sm' | 'md' | 'lg';
}

export default function GenericMessageTemplates({
  currentUser,
  templates,
  usageStats = [],
  onCreateTemplate,
  onUpdateTemplate,
  onDeleteTemplate,
  onUseTemplate,
  onCopyTemplate,
  className,
  theme = 'default',
  size = 'md'
}: MessageTemplatesProps) {
  const [activeTab, setActiveTab] = useState<'templates' | 'create' | 'analytics'>('templates');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [editingTemplate, setEditingTemplate] = useState<MessageTemplate | null>(null);
  const [showTemplateModal, setShowTemplateModal] = useState(false);
  const [showUseModal, setShowUseModal] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<MessageTemplate | null>(null);
  const [templateVariables, setTemplateVariables] = useState<Record<string, string>>({});
  
  // Form state
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    category: '',
    content: '',
    variables: [] as string[],
    isActive: true,
    isPublic: false
  });

  // Theme classes
  const themeClasses = {
    default: 'bg-card border border-border shadow-soft',
    minimal: 'bg-transparent border-0',
    modern: 'bg-card/80 backdrop-blur-sm border border-border/50 shadow-medium',
    dark: 'bg-card border border-border shadow-soft'
  };

  // Size classes
  const sizeClasses = {
    sm: 'max-h-96',
    md: 'max-h-[600px]',
    lg: 'max-h-[800px]'
  };

  // Get unique categories
  const categories = Array.from(new Set(templates.map(t => t.category)));

  // Filter templates
  const filteredTemplates = templates.filter(template => {
    const matchesSearch = template.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         template.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         template.content.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = !selectedCategory || template.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  // Get usage statistics
  const templateUsageMap = usageStats.reduce((acc, usage) => {
    if (!acc[usage.templateId]) {
      acc[usage.templateId] = [];
    }
    acc[usage.templateId].push(usage);
    return acc;
  }, {} as Record<string, TemplateUsage[]>);

  const handleCreateTemplate = async () => {
    if (!onCreateTemplate) return;
    
    try {
      await onCreateTemplate({
        ...formData,
        createdBy: currentUser.id,
        createdByName: currentUser.name
      });
      
      // Reset form
      setFormData({
        name: '',
        description: '',
        category: '',
        content: '',
        variables: [],
        isActive: true,
        isPublic: false
      });
      setActiveTab('templates');
    } catch (error) {
      console.error('Failed to create template:', error);
    }
  };

  const handleUpdateTemplate = async () => {
    if (!editingTemplate || !onUpdateTemplate) return;
    
    try {
      await onUpdateTemplate(editingTemplate.id, formData);
      setEditingTemplate(null);
      setShowTemplateModal(false);
    } catch (error) {
      console.error('Failed to update template:', error);
    }
  };

  const handleDeleteTemplate = async (templateId: string) => {
    if (!onDeleteTemplate) return;
    
    if (confirm('Are you sure you want to delete this template?')) {
      try {
        await onDeleteTemplate(templateId);
      } catch (error) {
        console.error('Failed to delete template:', error);
      }
    }
  };

  const handleUseTemplate = async () => {
    if (!selectedTemplate || !onUseTemplate) return;
    
    try {
      await onUseTemplate(selectedTemplate.id, templateVariables, 'manual');
      setShowUseModal(false);
      setSelectedTemplate(null);
      setTemplateVariables({});
    } catch (error) {
      console.error('Failed to use template:', error);
    }
  };

  const handleCopyTemplate = async (templateId: string) => {
    if (!onCopyTemplate) return;
    
    try {
      await onCopyTemplate(templateId);
    } catch (error) {
      console.error('Failed to copy template:', error);
    }
  };

  const handleEditTemplate = (template: MessageTemplate) => {
    setEditingTemplate(template);
    setFormData({
      name: template.name,
      description: template.description || '',
      category: template.category,
      content: template.content,
      variables: template.variables,
      isActive: template.isActive,
      isPublic: template.isPublic
    });
    setShowTemplateModal(true);
  };

  const handleUseTemplateClick = (template: MessageTemplate) => {
    setSelectedTemplate(template);
    setTemplateVariables({});
    setShowUseModal(true);
  };

  const extractVariables = (content: string): string[] => {
    const matches = content.match(/\{\{(\w+)\}\}/g);
    return matches ? [...new Set(matches.map(match => match.slice(2, -2)))] : [];
  };

  const handleContentChange = (content: string) => {
    setFormData(prev => ({
      ...prev,
      content,
      variables: extractVariables(content)
    }));
  };

  const renderTemplateContent = (content: string, variables: Record<string, string> = {}): string => {
    let rendered = content;
    Object.entries(variables).forEach(([key, value]) => {
      rendered = rendered.replace(new RegExp(`\\{\\{${key}\\}\\}`, 'g'), value);
    });
    return rendered;
  };

  const formatTimeAgo = (date: Date): string => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    
    const minutes = Math.floor(diff / (1000 * 60));
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);
    
    if (days > 0) return `${days}d ago`;
    if (hours > 0) return `${hours}h ago`;
    if (minutes > 0) return `${minutes}m ago`;
    return 'Just now';
  };

  return (
    <div className={cn(
      "w-full",
      themeClasses[theme],
      sizeClasses[size],
      className
    )}>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Message Templates ({templates.length})
            </CardTitle>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setActiveTab(activeTab === 'templates' ? 'create' : 'templates')}
              >
                <Plus className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setActiveTab(activeTab === 'analytics' ? 'templates' : 'analytics')}
              >
                <BarChart3 className="h-4 w-4" />
              </Button>
            </div>
          </div>
          
          {/* Search and Filters */}
          <div className="flex gap-2">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search templates..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-md text-sm"
            >
              <option value="">All Categories</option>
              {categories.map(category => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>
          </div>
        </CardHeader>
        <CardContent>
          {activeTab === 'templates' ? (
            <div className="space-y-4">
              {filteredTemplates.length === 0 ? (
                <div className="text-center py-8">
                  <FileText className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                  <p className="text-gray-600">No templates found</p>
                  <p className="text-sm text-muted-foreground">Create your first template to get started</p>
                </div>
              ) : (
                filteredTemplates.map((template) => (
                  <div key={template.id} className="border border-border rounded-lg p-4 hover:bg-muted/50 transition-colors">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="font-medium">{template.name}</h4>
                          <Badge variant="outline" className="text-xs">
                            {template.category}
                          </Badge>
                          {!template.isActive && (
                            <Badge variant="secondary" className="text-xs">
                              Inactive
                            </Badge>
                          )}
                          {template.isPublic && (
                            <Badge variant="default" className="text-xs">
                              Public
                            </Badge>
                          )}
                        </div>
                        {template.description && (
                          <p className="text-sm text-gray-600 mb-2">{template.description}</p>
                        )}
                        <div className="text-sm text-muted-foreground mb-2">
                          <p className="font-mono bg-gray-100 p-2 rounded text-xs">
                            {template.content.length > 100 
                              ? `${template.content.substring(0, 100)}...` 
                              : template.content}
                          </p>
                        </div>
                        <div className="flex items-center gap-4 text-xs text-muted-foreground">
                          <span>Created by {template.createdByName}</span>
                          <span>•</span>
                          <span>Used {template.usageCount} times</span>
                          {template.lastUsedAt && (
                            <>
                              <span>•</span>
                              <span>Last used {formatTimeAgo(template.lastUsedAt)}</span>
                            </>
                          )}
                        </div>
                      </div>
                      <div className="flex gap-1">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleUseTemplateClick(template)}
                        >
                          <Send className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleCopyTemplate(template.id)}
                        >
                          <Copy className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleEditTemplate(template)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDeleteTemplate(template.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                    
                    {/* Variables */}
                    {template.variables.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {template.variables.map(variable => (
                          <Badge key={variable} variant="secondary" className="text-xs">
                            {`{{${variable}}}`}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          ) : activeTab === 'create' ? (
            <div className="space-y-4">
              <h4 className="font-medium">Create New Template</h4>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Name</label>
                  <Input
                    value={formData.name}
                    onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="Template name"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Category</label>
                  <Input
                    value={formData.category}
                    onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}
                    placeholder="e.g., greeting, notification, reminder"
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-1">Description</label>
                <Input
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Optional description"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-1">Content</label>
                <Textarea
                  value={formData.content}
                  onChange={(e) => handleContentChange(e.target.value)}
                  placeholder="Template content. Use {{variable}} for dynamic values."
                  rows={6}
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Use double curly braces for variables: {`{{name}}`}, {`{{email}}`}, etc.
                </p>
              </div>
              
              {/* Variables Preview */}
              {formData.variables.length > 0 && (
                <div>
                  <label className="block text-sm font-medium mb-1">Variables</label>
                  <div className="flex flex-wrap gap-1">
                    {formData.variables.map(variable => (
                      <Badge key={variable} variant="secondary" className="text-xs">
                        {`{{${variable}}}`}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
              
              <div className="flex gap-4">
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="isActive"
                    checked={formData.isActive}
                    onChange={(e) => setFormData(prev => ({ ...prev, isActive: e.target.checked }))}
                  />
                  <label htmlFor="isActive" className="text-sm">Active</label>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="isPublic"
                    checked={formData.isPublic}
                    onChange={(e) => setFormData(prev => ({ ...prev, isPublic: e.target.checked }))}
                  />
                  <label htmlFor="isPublic" className="text-sm">Public</label>
                </div>
              </div>
              
              <div className="flex gap-2">
                <Button onClick={handleCreateTemplate}>
                  <Save className="h-4 w-4 mr-2" />
                  Create Template
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setActiveTab('templates')}
                >
                  Cancel
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <h4 className="font-medium">Template Analytics</h4>
              
              <div className="grid grid-cols-3 gap-4">
                <div className="text-center p-4 bg-muted/50 rounded-lg">
                  <div className="text-2xl font-bold">{templates.length}</div>
                  <div className="text-sm text-gray-600">Total Templates</div>
                </div>
                <div className="text-center p-4 bg-muted/50 rounded-lg">
                  <div className="text-2xl font-bold">
                    {templates.reduce((sum, t) => sum + t.usageCount, 0)}
                  </div>
                  <div className="text-sm text-gray-600">Total Usage</div>
                </div>
                <div className="text-center p-4 bg-muted/50 rounded-lg">
                  <div className="text-2xl font-bold">{categories.length}</div>
                  <div className="text-sm text-gray-600">Categories</div>
                </div>
              </div>
              
              <div>
                <h5 className="font-medium mb-3">Most Used Templates</h5>
                <div className="space-y-2">
                  {templates
                    .sort((a, b) => b.usageCount - a.usageCount)
                    .slice(0, 5)
                    .map(template => (
                      <div key={template.id} className="flex items-center justify-between p-2 bg-muted/50 rounded">
                        <span className="text-sm font-medium">{template.name}</span>
                        <Badge variant="outline">{template.usageCount} uses</Badge>
                      </div>
                    ))}
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Template Modal */}
      {showTemplateModal && editingTemplate && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/50">
          <div className="w-full max-w-2xl bg-card rounded-lg shadow-lg">
            <div className="p-6">
              <h3 className="text-lg font-semibold mb-4">Edit Template</h3>
              
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Name</label>
                    <Input
                      value={formData.name}
                      onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Category</label>
                    <Input
                      value={formData.category}
                      onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}
                    />
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium mb-1">Description</label>
                  <Input
                    value={formData.description}
                    onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium mb-1">Content</label>
                  <Textarea
                    value={formData.content}
                    onChange={(e) => handleContentChange(e.target.value)}
                    rows={6}
                  />
                </div>
              </div>

              <div className="flex gap-2 mt-6">
                <Button onClick={handleUpdateTemplate}>
                  <Save className="h-4 w-4 mr-2" />
                  Save Changes
                </Button>
                <Button
                  onClick={() => setShowTemplateModal(false)}
                  variant="outline"
                >
                  Cancel
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Use Template Modal */}
      {showUseModal && selectedTemplate && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/50">
          <div className="w-full max-w-2xl bg-card rounded-lg shadow-lg">
            <div className="p-6">
              <h3 className="text-lg font-semibold mb-4">Use Template: {selectedTemplate.name}</h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Template Preview</label>
                  <div className="p-3 bg-gray-100 rounded text-sm">
                    {renderTemplateContent(selectedTemplate.content, templateVariables)}
                  </div>
                </div>
                
                {selectedTemplate.variables.length > 0 && (
                  <div>
                    <label className="block text-sm font-medium mb-1">Fill Variables</label>
                    <div className="space-y-2">
                      {selectedTemplate.variables.map(variable => (
                        <div key={variable}>
                          <label className="block text-xs text-gray-600 mb-1">{`{{${variable}}}`}</label>
                          <Input
                            value={templateVariables[variable] || ''}
                            onChange={(e) => setTemplateVariables(prev => ({
                              ...prev,
                              [variable]: e.target.value
                            }))}
                            placeholder={`Enter ${variable}`}
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="flex gap-2 mt-6">
                <Button onClick={handleUseTemplate}>
                  <Send className="h-4 w-4 mr-2" />
                  Use Template
                </Button>
                <Button
                  onClick={() => setShowUseModal(false)}
                  variant="outline"
                >
                  Cancel
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
