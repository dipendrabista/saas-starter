/**
 * Bot Integration Framework UI Component
 * 
 * Advanced bot integration with AI assistants, automation, and custom workflows
 */

'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { Badge } from '@/components/common/Badge';
import { Input } from '@/components/common/Input';
import { 
  Bot, 
  MessageCircle, 
  Settings, 
  Play, 
  Pause, 
  Square, 
  RefreshCw, 
  Plus, 
  Minus, 
  Edit, 
  Trash2, 
  Copy, 
  Download, 
  Upload, 
  Share2, 
  Eye, 
  EyeOff, 
  Lock, 
  Unlock, 
  Zap, 
  Activity, 
  BarChart3, 
  PieChart, 
  TrendingUp, 
  Users, 
  Clock, 
  Calendar, 
  CheckCircle, 
  AlertCircle, 
  Info, 
  Star, 
  Heart, 
  ThumbsUp, 
  ThumbsDown, 
  MessageSquare, 
  Send, 
  FileText, 
  Image, 
  Video, 
  Music, 
  Link, 
  ExternalLink, 
  Search, 
  Filter, 
  SortAsc, 
  SortDesc, 
  MoreHorizontal, 
  ChevronDown, 
  ChevronUp, 
  ArrowRight, 
  ArrowLeft, 
  RotateCcw, 
  Save, 
  Bookmark, 
  Tag, 
  Folder, 
  Globe, 
  Shield, 
  Key, 
  Smartphone, 
  Monitor, 
  Tablet, 
  Headphones, 
  Mic, 
  MicOff, 
  Volume2, 
  VolumeX, 
  Camera, 
  CameraOff, 
  Phone, 
  PhoneOff, 
  Video as VideoIcon, 
  VideoOff, 
  ScreenShare, 
  Monitor as MonitorIcon, 
  Maximize, 
  Minimize, 
  X, 
  Check, 
  AlertTriangle, 
  HelpCircle, 
  Lightbulb, 
  Target, 
  Rocket, 
  Wrench, 
  Cog, 
  Database, 
  Cloud, 
  Server, 
  Network, 
  Wifi, 
  WifiOff, 
  Signal, 
  Battery, 
  Power, 
  PowerOff, 
  PlayCircle, 
  PauseCircle, 
  StopCircle, 
  SkipBack, 
  SkipForward, 
  Repeat, 
  Shuffle, 
  Volume1, 
  Volume2 as Volume2Icon, 
  VolumeX as VolumeXIcon, 
  Mic as MicIcon, 
  MicOff as MicOffIcon, 
  Headphones as HeadphonesIcon, 
  Speaker, 
  Radio, 
  Music as MusicIcon, 
  Disc, 
  Headphones as HeadphonesIcon2, 
  Speaker as SpeakerIcon, 
  Radio as RadioIcon, 
  Music as MusicIcon2, 
  Disc as DiscIcon
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface BotCommand {
  id: string;
  name: string;
  description: string;
  trigger: string;
  parameters: Array<{
    name: string;
    type: 'string' | 'number' | 'boolean' | 'array' | 'object';
    required: boolean;
    description: string;
    defaultValue?: any;
  }>;
  response: {
    type: 'text' | 'image' | 'file' | 'action' | 'webhook';
    content: string;
    metadata?: any;
  };
  isActive: boolean;
  usage: number;
  lastUsed?: Date;
}

interface BotWorkflow {
  id: string;
  name: string;
  description: string;
  trigger: {
    type: 'message' | 'schedule' | 'webhook' | 'event';
    condition: string;
  };
  steps: Array<{
    id: string;
    type: 'command' | 'condition' | 'loop' | 'delay' | 'webhook';
    config: any;
    nextStep?: string;
  }>;
  isActive: boolean;
  executions: number;
  lastExecuted?: Date;
}

interface BotTemplate {
  id: string;
  name: string;
  description: string;
  category: 'ai-assistant' | 'automation' | 'customer-service' | 'data-analysis' | 'content-generation';
  tags: string[];
  config: {
    type: 'ai-assistant' | 'automation' | 'webhook' | 'api' | 'custom';
    capabilities: string[];
    commands: Omit<BotCommand, 'id' | 'usage' | 'lastUsed'>[];
    workflows: Omit<BotWorkflow, 'id' | 'executions' | 'lastExecuted'>[];
    settings: BotIntegration['settings'];
  };
  usage: number;
  rating: number;
  isOfficial: boolean;
  createdAt: Date;
}

interface BotIntegration {
  id: string;
  name: string;
  type: 'ai-assistant' | 'automation' | 'webhook' | 'api' | 'custom';
  description: string;
  avatar?: string;
  status: 'active' | 'inactive' | 'error' | 'maintenance';
  capabilities: string[];
  commands: BotCommand[];
  workflows: BotWorkflow[];
  settings: {
    language: string;
    personality: 'professional' | 'casual' | 'friendly' | 'formal';
    responseDelay: number;
    maxResponseLength: number;
    enableLearning: boolean;
    enableAnalytics: boolean;
  };
  metrics: {
    totalInteractions: number;
    successfulInteractions: number;
    failedInteractions: number;
    averageResponseTime: number;
    userSatisfaction: number;
  };
  createdAt: Date;
  updatedAt: Date;
  // Enhanced features
  template?: {
    templateId?: string;
    isTemplate: boolean;
    version: number;
    lastModified: Date;
    modifiedBy: string;
  };
  customCreation?: {
    isCustom: boolean;
    creatorId: string;
    creatorName: string;
    sourceCode?: string;
    dependencies?: string[];
    buildStatus: 'building' | 'success' | 'failed';
    lastBuilt?: Date;
  };
}

interface GenericBotIntegrationProps {
  bots: BotIntegration[];
  templates: BotTemplate[];
  currentUser: { id: string; name: string; avatar?: string };
  onCreateBot?: (bot: Omit<BotIntegration, 'id' | 'createdAt' | 'updatedAt' | 'metrics'>) => void;
  onUpdateBot?: (botId: string, updates: Partial<BotIntegration>) => void;
  onDeleteBot?: (botId: string) => void;
  onToggleBot?: (botId: string, active: boolean) => void;
  onExecuteCommand?: (botId: string, commandId: string, parameters: any) => void;
  onRunWorkflow?: (botId: string, workflowId: string) => void;
  onTestBot?: (botId: string, message: string) => void;
  onExportBot?: (botId: string) => void;
  onImportBot?: (botConfig: any) => void;
  onShareBot?: (botId: string) => void;
  onCreateTemplate?: (bot: BotIntegration) => void;
  onUseTemplate?: (templateId: string) => void;
  onCreateCustomBot?: (config: { name: string; description: string; sourceCode: string; dependencies: string[] }) => void;
  onBuildCustomBot?: (botId: string) => void;
  className?: string;
  theme?: 'default' | 'minimal' | 'modern' | 'dark';
  size?: 'sm' | 'md' | 'lg';
  enableCreation?: boolean;
  enableTesting?: boolean;
  enableAnalytics?: boolean;
  enableExport?: boolean;
  enableSharing?: boolean;
  enableTemplates?: boolean;
  enableCustomCreation?: boolean;
}

export default function GenericBotIntegration({
  bots = [],
  templates = [],
  currentUser,
  onCreateBot,
  onUpdateBot,
  onDeleteBot,
  onToggleBot,
  onExecuteCommand,
  onRunWorkflow,
  onTestBot,
  onExportBot,
  onImportBot,
  onShareBot,
  onCreateTemplate,
  onUseTemplate,
  onCreateCustomBot,
  onBuildCustomBot,
  className = '',
  theme = 'default',
  size = 'md',
  enableCreation = true,
  enableTesting = true,
  enableAnalytics = true,
  enableExport = true,
  enableSharing = true,
  enableTemplates = true,
  enableCustomCreation = true
}: GenericBotIntegrationProps) {
  const [activeTab, setActiveTab] = useState<'bots' | 'commands' | 'workflows' | 'analytics' | 'templates' | 'custom'>('bots');
  const [selectedBot, setSelectedBot] = useState<BotIntegration | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [showTestPanel, setShowTestPanel] = useState<string | null>(null);
  const [showAnalytics, setShowAnalytics] = useState(false);
  const [showTemplates, setShowTemplates] = useState(false);
  const [showCustomCreation, setShowCustomCreation] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<BotTemplate | null>(null);
  const [customBotConfig, setCustomBotConfig] = useState({
    name: '',
    description: '',
    sourceCode: '',
    dependencies: [] as string[]
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [testMessage, setTestMessage] = useState('');
  const [testResponse, setTestResponse] = useState<string | null>(null);
  // Enhanced functionality for missing features
  const handleCreateTemplate = (bot: BotIntegration) => {
    onCreateTemplate?.(bot);
  };

  const handleUseTemplate = (templateId: string) => {
    onUseTemplate?.(templateId);
  };

  const handleCreateCustomBot = () => {
    if (customBotConfig.name && customBotConfig.description && customBotConfig.sourceCode) {
      onCreateCustomBot?.(customBotConfig);
      setCustomBotConfig({ name: '', description: '', sourceCode: '', dependencies: [] });
      setShowCustomCreation(false);
    }
  };

  const handleBuildCustomBot = (botId: string) => {
    onBuildCustomBot?.(botId);
  };

  const handleAddDependency = () => {
    const dependency = prompt('Enter dependency name:');
    if (dependency && !customBotConfig.dependencies.includes(dependency)) {
      setCustomBotConfig(prev => ({
        ...prev,
        dependencies: [...prev.dependencies, dependency]
      }));
    }
  };

  const handleRemoveDependency = (index: number) => {
    setCustomBotConfig(prev => ({
      ...prev,
      dependencies: prev.dependencies.filter((_, i) => i !== index)
    }));
  };

  const getBuildStatusColor = (status: string) => {
    switch (status) {
      case 'building': return 'text-blue-600 bg-blue-50';
      case 'success': return 'text-green-600 bg-green-50';
      case 'failed': return 'text-red-600 bg-red-50';
      default: return 'text-muted-foreground bg-muted';
    }
  };

  const getBuildStatusIcon = (status: string) => {
    switch (status) {
      case 'building': return <RefreshCw className="w-4 h-4 animate-spin" />;
      case 'success': return <CheckCircle className="w-4 h-4" />;
      case 'failed': return <AlertCircle className="w-4 h-4" />;
      default: return <Clock className="w-4 h-4" />;
    }
  };
  const [isTesting, setIsTesting] = useState(false);

  // Create bot form state
  const [newBot, setNewBot] = useState({
    name: '',
    description: '',
    type: 'ai-assistant' as const,
    capabilities: [] as string[],
    settings: {
      language: 'en',
      personality: 'professional' as const,
      responseDelay: 1000,
      maxResponseLength: 500,
      enableLearning: true,
      enableAnalytics: true
    }
  });

  // Filter bots
  const filteredBots = bots.filter(bot => {
    if (searchQuery) {
      return bot.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
             bot.description.toLowerCase().includes(searchQuery.toLowerCase());
    }
    return true;
  }).filter(bot => {
    if (filterType !== 'all') {
      return bot.type === filterType;
    }
    return true;
  }).filter(bot => {
    if (filterStatus !== 'all') {
      return bot.status === filterStatus;
    }
    return true;
  });

  // Handle bot creation
  const handleCreateBot = () => {
    if (newBot.name.trim()) {
      onCreateBot?.({
        name: newBot.name,
        description: newBot.description,
        type: newBot.type,
        capabilities: newBot.capabilities,
        status: 'inactive',
        commands: [],
        workflows: [],
        settings: newBot.settings
      });
      
      // Reset form
      setNewBot({
        name: '',
        description: '',
        type: 'ai-assistant',
        capabilities: [],
        settings: {
          language: 'en',
          personality: 'professional',
          responseDelay: 1000,
          maxResponseLength: 500,
          enableLearning: true,
          enableAnalytics: true
        }
      });
      setShowCreateForm(false);
    }
  };

  // Handle bot testing
  const handleTestBot = async (botId: string) => {
    if (testMessage.trim()) {
      setIsTesting(true);
      try {
        const response = await onTestBot?.(botId, testMessage);
        setTestResponse(response || 'Test completed');
      } catch (error) {
        setTestResponse('Test failed: ' + error);
      } finally {
        setIsTesting(false);
      }
    }
  };

  // Get bot type icon
  const getBotTypeIcon = (type: string) => {
    switch (type) {
      case 'ai-assistant': return <Bot className="w-4 h-4" />;
      case 'automation': return <Zap className="w-4 h-4" />;
      case 'webhook': return <Link className="w-4 h-4" />;
      case 'api': return <Database className="w-4 h-4" />;
      case 'custom': return <Wrench className="w-4 h-4" />;
      default: return <Bot className="w-4 h-4" />;
    }
  };

  // Get bot type color
  const getBotTypeColor = (type: string) => {
    switch (type) {
      case 'ai-assistant': return 'bg-blue-500';
      case 'automation': return 'bg-green-500';
      case 'webhook': return 'bg-purple-500';
      case 'api': return 'bg-orange-500';
      case 'custom': return 'bg-muted/500';
      default: return 'bg-muted/500';
    }
  };

  // Get status color
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-500';
      case 'inactive': return 'bg-muted/500';
      case 'error': return 'bg-red-500';
      case 'maintenance': return 'bg-yellow-500';
      default: return 'bg-muted/500';
    }
  };

  // Format time ago
  const formatTimeAgo = (date: Date) => {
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

  const themeClasses = {
    default: 'bg-card border border-border shadow-soft',
    minimal: 'bg-transparent border-0',
    modern: 'bg-card/80 backdrop-blur-sm border border-border/50 shadow-medium',
    dark: 'bg-card border border-border shadow-soft'
  };

  const sizeClasses = {
    sm: 'h-96',
    md: 'h-[600px]',
    lg: 'h-[800px]'
  };

  return (
    <div className={cn(
      'flex flex-col',
      themeClasses[theme],
      sizeClasses[size],
      className
    )}>
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-border">
        <div className="flex items-center space-x-3">
          <Bot className="w-5 h-5" />
          <div>
            <h3 className="font-medium">Bot Integration</h3>
            <p className="text-sm text-muted-foreground">{filteredBots.length} bots</p>
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          {enableAnalytics && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => setShowAnalytics(!showAnalytics)}
            >
              <BarChart3 className="w-4 h-4" />
            </Button>
          )}
          
          {enableCreation && (
            <Button
              size="sm"
              onClick={() => setShowCreateForm(!showCreateForm)}
            >
              <Plus className="w-4 h-4" />
            </Button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center border-b border-border">
        <button
          onClick={() => setActiveTab('bots')}
          className={cn(
            'px-4 py-2 text-sm font-medium border-b-2 transition-colors',
            activeTab === 'bots' 
              ? 'border-blue-500 text-blue-600' 
              : 'border-transparent text-muted-foreground hover:text-gray-700'
          )}
        >
          Bots ({bots.length})
        </button>
        <button
          onClick={() => setActiveTab('commands')}
          className={cn(
            'px-4 py-2 text-sm font-medium border-b-2 transition-colors',
            activeTab === 'commands' 
              ? 'border-blue-500 text-blue-600' 
              : 'border-transparent text-muted-foreground hover:text-gray-700'
          )}
        >
          Commands ({bots.reduce((sum, bot) => sum + (bot.commands?.length || 0), 0)})
        </button>
        <button
          onClick={() => setActiveTab('workflows')}
          className={cn(
            'px-4 py-2 text-sm font-medium border-b-2 transition-colors',
            activeTab === 'workflows' 
              ? 'border-blue-500 text-blue-600' 
              : 'border-transparent text-muted-foreground hover:text-gray-700'
          )}
        >
          Workflows ({bots.reduce((sum, bot) => sum + (bot.workflows?.length || 0), 0)})
        </button>
        <button
          onClick={() => setActiveTab('analytics')}
          className={cn(
            'px-4 py-2 text-sm font-medium border-b-2 transition-colors',
            activeTab === 'analytics' 
              ? 'border-blue-500 text-blue-600' 
              : 'border-transparent text-muted-foreground hover:text-gray-700'
          )}
        >
          Analytics
        </button>
        {enableTemplates && (
          <button
            onClick={() => setActiveTab('templates')}
            className={cn(
              'px-4 py-2 text-sm font-medium border-b-2 transition-colors',
              activeTab === 'templates' 
                ? 'border-blue-500 text-blue-600' 
                : 'border-transparent text-muted-foreground hover:text-gray-700'
            )}
          >
            <FileText className="w-4 h-4 mr-1 inline" />
            Templates ({templates.length})
          </button>
        )}
        {enableCustomCreation && (
          <button
            onClick={() => setActiveTab('custom')}
            className={cn(
              'px-4 py-2 text-sm font-medium border-b-2 transition-colors',
              activeTab === 'custom' 
                ? 'border-blue-500 text-blue-600' 
                : 'border-transparent text-muted-foreground hover:text-gray-700'
            )}
          >
            <Wrench className="w-4 h-4 mr-1 inline" />
            Custom Creation
          </button>
        )}
      </div>

      {/* Search and Filters */}
      <div className="p-4 border-b border-border">
        <div className="flex items-center space-x-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              placeholder="Search bots..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded text-sm"
          >
            <option value="all">All Types</option>
            <option value="ai-assistant">AI Assistant</option>
            <option value="automation">Automation</option>
            <option value="webhook">Webhook</option>
            <option value="api">API</option>
            <option value="custom">Custom</option>
          </select>
          
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded text-sm"
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="error">Error</option>
            <option value="maintenance">Maintenance</option>
          </select>
        </div>
      </div>

      {/* Create Bot Form */}
      {showCreateForm && (
        <div className="p-4 border-b border-border bg-muted/50">
          <h4 className="font-medium mb-4">Create New Bot</h4>
          
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium mb-1 block">Name</label>
                <Input
                  value={newBot.name}
                  onChange={(e) => setNewBot(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="Enter bot name..."
                />
              </div>
              
              <div>
                <label className="text-sm font-medium mb-1 block">Type</label>
                <select
                  value={newBot.type}
                  onChange={(e) => setNewBot(prev => ({ ...prev, type: e.target.value as any }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded text-sm"
                >
                  <option value="ai-assistant">AI Assistant</option>
                  <option value="automation">Automation</option>
                  <option value="webhook">Webhook</option>
                  <option value="api">API</option>
                  <option value="custom">Custom</option>
                </select>
              </div>
            </div>
            
            <div>
              <label className="text-sm font-medium mb-1 block">Description</label>
              <Input
                value={newBot.description}
                onChange={(e) => setNewBot(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Enter bot description..."
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium mb-1 block">Language</label>
                <select
                  value={newBot.settings.language}
                  onChange={(e) => setNewBot(prev => ({ 
                    ...prev, 
                    settings: { ...prev.settings, language: e.target.value }
                  }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded text-sm"
                >
                  <option value="en">English</option>
                  <option value="es">Spanish</option>
                  <option value="fr">French</option>
                  <option value="de">German</option>
                  <option value="zh">Chinese</option>
                </select>
              </div>
              
              <div>
                <label className="text-sm font-medium mb-1 block">Personality</label>
                <select
                  value={newBot.settings.personality}
                  onChange={(e) => setNewBot(prev => ({ 
                    ...prev, 
                    settings: { ...prev.settings, personality: e.target.value as any }
                  }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded text-sm"
                >
                  <option value="professional">Professional</option>
                  <option value="casual">Casual</option>
                  <option value="friendly">Friendly</option>
                  <option value="formal">Formal</option>
                </select>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <label className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={newBot.settings.enableLearning}
                  onChange={(e) => setNewBot(prev => ({ 
                    ...prev, 
                    settings: { ...prev.settings, enableLearning: e.target.checked }
                  }))}
                  className="rounded"
                />
                <span className="text-sm">Enable Learning</span>
              </label>
              
              <label className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={newBot.settings.enableAnalytics}
                  onChange={(e) => setNewBot(prev => ({ 
                    ...prev, 
                    settings: { ...prev.settings, enableAnalytics: e.target.checked }
                  }))}
                  className="rounded"
                />
                <span className="text-sm">Enable Analytics</span>
              </label>
            </div>
            
            <div className="flex items-center justify-end space-x-2">
              <Button
                variant="outline"
                onClick={() => setShowCreateForm(false)}
              >
                Cancel
              </Button>
              <Button onClick={handleCreateBot}>
                Create Bot
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto">
        {activeTab === 'bots' && (
          <div className="p-4 space-y-4">
            {filteredBots.length === 0 ? (
              <div className="flex items-center justify-center h-full text-muted-foreground">
                <div className="text-center">
                  <Bot className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No bots found</p>
                  <p className="text-sm">Create a new bot to get started</p>
                </div>
              </div>
            ) : (
              filteredBots.map((bot) => (
                <Card key={bot.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center space-x-3">
                        <div className={cn(
                          'w-10 h-10 rounded-full flex items-center justify-center text-white',
                          getBotTypeColor(bot.type)
                        )}>
                          {getBotTypeIcon(bot.type)}
                        </div>
                        
                        <div>
                          <h4 className="font-medium">{bot.name}</h4>
                          <p className="text-sm text-gray-600">{bot.description}</p>
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        <Badge 
                          variant="secondary" 
                          className={cn('text-xs', getStatusColor(bot.status))}
                        >
                          {bot.status}
                        </Badge>
                        
                        <Button
                          size="sm"
                          variant={bot.status === 'active' ? 'destructive' : 'default'}
                          onClick={() => onToggleBot?.(bot.id, bot.status !== 'active')}
                        >
                          {bot.status === 'active' ? 'Deactivate' : 'Activate'}
                        </Button>
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between text-sm text-muted-foreground mb-3">
                      <div className="flex items-center space-x-4">
                        <span>{bot.commands?.length || 0} commands</span>
                        <span>{bot.workflows?.length || 0} workflows</span>
                        <span>{bot.metrics.totalInteractions} interactions</span>
                      </div>
                      
                      <span>Updated {formatTimeAgo(bot.updatedAt)}</span>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      {enableTesting && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setShowTestPanel(bot.id)}
                        >
                          <Play className="w-4 h-4 mr-1" />
                          Test
                        </Button>
                      )}
                      
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setSelectedBot(bot)}
                      >
                        <Settings className="w-4 h-4 mr-1" />
                        Configure
                      </Button>
                      
                      {enableExport && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => onExportBot?.(bot.id)}
                        >
                          <Download className="w-4 h-4 mr-1" />
                          Export
                        </Button>
                      )}
                      
                      {enableSharing && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => onShareBot?.(bot.id)}
                        >
                          <Share2 className="w-4 h-4 mr-1" />
                          Share
                        </Button>
                      )}
                      
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => onDeleteBot?.(bot.id)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        )}

        {activeTab === 'commands' && (
          <div className="p-4 space-y-4">
            {bots.flatMap(bot => bot.commands || []).length === 0 ? (
              <div className="flex items-center justify-center h-full text-muted-foreground">
                <div className="text-center">
                  <MessageCircle className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No commands found</p>
                  <p className="text-sm">Create commands for your bots</p>
                </div>
              </div>
            ) : (
              bots.flatMap(bot => 
                (bot.commands || []).map(command => ({ ...command, botName: bot.name, botId: bot.id }))
              ).map((command) => (
                <Card key={command.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h4 className="font-medium">{command.name}</h4>
                        <p className="text-sm text-gray-600">{command.description}</p>
                        <p className="text-xs text-muted-foreground mt-1">Bot: {command.botName}</p>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        <Badge variant="secondary" className="text-xs">
                          {command.trigger}
                        </Badge>
                        <Badge 
                          variant={command.isActive ? "default" : "secondary"}
                          className="text-xs"
                        >
                          {command.isActive ? 'Active' : 'Inactive'}
                        </Badge>
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between text-sm text-muted-foreground mb-3">
                      <span>{command.usage} uses</span>
                      {command.lastUsed && (
                        <span>Last used {formatTimeAgo(command.lastUsed)}</span>
                      )}
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => onExecuteCommand?.(command.botId, command.id, {})}
                      >
                        <Play className="w-4 h-4 mr-1" />
                        Execute
                      </Button>
                      
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setSelectedBot(bots.find(b => b.id === command.botId) || null)}
                      >
                        <Settings className="w-4 h-4 mr-1" />
                        Configure
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        )}

        {activeTab === 'workflows' && (
          <div className="p-4 space-y-4">
            {bots.flatMap(bot => bot.workflows || []).length === 0 ? (
              <div className="flex items-center justify-center h-full text-muted-foreground">
                <div className="text-center">
                  <Zap className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No workflows found</p>
                  <p className="text-sm">Create workflows for your bots</p>
                </div>
              </div>
            ) : (
              bots.flatMap(bot => 
                (bot.workflows || []).map(workflow => ({ ...workflow, botName: bot.name, botId: bot.id }))
              ).map((workflow) => (
                <Card key={workflow.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h4 className="font-medium">{workflow.name}</h4>
                        <p className="text-sm text-gray-600">{workflow.description}</p>
                        <p className="text-xs text-muted-foreground mt-1">Bot: {workflow.botName}</p>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        <Badge variant="secondary" className="text-xs">
                          {workflow.trigger.type}
                        </Badge>
                        <Badge 
                          variant={workflow.isActive ? "default" : "secondary"}
                          className="text-xs"
                        >
                          {workflow.isActive ? 'Active' : 'Inactive'}
                        </Badge>
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between text-sm text-muted-foreground mb-3">
                      <span>{workflow.executions} executions</span>
                      {workflow.lastExecuted && (
                        <span>Last executed {formatTimeAgo(workflow.lastExecuted)}</span>
                      )}
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => onRunWorkflow?.(workflow.botId, workflow.id)}
                      >
                        <Play className="w-4 h-4 mr-1" />
                        Run
                      </Button>
                      
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setSelectedBot(bots.find(b => b.id === workflow.botId) || null)}
                      >
                        <Settings className="w-4 h-4 mr-1" />
                        Configure
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        )}

        {activeTab === 'analytics' && (
          <div className="p-4 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <Card>
                <CardContent className="p-4 text-center">
                  <Bot className="w-8 h-8 mx-auto mb-2 text-blue-500" />
                  <h3 className="text-2xl font-bold">{bots.length}</h3>
                  <p className="text-sm text-gray-600">Total Bots</p>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-4 text-center">
                  <MessageCircle className="w-8 h-8 mx-auto mb-2 text-green-500" />
                  <h3 className="text-2xl font-bold">
                    {bots.reduce((sum, bot) => sum + (bot.commands?.length || 0), 0)}
                  </h3>
                  <p className="text-sm text-gray-600">Total Commands</p>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-4 text-center">
                  <Zap className="w-8 h-8 mx-auto mb-2 text-purple-500" />
                  <h3 className="text-2xl font-bold">
                    {bots.reduce((sum, bot) => sum + (bot.workflows?.length || 0), 0)}
                  </h3>
                  <p className="text-sm text-gray-600">Total Workflows</p>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-4 text-center">
                  <Activity className="w-8 h-8 mx-auto mb-2 text-orange-500" />
                  <h3 className="text-2xl font-bold">
                    {bots.reduce((sum, bot) => sum + bot.metrics.totalInteractions, 0)}
                  </h3>
                  <p className="text-sm text-gray-600">Total Interactions</p>
                </CardContent>
              </Card>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <Card>
                <CardHeader>
                  <CardTitle>Bot Types</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {Array.from(new Set(bots.map(b => b.type))).map(type => {
                      const count = bots.filter(b => b.type === type).length;
                      return (
                        <div key={type} className="flex items-center justify-between">
                          <span className="text-sm capitalize">{type.replace('-', ' ')}</span>
                          <Badge variant="outline">{count}</Badge>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader>
                  <CardTitle>Bot Status</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {['active', 'inactive', 'error', 'maintenance'].map(status => {
                      const count = bots.filter(b => b.status === status).length;
                      return (
                        <div key={status} className="flex items-center justify-between">
                          <span className="text-sm capitalize">{status}</span>
                          <Badge variant="outline">{count}</Badge>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        )}

        {/* Templates Tab */}
        {activeTab === 'templates' && (
          <div className="p-4 space-y-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">Bot Templates</h3>
              <Button
                size="sm"
                onClick={() => setShowTemplates(true)}
              >
                <Plus className="w-4 h-4 mr-2" />
                Browse Templates
              </Button>
            </div>
            
            {templates.length === 0 ? (
              <div className="flex items-center justify-center h-full text-muted-foreground">
                <div className="text-center">
                  <FileText className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No templates available</p>
                  <p className="text-sm">Browse the template library to get started</p>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {templates.map((template) => (
                  <Card key={template.id} className="hover:shadow-md transition-shadow">
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <h4 className="font-medium">{template.name}</h4>
                          <p className="text-sm text-muted-foreground">{template.description}</p>
                        </div>
                        {template.isOfficial && (
                          <Badge variant="secondary" className="text-xs">
                            <Star className="w-3 h-3 mr-1" />
                            Official
                          </Badge>
                        )}
                      </div>
                      
                      <div className="space-y-2 mb-4">
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-muted-foreground">Category</span>
                          <Badge variant="outline" className="text-xs">
                            {template.category.replace('-', ' ')}
                          </Badge>
                        </div>
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-muted-foreground">Rating</span>
                          <div className="flex items-center space-x-1">
                            <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                            <span className="text-xs">{template.rating.toFixed(1)}</span>
                          </div>
                        </div>
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-muted-foreground">Usage</span>
                          <span className="text-xs">{template.usage} times</span>
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        <Button
                          size="sm"
                          onClick={() => handleUseTemplate(template.id)}
                          className="flex-1"
                        >
                          <Download className="w-4 h-4 mr-2" />
                          Use Template
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setSelectedTemplate(template)}
                        >
                          <Eye className="w-4 h-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Custom Creation Tab */}
        {activeTab === 'custom' && (
          <div className="p-4 space-y-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">Custom Bot Creation</h3>
              <Button
                size="sm"
                onClick={() => setShowCustomCreation(true)}
              >
                <Plus className="w-4 h-4 mr-2" />
                Create Custom Bot
              </Button>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <Card>
                <CardHeader>
                  <CardTitle>Custom Bots</CardTitle>
                </CardHeader>
                <CardContent>
                  {bots.filter(bot => bot.customCreation?.isCustom).length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      <Wrench className="w-12 h-12 mx-auto mb-4 opacity-50" />
                      <p>No custom bots created</p>
                      <p className="text-sm">Create your first custom bot</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {bots.filter(bot => bot.customCreation?.isCustom).map((bot) => (
                        <div key={bot.id} className="flex items-center justify-between p-3 border border-border rounded">
                          <div>
                            <h4 className="font-medium">{bot.name}</h4>
                            <p className="text-sm text-muted-foreground">
                              Created by {bot.customCreation?.creatorName}
                            </p>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Badge className={cn("text-xs", getBuildStatusColor(bot.customCreation?.buildStatus || 'success'))}>
                              {getBuildStatusIcon(bot.customCreation?.buildStatus || 'success')}
                              <span className="ml-1">{bot.customCreation?.buildStatus || 'success'}</span>
                            </Badge>
                            {bot.customCreation?.buildStatus === 'failed' && (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleBuildCustomBot(bot.id)}
                              >
                                <RefreshCw className="w-4 h-4" />
                              </Button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader>
                  <CardTitle>Quick Start</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <h4 className="font-medium">1. Choose Template</h4>
                      <p className="text-sm text-muted-foreground">
                        Start with a pre-built template or create from scratch
                      </p>
                    </div>
                    <div className="space-y-2">
                      <h4 className="font-medium">2. Write Code</h4>
                      <p className="text-sm text-muted-foreground">
                        Use JavaScript/TypeScript to define bot behavior
                      </p>
                    </div>
                    <div className="space-y-2">
                      <h4 className="font-medium">3. Add Dependencies</h4>
                      <p className="text-sm text-muted-foreground">
                        Include any required npm packages
                      </p>
                    </div>
                    <div className="space-y-2">
                      <h4 className="font-medium">4. Build & Deploy</h4>
                      <p className="text-sm text-muted-foreground">
                        Automatically build and deploy your custom bot
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        )}
      </div>

      {/* Test Panel */}
      {showTestPanel && (
        <div className="absolute top-16 right-4 w-96 bg-card border border-border rounded-lg shadow-large z-50">
          <div className="p-4 border-b border-border">
            <div className="flex items-center justify-between">
              <h4 className="font-medium">Test Bot</h4>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setShowTestPanel(null)}
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
          </div>
          <div className="p-4 space-y-4">
            <div>
              <label className="text-sm font-medium mb-1 block">Test Message</label>
              <Input
                value={testMessage}
                onChange={(e) => setTestMessage(e.target.value)}
                placeholder="Enter test message..."
              />
            </div>
            
            <Button
              onClick={() => handleTestBot(showTestPanel)}
              disabled={!testMessage.trim() || isTesting}
              className="w-full"
            >
              {isTesting ? 'Testing...' : 'Send Test'}
            </Button>
            
            {testResponse && (
              <div className="p-3 bg-muted/50 rounded border">
                <p className="text-sm font-medium mb-1">Response:</p>
                <p className="text-sm text-gray-600">{testResponse}</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Analytics Panel */}
      {showAnalytics && (
        <div className="absolute top-16 right-4 w-80 bg-card border border-border rounded-lg shadow-large z-50">
          <div className="p-4 border-b border-border">
            <h4 className="font-medium">Bot Analytics</h4>
          </div>
          <div className="p-4 space-y-4">
            <div>
              <h5 className="text-sm font-medium mb-2">Performance</h5>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm">Success Rate</span>
                  <Badge variant="secondary">
                    {Math.round(
                      (bots.reduce((sum, bot) => sum + bot.metrics.successfulInteractions, 0) /
                       bots.reduce((sum, bot) => sum + bot.metrics.totalInteractions, 0)) * 100
                    )}%
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Avg Response Time</span>
                  <Badge variant="secondary">
                    {Math.round(
                      bots.reduce((sum, bot) => sum + bot.metrics.averageResponseTime, 0) / bots.length
                    )}ms
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">User Satisfaction</span>
                  <Badge variant="secondary">
                    {Math.round(
                      bots.reduce((sum, bot) => sum + bot.metrics.userSatisfaction, 0) / bots.length
                    )}%
                  </Badge>
                </div>
              </div>
            </div>
            
            <div>
              <h5 className="text-sm font-medium mb-2">Top Performing Bots</h5>
              <div className="space-y-1">
                {bots
                  .sort((a, b) => b.metrics.totalInteractions - a.metrics.totalInteractions)
                  .slice(0, 5)
                  .map((bot) => (
                    <div key={bot.id} className="flex items-center justify-between">
                      <span className="text-sm">{bot.name}</span>
                      <Badge variant="outline">{bot.metrics.totalInteractions}</Badge>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Templates Modal */}
      {showTemplates && (
        <div className="absolute top-16 right-4 w-96 bg-card border border-border rounded-lg shadow-large z-50">
          <div className="p-4 border-b border-border">
            <div className="flex items-center justify-between">
              <h4 className="font-semibold text-card-foreground">Template Library</h4>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setShowTemplates(false)}
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
          </div>
          <div className="max-h-96 overflow-y-auto">
            {templates.map((template) => (
              <div key={template.id} className="p-3 border-b border-border">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <h5 className="font-medium text-card-foreground">{template.name}</h5>
                    <p className="text-sm text-muted-foreground">{template.description}</p>
                  </div>
                  {template.isOfficial && (
                    <Badge variant="secondary" className="text-xs">
                      <Star className="w-3 h-3 mr-1" />
                      Official
                    </Badge>
                  )}
                </div>
                
                <div className="flex items-center justify-between text-xs text-muted-foreground mb-2">
                  <span>Category: {template.category.replace('-', ' ')}</span>
                  <div className="flex items-center space-x-1">
                    <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                    <span>{template.rating.toFixed(1)}</span>
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  <Button
                    size="sm"
                    onClick={() => handleUseTemplate(template.id)}
                    className="flex-1"
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Use Template
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setSelectedTemplate(template)}
                  >
                    <Eye className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Custom Creation Modal */}
      {showCustomCreation && (
        <div className="absolute top-16 right-4 w-96 bg-card border border-border rounded-lg shadow-large z-50">
          <div className="p-4 border-b border-border">
            <div className="flex items-center justify-between">
              <h4 className="font-semibold text-card-foreground">Create Custom Bot</h4>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setShowCustomCreation(false)}
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
          </div>
          <div className="p-4 space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2 text-card-foreground">Bot Name</label>
              <Input
                placeholder="Enter bot name"
                value={customBotConfig.name}
                onChange={(e) => setCustomBotConfig(prev => ({ ...prev, name: e.target.value }))}
                className="text-sm"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-2 text-card-foreground">Description</label>
              <Input
                placeholder="Enter bot description"
                value={customBotConfig.description}
                onChange={(e) => setCustomBotConfig(prev => ({ ...prev, description: e.target.value }))}
                className="text-sm"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-2 text-card-foreground">Source Code</label>
              <textarea
                placeholder="// Enter your bot code here&#10;class CustomBot {&#10;  constructor() {&#10;    this.name = 'My Custom Bot';&#10;  }&#10;  &#10;  async handleMessage(message) {&#10;    return 'Hello from custom bot!';&#10;  }&#10;}"
                value={customBotConfig.sourceCode}
                onChange={(e) => setCustomBotConfig(prev => ({ ...prev, sourceCode: e.target.value }))}
                className="w-full h-32 px-3 py-2 border border-input bg-background rounded text-sm text-card-foreground font-mono"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-2 text-card-foreground">Dependencies</label>
              <div className="space-y-2">
                {customBotConfig.dependencies.map((dep, index) => (
                  <div key={index} className="flex items-center space-x-2">
                    <Input
                      value={dep}
                      readOnly
                      className="text-sm"
                    />
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleRemoveDependency(index)}
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
                <Button
                  size="sm"
                  variant="outline"
                  onClick={handleAddDependency}
                  className="w-full"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add Dependency
                </Button>
              </div>
            </div>
            
            <div className="flex items-center space-x-2">
              <Button
                size="sm"
                onClick={handleCreateCustomBot}
                className="flex-1"
                disabled={!customBotConfig.name || !customBotConfig.description || !customBotConfig.sourceCode}
              >
                <Rocket className="w-4 h-4 mr-2" />
                Create Bot
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => setShowCustomCreation(false)}
              >
                Cancel
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
