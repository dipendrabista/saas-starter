/**
 * Event Checklists & Task Management Component
 * 
 * Comprehensive task management and checklist system for events
 */

'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { Badge } from '@/components/common/Badge';
import { Input } from '@/components/common/Input';
import { 
  CheckSquare,
  Square,
  Plus,
  Edit,
  Trash2,
  Save,
  X,
  Clock,
  User,
  Users,
  AlertCircle,
  CheckCircle,
  FileText,
  Image,
  Paperclip,
  Calendar,
  Target,
  TrendingUp,
  BarChart3,
  Filter,
  Search,
  Download,
  Upload,
  Copy,
  Star,
  Flag,
  Timer,
  Zap,
  Settings,
  MoreVertical,
  ChevronDown,
  ChevronRight,
  Eye,
  EyeOff,
  Lock,
  Unlock,
  Share2,
  MessageSquare,
  Bell,
  Mail,
  Phone,
  MapPin,
  Link,
  Archive,
  RefreshCw,
  RotateCcw,
  Maximize,
  Minimize,
  Move,
  RotateCw,
  ZoomIn,
  ZoomOut,
  Grid,
  List,
  CalendarDays,
  ChevronLeft,
  ChevronUp,
  MoreHorizontal
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface ChecklistItem {
  id: string;
  title: string;
  description?: string;
  isCompleted: boolean;
  completedAt?: Date;
  completedBy?: string;
  assignedTo?: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  dueDate?: Date;
  estimatedDuration?: number; // minutes
  actualDuration?: number; // minutes
  tags?: string[];
  attachments?: Array<{
    id: string;
    name: string;
    url: string;
    type: string;
    size: number;
    uploadedAt: Date;
    uploadedBy: string;
  }>;
  notes?: string;
  dependencies?: string[]; // IDs of other checklist items
  createdAt: Date;
  updatedAt: Date;
}

interface ChecklistTemplate {
  id: string;
  name: string;
  description: string;
  category: string;
  items: Omit<ChecklistItem, 'id' | 'isCompleted' | 'completedAt' | 'completedBy' | 'createdAt' | 'updatedAt'>[];
  isPublic: boolean;
  createdBy: string;
  usageCount: number;
  createdAt: Date;
  updatedAt: Date;
}

interface EventChecklist {
  id: string;
  eventId: string;
  eventTitle: string;
  templateId?: string;
  templateName?: string;
  name: string;
  description?: string;
  items: ChecklistItem[];
  status: 'not_started' | 'in_progress' | 'completed' | 'overdue';
  progress: number; // percentage
  totalItems: number;
  completedItems: number;
  overdueItems: number;
  assignedTo?: string[];
  dueDate?: Date;
  createdAt: Date;
  updatedAt: Date;
}

interface GenericEventChecklistsProps {
  eventChecklists: EventChecklist[];
  checklistTemplates: ChecklistTemplate[];
  onCreateChecklist: (checklist: Omit<EventChecklist, 'id' | 'createdAt' | 'updatedAt'>) => void;
  onUpdateChecklist: (checklistId: string, updates: Partial<EventChecklist>) => void;
  onDeleteChecklist: (checklistId: string) => void;
  onCreateTemplate: (template: Omit<ChecklistTemplate, 'id' | 'createdAt' | 'updatedAt' | 'usageCount'>) => void;
  onUpdateTemplate: (templateId: string, updates: Partial<ChecklistTemplate>) => void;
  onDeleteTemplate: (templateId: string) => void;
  onToggleItem: (checklistId: string, itemId: string) => void;
  onUpdateItem: (checklistId: string, itemId: string, updates: Partial<ChecklistItem>) => void;
  onAddAttachment?: (checklistId: string, itemId: string, file: File) => Promise<void>;
  onExportChecklist?: (checklistId: string, format: 'pdf' | 'excel' | 'csv') => Promise<void>;
  onImportTemplate?: (file: File) => Promise<void>;
  className?: string;
  theme?: 'default' | 'minimal' | 'modern' | 'dark';
  size?: 'sm' | 'md' | 'lg';
  enableTemplates?: boolean;
  enableAttachments?: boolean;
  enableDependencies?: boolean;
  enableTimeTracking?: boolean;
  enableProgressTracking?: boolean;
  enableNotifications?: boolean;
  enableExport?: boolean;
  enableImport?: boolean;
}

export default function GenericEventChecklists({
  eventChecklists = [],
  checklistTemplates = [],
  onCreateChecklist,
  onUpdateChecklist,
  onDeleteChecklist,
  onCreateTemplate,
  onUpdateTemplate,
  onDeleteTemplate,
  onToggleItem,
  onUpdateItem,
  onAddAttachment,
  onExportChecklist,
  onImportTemplate,
  className = '',
  theme = 'default',
  size = 'md',
  enableTemplates = true,
  enableAttachments = true,
  enableDependencies = true,
  enableTimeTracking = true,
  enableProgressTracking = true,
  enableNotifications = true,
  enableExport = true,
  enableImport = true
}: GenericEventChecklistsProps) {
  const [activeTab, setActiveTab] = useState<'checklists' | 'templates' | 'analytics'>('checklists');
  const [selectedChecklist, setSelectedChecklist] = useState<EventChecklist | null>(null);
  const [selectedTemplate, setSelectedTemplate] = useState<ChecklistTemplate | null>(null);
  const [showChecklistForm, setShowChecklistForm] = useState(false);
  const [showTemplateForm, setShowTemplateForm] = useState(false);
  const [showItemForm, setShowItemForm] = useState(false);
  const [isEditingChecklist, setIsEditingChecklist] = useState(false);
  const [isEditingTemplate, setIsEditingTemplate] = useState(false);
  const [isEditingItem, setIsEditingItem] = useState(false);
  const [selectedItem, setSelectedItem] = useState<ChecklistItem | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');

  // Form states
  const [checklistForm, setChecklistForm] = useState<Partial<EventChecklist>>({
    name: '',
    description: '',
    assignedTo: [],
    dueDate: undefined
  });

  const [templateForm, setTemplateForm] = useState<Partial<ChecklistTemplate>>({
    name: '',
    description: '',
    category: '',
    items: [],
    isPublic: false
  });

  const [itemForm, setItemForm] = useState<Partial<ChecklistItem>>({
    title: '',
    description: '',
    priority: 'medium',
    assignedTo: '',
    dueDate: undefined,
    estimatedDuration: 30,
    tags: [],
    notes: ''
  });

  // Filter checklists
  const filteredChecklists = eventChecklists.filter(checklist => {
    const matchesSearch = checklist.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         checklist.eventTitle.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || checklist.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  // Filter templates
  const filteredTemplates = checklistTemplates.filter(template => {
    const matchesSearch = template.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         template.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         template.category.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSearch;
  });

  // Utility functions
  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400';
      case 'high': return 'bg-orange-100 text-orange-800 dark:bg-orange-900/20 dark:text-orange-400';
      case 'medium': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400';
      case 'low': return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400';
      case 'in_progress': return 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400';
      case 'overdue': return 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400';
      case 'not_started': return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400';
    }
  };

  const getPriorityIcon = (priority: string) => {
    switch (priority) {
      case 'urgent': return Flag;
      case 'high': return AlertCircle;
      case 'medium': return Clock;
      case 'low': return CheckCircle;
      default: return Clock;
    }
  };

  const calculateProgress = (checklist: EventChecklist) => {
    if (checklist.totalItems === 0) return 0;
    return Math.round((checklist.completedItems / checklist.totalItems) * 100);
  };

  const getAnalyticsStats = () => {
    const totalChecklists = eventChecklists.length;
    const completedChecklists = eventChecklists.filter(c => c.status === 'completed').length;
    const inProgressChecklists = eventChecklists.filter(c => c.status === 'in_progress').length;
    const overdueChecklists = eventChecklists.filter(c => c.status === 'overdue').length;
    const totalItems = eventChecklists.reduce((sum, c) => sum + c.totalItems, 0);
    const completedItems = eventChecklists.reduce((sum, c) => sum + c.completedItems, 0);
    const totalTemplates = checklistTemplates.length;
    const publicTemplates = checklistTemplates.filter(t => t.isPublic).length;

    return {
      totalChecklists,
      completedChecklists,
      inProgressChecklists,
      overdueChecklists,
      totalItems,
      completedItems,
      totalTemplates,
      publicTemplates,
      completionRate: totalChecklists > 0 ? (completedChecklists / totalChecklists) * 100 : 0,
      itemCompletionRate: totalItems > 0 ? (completedItems / totalItems) * 100 : 0
    };
  };

  const stats = getAnalyticsStats();

  const themeClasses = {
    default: 'bg-white border border-gray-200 shadow-sm',
    minimal: 'bg-transparent border-0',
    modern: 'bg-white/95 backdrop-blur-sm border border-gray-200/50 shadow-md',
    dark: 'bg-white border border-gray-200 shadow-sm'
  };

  const sizeClasses = {
    sm: 'h-96',
    md: 'h-[600px]',
    lg: 'h-[800px]'
  };

  return (
    <div className={cn(
      'w-full rounded-lg',
      themeClasses[theme],
      sizeClasses[size],
      className
    )}>
      {/* Header */}
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <CheckSquare className="w-6 h-6 text-blue-600" />
            <h2 className="text-xl font-semibold text-gray-900">Event Checklists & Tasks</h2>
          </div>
          
          <div className="flex items-center space-x-2">
            {enableImport && onImportTemplate && (
              <Button size="sm" variant="outline">
                <Upload className="w-4 h-4 mr-2" />
                Import Template
              </Button>
            )}
            {enableTemplates && (
              <Button
                size="sm"
                variant="outline"
                onClick={() => setShowTemplateForm(true)}
              >
                <Plus className="w-4 h-4 mr-2" />
                New Template
              </Button>
            )}
            <Button
              size="sm"
              onClick={() => setShowChecklistForm(true)}
            >
              <Plus className="w-4 h-4 mr-2" />
              New Checklist
            </Button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">{stats.totalChecklists}</div>
            <div className="text-sm text-gray-500">Total Checklists</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">{stats.completedChecklists}</div>
            <div className="text-sm text-gray-500">Completed</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">{stats.inProgressChecklists}</div>
            <div className="text-sm text-gray-500">In Progress</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-red-600">{stats.overdueChecklists}</div>
            <div className="text-sm text-gray-500">Overdue</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-purple-600">{stats.totalTemplates}</div>
            <div className="text-sm text-gray-500">Templates</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-orange-600">{stats.completionRate.toFixed(1)}%</div>
            <div className="text-sm text-gray-500">Completion Rate</div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <div className="flex space-x-8 px-4">
          {[
            { id: 'checklists', label: 'Event Checklists', icon: CheckSquare },
            { id: 'templates', label: 'Templates', icon: Copy },
            { id: 'analytics', label: 'Analytics', icon: BarChart3 }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={cn(
                'flex items-center space-x-2 py-4 border-b-2 transition-colors',
                activeTab === tab.id
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              )}
            >
              <tab.icon className="w-4 h-4" />
              <span className="font-medium">{tab.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto">
        {activeTab === 'checklists' && (
          <div className="p-4">
            {/* Filters */}
            <div className="flex items-center space-x-4 mb-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <Input
                    placeholder="Search checklists..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="p-2 border border-gray-200 rounded-md bg-white text-gray-900"
              >
                <option value="all">All Status</option>
                <option value="not_started">Not Started</option>
                <option value="in_progress">In Progress</option>
                <option value="completed">Completed</option>
                <option value="overdue">Overdue</option>
              </select>
            </div>

            {/* Checklists List */}
            <div className="space-y-4">
              {filteredChecklists.map(checklist => (
                <Card key={checklist.id} className="hover:shadow-md transition-shadow">
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <CheckSquare className="w-6 h-6 text-blue-600" />
                        <div>
                          <CardTitle className="text-lg">{checklist.name}</CardTitle>
                          <p className="text-sm text-gray-500">{checklist.eventTitle}</p>
                          {checklist.templateName && (
                            <p className="text-xs text-blue-600">Template: {checklist.templateName}</p>
                          )}
                        </div>
                        <div className="flex items-center space-x-2">
                          <Badge className={getStatusColor(checklist.status)}>
                            {checklist.status.replace('_', ' ')}
                          </Badge>
                          <Badge variant="outline">
                            {checklist.completedItems}/{checklist.totalItems} items
                          </Badge>
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        <div className="text-right">
                          <div className="text-sm font-medium text-gray-900">
                            {calculateProgress(checklist)}% Complete
                          </div>
                          <div className="w-24 bg-gray-200 rounded-full h-2">
                            <div 
                              className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                              style={{ width: `${calculateProgress(checklist)}%` }}
                            />
                          </div>
                        </div>
                        
                        <div className="flex items-center space-x-1">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setSelectedChecklist(checklist);
                              setIsEditingChecklist(true);
                              setChecklistForm(checklist);
                              setShowChecklistForm(true);
                            }}
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                          {enableExport && onExportChecklist && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => onExportChecklist(checklist.id, 'pdf')}
                            >
                              <Download className="w-4 h-4" />
                            </Button>
                          )}
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => onDeleteChecklist(checklist.id)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </CardHeader>
                  
                  <CardContent>
                    <div className="space-y-3">
                      {checklist.description && (
                        <p className="text-sm text-gray-600">{checklist.description}</p>
                      )}
                      
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div>
                          <h4 className="text-sm font-medium text-gray-700 mb-1">Progress</h4>
                          <p className="text-sm text-gray-500">{calculateProgress(checklist)}%</p>
                        </div>
                        <div>
                          <h4 className="text-sm font-medium text-gray-700 mb-1">Items</h4>
                          <p className="text-sm text-gray-500">{checklist.completedItems}/{checklist.totalItems}</p>
                        </div>
                        <div>
                          <h4 className="text-sm font-medium text-gray-700 mb-1">Overdue</h4>
                          <p className="text-sm text-gray-500">{checklist.overdueItems}</p>
                        </div>
                        <div>
                          <h4 className="text-sm font-medium text-gray-700 mb-1">Created</h4>
                          <p className="text-sm text-gray-500">
                            {checklist.createdAt.toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      
                      {checklist.items.length > 0 && (
                        <div>
                          <h4 className="text-sm font-medium text-gray-700 mb-2">Recent Items</h4>
                          <div className="space-y-2">
                            {checklist.items.slice(0, 3).map(item => {
                              const PriorityIcon = getPriorityIcon(item.priority);
                              return (
                                <div key={item.id} className="flex items-center space-x-3 p-2 bg-gray-50 rounded-lg">
                                  <button
                                    onClick={() => onToggleItem(checklist.id, item.id)}
                                    className="flex-shrink-0"
                                  >
                                    {item.isCompleted ? (
                                      <CheckSquare className="w-4 h-4 text-green-600" />
                                    ) : (
                                      <Square className="w-4 h-4 text-gray-400" />
                                    )}
                                  </button>
                                  <div className="flex-1 min-w-0">
                                    <p className={cn(
                                      'text-sm font-medium truncate',
                                      item.isCompleted ? 'line-through text-gray-500' : 'text-gray-900'
                                    )}>
                                      {item.title}
                                    </p>
                                    {item.description && (
                                      <p className="text-xs text-gray-500 truncate">{item.description}</p>
                                    )}
                                  </div>
                                  <div className="flex items-center space-x-2">
                                    <Badge className={getPriorityColor(item.priority)}>
                                      <PriorityIcon className="w-3 h-3 mr-1" />
                                      {item.priority}
                                    </Badge>
                                    {item.dueDate && (
                                      <span className="text-xs text-gray-500">
                                        {item.dueDate.toLocaleDateString()}
                                      </span>
                                    )}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'templates' && (
          <div className="p-4">
            {/* Filters */}
            <div className="flex items-center space-x-4 mb-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <Input
                    placeholder="Search templates..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
            </div>

            {/* Templates List */}
            <div className="space-y-4">
              {filteredTemplates.map(template => (
                <Card key={template.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <Copy className="w-6 h-6 text-blue-600" />
                        <div>
                          <h3 className="font-medium text-gray-900">{template.name}</h3>
                          <p className="text-sm text-gray-500">{template.description}</p>
                          <p className="text-xs text-blue-600">{template.category}</p>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Badge variant="outline">
                            {template.items.length} items
                          </Badge>
                          {template.isPublic && (
                            <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                              Public
                            </Badge>
                          )}
                          <Badge variant="outline">
                            Used {template.usageCount} times
                          </Badge>
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        <Button
                          size="sm"
                          onClick={() => {
                            // Create checklist from template
                            const checklist: Omit<EventChecklist, 'id' | 'createdAt' | 'updatedAt'> = {
                              eventId: '',
                              eventTitle: '',
                              templateId: template.id,
                              templateName: template.name,
                              name: `${template.name} - ${new Date().toLocaleDateString()}`,
                              description: template.description,
                              items: template.items.map(item => ({
                                ...item,
                                id: `item_${Date.now()}_${Math.random()}`,
                                isCompleted: false,
                                createdAt: new Date(),
                                updatedAt: new Date()
                              })),
                              status: 'not_started',
                              progress: 0,
                              totalItems: template.items.length,
                              completedItems: 0,
                              overdueItems: 0
                            };
                            onCreateChecklist(checklist);
                          }}
                        >
                          Use Template
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setSelectedTemplate(template);
                            setIsEditingTemplate(true);
                            setTemplateForm(template);
                            setShowTemplateForm(true);
                          }}
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => onDeleteTemplate(template.id)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'analytics' && (
          <div className="p-4">
            <div className="text-center py-8 text-gray-500">
              <BarChart3 className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>Analytics dashboard coming soon</p>
              <p className="text-sm">Track checklist performance and completion metrics</p>
            </div>
          </div>
        )}
      </div>

      {/* Checklist Form Modal */}
      {showChecklistForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-lg">
            <CardHeader>
              <CardTitle>{isEditingChecklist ? 'Edit Checklist' : 'Create New Checklist'}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-700">Checklist Name</label>
                <Input
                  value={checklistForm.name}
                  onChange={(e) => setChecklistForm(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="Enter checklist name"
                />
              </div>
              
              <div>
                <label className="text-sm font-medium text-gray-700">Description</label>
                <textarea
                  value={checklistForm.description}
                  onChange={(e) => setChecklistForm(prev => ({ ...prev, description: e.target.value }))}
                  className="w-full p-2 border border-gray-200 rounded-md bg-white text-gray-900 resize-none"
                  rows={3}
                />
              </div>
              
              <div>
                <label className="text-sm font-medium text-gray-700">Due Date</label>
                <Input
                  type="datetime-local"
                  value={checklistForm.dueDate?.toISOString().slice(0, 16) || ''}
                  onChange={(e) => setChecklistForm(prev => ({ ...prev, dueDate: new Date(e.target.value) }))}
                />
              </div>
              
              <div className="flex justify-end space-x-2">
                <Button variant="outline" onClick={() => {
                  setShowChecklistForm(false);
                  setIsEditingChecklist(false);
                  setSelectedChecklist(null);
                  setChecklistForm({ name: '', description: '', assignedTo: [], dueDate: undefined });
                }}>
                  Cancel
                </Button>
                <Button onClick={() => {
                  if (checklistForm.name) {
                    if (isEditingChecklist && selectedChecklist) {
                      onUpdateChecklist(selectedChecklist.id, checklistForm);
                    } else {
                      const checklist: Omit<EventChecklist, 'id' | 'createdAt' | 'updatedAt'> = {
                        eventId: '',
                        eventTitle: '',
                        name: checklistForm.name,
                        description: checklistForm.description,
                        items: [],
                        status: 'not_started',
                        progress: 0,
                        totalItems: 0,
                        completedItems: 0,
                        overdueItems: 0,
                        assignedTo: checklistForm.assignedTo,
                        dueDate: checklistForm.dueDate
                      };
                      onCreateChecklist(checklist);
                    }
                    setShowChecklistForm(false);
                    setIsEditingChecklist(false);
                    setSelectedChecklist(null);
                    setChecklistForm({ name: '', description: '', assignedTo: [], dueDate: undefined });
                  }
                }}>
                  <Save className="w-4 h-4 mr-2" />
                  {isEditingChecklist ? 'Update Checklist' : 'Create Checklist'}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Template Form Modal */}
      {showTemplateForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-lg">
            <CardHeader>
              <CardTitle>{isEditingTemplate ? 'Edit Template' : 'Create New Template'}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-700">Template Name</label>
                <Input
                  value={templateForm.name}
                  onChange={(e) => setTemplateForm(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="Enter template name"
                />
              </div>
              
              <div>
                <label className="text-sm font-medium text-gray-700">Description</label>
                <textarea
                  value={templateForm.description}
                  onChange={(e) => setTemplateForm(prev => ({ ...prev, description: e.target.value }))}
                  className="w-full p-2 border border-gray-200 rounded-md bg-white text-gray-900 resize-none"
                  rows={3}
                />
              </div>
              
              <div>
                <label className="text-sm font-medium text-gray-700">Category</label>
                <Input
                  value={templateForm.category}
                  onChange={(e) => setTemplateForm(prev => ({ ...prev, category: e.target.value }))}
                  placeholder="Enter category"
                />
              </div>
              
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={templateForm.isPublic}
                  onChange={(e) => setTemplateForm(prev => ({ ...prev, isPublic: e.target.checked }))}
                  className="rounded border-gray-200"
                />
                <label className="text-sm text-gray-700">Public Template</label>
              </div>
              
              <div className="flex justify-end space-x-2">
                <Button variant="outline" onClick={() => {
                  setShowTemplateForm(false);
                  setIsEditingTemplate(false);
                  setSelectedTemplate(null);
                  setTemplateForm({ name: '', description: '', category: '', items: [], isPublic: false });
                }}>
                  Cancel
                </Button>
                <Button onClick={() => {
                  if (templateForm.name) {
                    if (isEditingTemplate && selectedTemplate) {
                      onUpdateTemplate(selectedTemplate.id, templateForm);
                    } else {
                      const template: Omit<ChecklistTemplate, 'id' | 'createdAt' | 'updatedAt' | 'usageCount'> = {
                        name: templateForm.name,
                        description: templateForm.description,
                        category: templateForm.category,
                        items: templateForm.items || [],
                        isPublic: templateForm.isPublic || false,
                        createdBy: ''
                      };
                      onCreateTemplate(template);
                    }
                    setShowTemplateForm(false);
                    setIsEditingTemplate(false);
                    setSelectedTemplate(null);
                    setTemplateForm({ name: '', description: '', category: '', items: [], isPublic: false });
                  }
                }}>
                  <Save className="w-4 h-4 mr-2" />
                  {isEditingTemplate ? 'Update Template' : 'Create Template'}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
