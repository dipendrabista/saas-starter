/**
 * Polls & Surveys System UI Component
 * 
 * Interactive polls, surveys, and voting system
 */

'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { Badge } from '@/components/common/Badge';
import { Input } from '@/components/common/Input';
import { 
  BarChart3, 
  PieChart, 
  TrendingUp, 
  Users, 
  Clock, 
  CheckCircle, 
  Circle, 
  Plus, 
  Minus, 
  Edit, 
  Trash2, 
  Share2, 
  Download, 
  Settings, 
  Eye, 
  EyeOff, 
  Lock, 
  Unlock, 
  Calendar, 
  Timer, 
  Vote, 
  MessageSquare, 
  Star, 
  Heart, 
  ThumbsUp, 
  ThumbsDown,
  AlertCircle,
  Info,
  Check,
  X,
  MoreHorizontal,
  Copy,
  ExternalLink,
  Filter,
  Search,
  ArrowUp,
  ArrowDown,
  File,
  Archive,
  Shield,
  UserCheck,
  UserX
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface PollOption {
  id: string;
  text: string;
  votes: number;
  voters: string[];
  color?: string;
  image?: string;
}

interface Poll {
  id: string;
  title: string;
  description?: string;
  type: 'single' | 'multiple' | 'rating' | 'ranking' | 'survey';
  options: PollOption[];
  creatorId: string;
  creatorName: string;
  creatorAvatar?: string;
  createdAt: Date;
  expiresAt?: Date;
  isActive: boolean;
  isAnonymous: boolean;
  allowComments: boolean;
  allowMultipleVotes: boolean;
  maxSelections?: number;
  totalVotes: number;
  totalVoters: number;
  category?: string;
  tags?: string[];
  isPublic: boolean;
  roomId?: string;
  roomName?: string;
  // Enhanced features
  analytics?: {
    views: number;
    completionRate: number;
    averageTime: number;
    demographics?: {
      ageGroups: Record<string, number>;
      locations: Record<string, number>;
      devices: Record<string, number>;
    };
    trends?: {
      hourly: Record<string, number>;
      daily: Record<string, number>;
    };
  };
  management?: {
    isTemplate: boolean;
    templateId?: string;
    version: number;
    lastModified: Date;
    modifiedBy: string;
    approvalStatus: 'draft' | 'pending' | 'approved' | 'rejected';
    approverId?: string;
    approverName?: string;
    approvedAt?: Date;
  };
  exportSettings?: {
    formats: ('csv' | 'json' | 'pdf' | 'xlsx')[];
    includeComments: boolean;
    includeDemographics: boolean;
    includeAnalytics: boolean;
  };
}

interface PollResponse {
  pollId: string;
  userId: string;
  userName: string;
  selections: string[];
  timestamp: Date;
  comment?: string;
}

interface GenericPollsSurveysProps {
  polls: Poll[];
  responses: PollResponse[];
  currentUser: { id: string; name: string; avatar?: string };
  onCreatePoll?: (poll: Omit<Poll, 'id' | 'createdAt' | 'totalVotes' | 'totalVoters'>) => void;
  onVote?: (pollId: string, selections: string[], comment?: string) => void;
  onUpdatePoll?: (pollId: string, updates: Partial<Poll>) => void;
  onDeletePoll?: (pollId: string) => void;
  onClosePoll?: (pollId: string) => void;
  onExportResults?: (pollId: string) => void;
  onSharePoll?: (pollId: string) => void;
  onViewAnalytics?: (pollId: string) => void;
  onManagePoll?: (pollId: string) => void;
  onCreateTemplate?: (poll: Poll) => void;
  onUseTemplate?: (templateId: string) => void;
  onApprovePoll?: (pollId: string) => void;
  onRejectPoll?: (pollId: string, reason: string) => void;
  className?: string;
  theme?: 'default' | 'minimal' | 'modern' | 'dark';
  size?: 'sm' | 'md' | 'lg';
  enableCreation?: boolean;
  enableVoting?: boolean;
  enableComments?: boolean;
  enableAnalytics?: boolean;
  enableExport?: boolean;
  enableSharing?: boolean;
  enableManagement?: boolean;
  enableTemplates?: boolean;
  enableApproval?: boolean;
}

export default function GenericPollsSurveys({
  polls,
  responses,
  currentUser,
  onCreatePoll,
  onVote,
  onUpdatePoll,
  onDeletePoll,
  onClosePoll,
  onExportResults,
  onSharePoll,
  onViewAnalytics,
  onManagePoll,
  onCreateTemplate,
  onUseTemplate,
  onApprovePoll,
  onRejectPoll,
  className = '',
  theme = 'default',
  size = 'md',
  enableCreation = true,
  enableVoting = true,
  enableComments = true,
  enableAnalytics = true,
  enableExport = true,
  enableSharing = true,
  enableManagement = true,
  enableTemplates = true,
  enableApproval = true
}: GenericPollsSurveysProps) {
  const [activeTab, setActiveTab] = useState<'active' | 'closed' | 'my-polls' | 'templates' | 'management'>('active');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [selectedPoll, setSelectedPoll] = useState<Poll | null>(null);
  const [showAnalytics, setShowAnalytics] = useState(false);
  const [showManagement, setShowManagement] = useState(false);
  const [showTemplates, setShowTemplates] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'most-votes' | 'least-votes'>('newest');
  const [exportFormat, setExportFormat] = useState<'csv' | 'json' | 'pdf' | 'xlsx'>('csv');
  const [approvalReason, setApprovalReason] = useState('');
  
  // Create poll form state
  const [newPoll, setNewPoll] = useState({
    title: '',
    description: '',
    type: 'single' as const,
    options: [{ id: '1', text: '', votes: 0, voters: [] }, { id: '2', text: '', votes: 0, voters: [] }],
    isAnonymous: false,
    allowComments: true,
    allowMultipleVotes: false,
    maxSelections: 1,
    expiresAt: '',
    category: '',
    tags: [] as string[],
    isPublic: true
  });

  // Filter and sort polls
  const filteredPolls = polls
    .filter(poll => {
      if (activeTab === 'active') return poll.isActive;
      if (activeTab === 'closed') return !poll.isActive;
      if (activeTab === 'my-polls') return poll.creatorId === currentUser.id;
      return true;
    })
    .filter(poll => {
      if (searchQuery) {
        return poll.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
               poll.description?.toLowerCase().includes(searchQuery.toLowerCase());
      }
      return true;
    })
    .filter(poll => {
      if (filterCategory !== 'all') {
        return poll.category === filterCategory;
      }
      return true;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'newest': return b.createdAt.getTime() - a.createdAt.getTime();
        case 'oldest': return a.createdAt.getTime() - b.createdAt.getTime();
        case 'most-votes': return b.totalVotes - a.totalVotes;
        case 'least-votes': return a.totalVotes - b.totalVotes;
        default: return 0;
      }
    });

  // Handle poll creation
  const handleCreatePoll = () => {
    if (newPoll.title.trim() && newPoll.options.every(opt => opt.text.trim())) {
      onCreatePoll?.({
        title: newPoll.title,
        description: newPoll.description,
        type: newPoll.type,
        options: newPoll.options.filter(opt => opt.text.trim()),
        creatorId: currentUser.id,
        creatorName: currentUser.name,
        creatorAvatar: currentUser.avatar,
        isActive: true,
        isAnonymous: newPoll.isAnonymous,
        allowComments: newPoll.allowComments,
        allowMultipleVotes: newPoll.allowMultipleVotes,
        maxSelections: newPoll.maxSelections,
        expiresAt: newPoll.expiresAt ? new Date(newPoll.expiresAt) : undefined,
        category: newPoll.category,
        tags: newPoll.tags,
        isPublic: newPoll.isPublic
      });
      
      // Reset form
      setNewPoll({
        title: '',
        description: '',
        type: 'single',
        options: [{ id: '1', text: '', votes: 0, voters: [] }, { id: '2', text: '', votes: 0, voters: [] }],
        isAnonymous: false,
        allowComments: true,
        allowMultipleVotes: false,
        maxSelections: 1,
        expiresAt: '',
        category: '',
        tags: [],
        isPublic: true
      });
      setShowCreateForm(false);
    }
  };

  // Handle voting
  const handleVote = (pollId: string, selections: string[]) => {
    onVote?.(pollId, selections);
  };

  // Enhanced functionality for missing features
  const handleViewAnalytics = (poll: Poll) => {
    setSelectedPoll(poll);
    setShowAnalytics(true);
    onViewAnalytics?.(poll.id);
  };

  const handleManagePoll = (poll: Poll) => {
    setSelectedPoll(poll);
    setShowManagement(true);
    onManagePoll?.(poll.id);
  };

  const handleCreateTemplate = (poll: Poll) => {
    onCreateTemplate?.(poll);
  };

  const handleUseTemplate = (templateId: string) => {
    onUseTemplate?.(templateId);
  };

  const handleApprovePoll = (pollId: string) => {
    onApprovePoll?.(pollId);
    setShowManagement(false);
  };

  const handleRejectPoll = (pollId: string) => {
    if (approvalReason.trim()) {
      onRejectPoll?.(pollId, approvalReason);
      setApprovalReason('');
      setShowManagement(false);
    }
  };

  const handleExportPoll = (pollId: string) => {
    onExportResults?.(pollId);
  };

  const getApprovalStatusColor = (status?: string) => {
    switch (status) {
      case 'approved': return 'text-green-600 bg-green-50';
      case 'pending': return 'text-yellow-600 bg-yellow-50';
      case 'rejected': return 'text-red-600 bg-red-50';
      case 'draft': return 'text-gray-600 bg-gray-50';
      default: return 'text-muted-foreground bg-muted';
    }
  };

  const getAnalyticsIcon = (metric: string) => {
    switch (metric) {
      case 'views': return <Eye className="w-4 h-4" />;
      case 'completionRate': return <CheckCircle className="w-4 h-4" />;
      case 'averageTime': return <Clock className="w-4 h-4" />;
      default: return <BarChart3 className="w-4 h-4" />;
    }
  };

  // Add option to new poll
  const addOption = () => {
    setNewPoll(prev => ({
      ...prev,
      options: [...prev.options, { 
        id: Date.now().toString(), 
        text: '', 
        votes: 0, 
        voters: [] 
      }]
    }));
  };

  // Remove option from new poll
  const removeOption = (optionId: string) => {
    if (newPoll.options.length > 2) {
      setNewPoll(prev => ({
        ...prev,
        options: prev.options.filter(opt => opt.id !== optionId)
      }));
    }
  };

  // Update option text
  const updateOptionText = (optionId: string, text: string) => {
    setNewPoll(prev => ({
      ...prev,
      options: prev.options.map(opt => 
        opt.id === optionId ? { ...opt, text } : opt
      )
    }));
  };

  // Get poll type icon
  const getPollTypeIcon = (type: string) => {
    switch (type) {
      case 'single': return <Circle className="w-4 h-4" />;
      case 'multiple': return <CheckCircle className="w-4 h-4" />;
      case 'rating': return <Star className="w-4 h-4" />;
      case 'ranking': return <TrendingUp className="w-4 h-4" />;
      default: return <Circle className="w-4 h-4" />;
    }
  };

  // Get poll type color
  const getPollTypeColor = (type: string) => {
    switch (type) {
      case 'single': return 'bg-blue-500';
      case 'multiple': return 'bg-green-500';
      case 'rating': return 'bg-yellow-500';
      case 'ranking': return 'bg-purple-500';
      default: return 'bg-muted/500';
    }
  };

  // Format time remaining
  const getTimeRemaining = (expiresAt: Date) => {
    const now = new Date();
    const diff = expiresAt.getTime() - now.getTime();
    
    if (diff <= 0) return 'Expired';
    
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    
    if (days > 0) return `${days}d ${hours}h left`;
    if (hours > 0) return `${hours}h ${minutes}m left`;
    return `${minutes}m left`;
  };

  // Calculate percentage
  const getPercentage = (votes: number, total: number) => {
    return total > 0 ? Math.round((votes / total) * 100) : 0;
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
          <BarChart3 className="w-5 h-5 text-primary" />
          <div>
            <h3 className="font-semibold text-card-foreground">Polls & Surveys</h3>
            <p className="text-sm text-muted-foreground">{filteredPolls.length} polls</p>
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          {enableAnalytics && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => setShowAnalytics(!showAnalytics)}
            >
              <PieChart className="w-4 h-4" />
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
          onClick={() => setActiveTab('active')}
          className={cn(
            'px-4 py-2 text-sm font-medium border-b-2 transition-colors',
            activeTab === 'active' 
              ? 'border-blue-500 text-blue-600' 
              : 'border-transparent text-muted-foreground hover:text-card-foreground'
          )}
        >
          Active ({polls.filter(p => p.isActive).length})
        </button>
        <button
          onClick={() => setActiveTab('closed')}
          className={cn(
            'px-4 py-2 text-sm font-medium border-b-2 transition-colors',
            activeTab === 'closed' 
              ? 'border-blue-500 text-blue-600' 
              : 'border-transparent text-muted-foreground hover:text-card-foreground'
          )}
        >
          Closed ({polls.filter(p => !p.isActive).length})
        </button>
        <button
          onClick={() => setActiveTab('my-polls')}
          className={cn(
            'px-4 py-2 text-sm font-medium border-b-2 transition-colors',
            activeTab === 'my-polls' 
              ? 'border-blue-500 text-blue-600' 
              : 'border-transparent text-muted-foreground hover:text-card-foreground'
          )}
        >
          My Polls ({polls.filter(p => p.creatorId === currentUser.id).length})
        </button>
        {enableTemplates && (
          <button
            onClick={() => setActiveTab('templates')}
            className={cn(
              'px-4 py-2 text-sm font-medium border-b-2 transition-colors',
              activeTab === 'templates' 
                ? 'border-blue-500 text-blue-600' 
                : 'border-transparent text-muted-foreground hover:text-card-foreground'
            )}
          >
            <File className="w-4 h-4 mr-1 inline" />
            Templates ({polls.filter(p => p.management?.isTemplate).length})
          </button>
        )}
        {enableManagement && (
          <button
            onClick={() => setActiveTab('management')}
            className={cn(
              'px-4 py-2 text-sm font-medium border-b-2 transition-colors',
              activeTab === 'management' 
                ? 'border-blue-500 text-blue-600' 
                : 'border-transparent text-muted-foreground hover:text-card-foreground'
            )}
          >
            <Shield className="w-4 h-4 mr-1 inline" />
            Management ({polls.filter(p => p.management?.approvalStatus === 'pending').length})
          </button>
        )}
      </div>

      {/* Search and Filters */}
      <div className="p-4 border-b border-border">
        <div className="flex items-center space-x-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              placeholder="Search polls..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded text-sm"
          >
            <option value="all">All Categories</option>
            <option value="general">General</option>
            <option value="feedback">Feedback</option>
            <option value="decision">Decision</option>
            <option value="survey">Survey</option>
          </select>
          
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="px-3 py-2 border border-gray-300 rounded text-sm"
          >
            <option value="newest">Newest</option>
            <option value="oldest">Oldest</option>
            <option value="most-votes">Most Votes</option>
            <option value="least-votes">Least Votes</option>
          </select>
        </div>
      </div>

      {/* Create Poll Form */}
      {showCreateForm && (
        <div className="p-4 border-b border-border bg-muted/50">
          <h4 className="font-medium mb-4">Create New Poll</h4>
          
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-1 block">Title</label>
              <Input
                value={newPoll.title}
                onChange={(e) => setNewPoll(prev => ({ ...prev, title: e.target.value }))}
                placeholder="Enter poll title..."
              />
            </div>
            
            <div>
              <label className="text-sm font-medium mb-1 block">Description</label>
              <Input
                value={newPoll.description}
                onChange={(e) => setNewPoll(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Enter poll description..."
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium mb-1 block">Type</label>
                <select
                  value={newPoll.type}
                  onChange={(e) => setNewPoll(prev => ({ ...prev, type: e.target.value as any }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded text-sm"
                >
                  <option value="single">Single Choice</option>
                  <option value="multiple">Multiple Choice</option>
                  <option value="rating">Rating</option>
                  <option value="ranking">Ranking</option>
                </select>
              </div>
              
              <div>
                <label className="text-sm font-medium mb-1 block">Category</label>
                <Input
                  value={newPoll.category}
                  onChange={(e) => setNewPoll(prev => ({ ...prev, category: e.target.value }))}
                  placeholder="e.g., General, Feedback"
                />
              </div>
            </div>
            
            <div>
              <label className="text-sm font-medium mb-2 block">Options</label>
              <div className="space-y-2">
                {newPoll.options.map((option, index) => (
                  <div key={option.id} className="flex items-center space-x-2">
                    <Input
                      value={option.text}
                      onChange={(e) => updateOptionText(option.id, e.target.value)}
                      placeholder={`Option ${index + 1}`}
                      className="flex-1"
                    />
                    {newPoll.options.length > 2 && (
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => removeOption(option.id)}
                      >
                        <Minus className="w-4 h-4" />
                      </Button>
                    )}
                  </div>
                ))}
                <Button
                  size="sm"
                  variant="outline"
                  onClick={addOption}
                  className="flex items-center space-x-1"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Option</span>
                </Button>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium mb-1 block">Expires At</label>
                <Input
                  type="datetime-local"
                  value={newPoll.expiresAt}
                  onChange={(e) => setNewPoll(prev => ({ ...prev, expiresAt: e.target.value }))}
                />
              </div>
              
              <div>
                <label className="text-sm font-medium mb-1 block">Max Selections</label>
                <Input
                  type="number"
                  value={newPoll.maxSelections}
                  onChange={(e) => setNewPoll(prev => ({ ...prev, maxSelections: parseInt(e.target.value) }))}
                  min="1"
                  max="10"
                />
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <label className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={newPoll.isAnonymous}
                  onChange={(e) => setNewPoll(prev => ({ ...prev, isAnonymous: e.target.checked }))}
                  className="rounded"
                />
                <span className="text-sm">Anonymous voting</span>
              </label>
              
              <label className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={newPoll.allowComments}
                  onChange={(e) => setNewPoll(prev => ({ ...prev, allowComments: e.target.checked }))}
                  className="rounded"
                />
                <span className="text-sm">Allow comments</span>
              </label>
              
              <label className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={newPoll.isPublic}
                  onChange={(e) => setNewPoll(prev => ({ ...prev, isPublic: e.target.checked }))}
                  className="rounded"
                />
                <span className="text-sm">Public poll</span>
              </label>
            </div>
            
            <div className="flex items-center justify-end space-x-2">
              <Button
                variant="outline"
                onClick={() => setShowCreateForm(false)}
              >
                Cancel
              </Button>
              <Button onClick={handleCreatePoll}>
                Create Poll
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Polls List */}
      <div className="flex-1 overflow-y-auto">
        {filteredPolls.length === 0 ? (
          <div className="flex items-center justify-center h-full text-muted-foreground">
            <div className="text-center">
              <BarChart3 className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>No polls found</p>
              <p className="text-sm">Create a new poll to get started</p>
            </div>
          </div>
        ) : (
          <div className="space-y-4 p-4">
            {filteredPolls.map((poll) => (
              <Card key={poll.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        <div className={cn(
                          'w-6 h-6 rounded-full flex items-center justify-center text-white',
                          getPollTypeColor(poll.type)
                        )}>
                          {getPollTypeIcon(poll.type)}
                        </div>
                        <h4 className="font-medium">{poll.title}</h4>
                        <Badge variant="secondary" className="text-xs">
                          {poll.type}
                        </Badge>
                        {poll.expiresAt && (
                          <Badge 
                            variant={poll.expiresAt > new Date() ? "default" : "destructive"}
                            className="text-xs"
                          >
                            {getTimeRemaining(poll.expiresAt)}
                          </Badge>
                        )}
                      </div>
                      
                      {poll.description && (
                        <p className="text-sm text-gray-600 mb-3">{poll.description}</p>
                      )}
                      
                      <div className="flex items-center space-x-4 text-xs text-muted-foreground mb-3">
                        <span>By {poll.creatorName}</span>
                        <span>{poll.totalVotes} votes</span>
                        <span>{poll.totalVoters} voters</span>
                        {poll.category && <span>• {poll.category}</span>}
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-1">
                      {enableAnalytics && poll.analytics && (
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleViewAnalytics(poll)}
                        >
                          <BarChart3 className="w-4 h-4" />
                        </Button>
                      )}
                      
                      {enableManagement && (
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleManagePoll(poll)}
                        >
                          <Settings className="w-4 h-4" />
                        </Button>
                      )}
                      
                      {enableTemplates && (
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleCreateTemplate(poll)}
                        >
                          <File className="w-4 h-4" />
                        </Button>
                      )}
                      
                      {enableSharing && (
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => onSharePoll?.(poll.id)}
                        >
                          <Share2 className="w-4 h-4" />
                        </Button>
                      )}
                      
                      {enableExport && (
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => onExportResults?.(poll.id)}
                        >
                          <Download className="w-4 h-4" />
                        </Button>
                      )}
                      
                      {poll.creatorId === currentUser.id && (
                        <>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => onClosePoll?.(poll.id)}
                          >
                            <Lock className="w-4 h-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => onDeletePoll?.(poll.id)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </>
                      )}
                    </div>
                  </div>
                  
                  {/* Poll Options */}
                  <div className="space-y-2">
                    {poll.options.map((option) => (
                      <div key={option.id} className="relative">
                        <div className="flex items-center justify-between p-2 bg-muted/50 rounded">
                          <span className="text-sm">{option.text}</span>
                          <div className="flex items-center space-x-2">
                            <span className="text-xs text-muted-foreground">
                              {option.votes} votes ({getPercentage(option.votes, poll.totalVotes)}%)
                            </span>
                            {enableVoting && poll.isActive && (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleVote(poll.id, [option.id])}
                                className="text-xs"
                              >
                                Vote
                              </Button>
                            )}
                          </div>
                        </div>
                        
                        {/* Progress Bar */}
                        <div className="w-full h-1 bg-gray-200 rounded-full overflow-hidden mt-1">
                          <div 
                            className="h-full bg-blue-500 transition-all duration-300"
                            style={{ width: `${getPercentage(option.votes, poll.totalVotes)}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                  
                  {/* Comments Section */}
                  {enableComments && poll.allowComments && (
                    <div className="mt-3 pt-3 border-t border-border">
                      <div className="flex items-center space-x-2">
                        <MessageSquare className="w-4 h-4 text-gray-400" />
                        <span className="text-sm text-muted-foreground">Comments</span>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => setSelectedPoll(poll)}
                        >
                          View Comments
                        </Button>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Analytics Panel */}
      {showAnalytics && (
        <div className="absolute top-16 right-4 w-80 bg-card border border-border rounded-lg shadow-large z-50">
          <div className="p-4 border-b border-border">
            <h4 className="font-medium">Poll Analytics</h4>
          </div>
          <div className="p-4 space-y-4">
            <div>
              <h5 className="text-sm font-medium mb-2">Overall Stats</h5>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm">Total Polls</span>
                  <Badge variant="secondary">{polls.length}</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Active Polls</span>
                  <Badge variant="secondary">{polls.filter(p => p.isActive).length}</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Total Votes</span>
                  <Badge variant="secondary">{polls.reduce((sum, p) => sum + p.totalVotes, 0)}</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Total Voters</span>
                  <Badge variant="secondary">{polls.reduce((sum, p) => sum + p.totalVoters, 0)}</Badge>
                </div>
              </div>
            </div>
            
            <div>
              <h5 className="text-sm font-medium mb-2">Poll Types</h5>
              <div className="space-y-1">
                {['single', 'multiple', 'rating', 'ranking'].map(type => {
                  const count = polls.filter(p => p.type === type).length;
                  return (
                    <div key={type} className="flex items-center justify-between">
                      <span className="text-sm capitalize">{type}</span>
                      <Badge variant="outline">{count}</Badge>
                    </div>
                  );
                })}
              </div>
            </div>
            
            <div>
              <h5 className="text-sm font-medium mb-2">Top Categories</h5>
              <div className="space-y-1">
                {Array.from(new Set(polls.map(p => p.category).filter(Boolean))).slice(0, 5).map(category => {
                  const count = polls.filter(p => p.category === category).length;
                  return (
                    <div key={category} className="flex items-center justify-between">
                      <span className="text-sm">{category}</span>
                      <Badge variant="outline">{count}</Badge>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
      
      {/* Analytics Modal */}
      {showAnalytics && selectedPoll && (
        <div className="absolute top-16 right-4 w-96 bg-card border border-border rounded-lg shadow-large z-50">
          <div className="p-4 border-b border-border">
            <div className="flex items-center justify-between">
              <h4 className="font-semibold text-card-foreground">Poll Analytics</h4>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setShowAnalytics(false)}
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
          </div>
          <div className="p-4 space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-primary">{selectedPoll.analytics?.views || 0}</div>
                <div className="text-sm text-muted-foreground">Views</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-primary">
                  {selectedPoll.analytics?.completionRate ? `${Math.round(selectedPoll.analytics.completionRate)}%` : 'N/A'}
                </div>
                <div className="text-sm text-muted-foreground">Completion Rate</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-primary">
                  {selectedPoll.analytics?.averageTime ? `${Math.round(selectedPoll.analytics.averageTime)}s` : 'N/A'}
                </div>
                <div className="text-sm text-muted-foreground">Avg Time</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-primary">{selectedPoll.totalVotes}</div>
                <div className="text-sm text-muted-foreground">Total Votes</div>
              </div>
            </div>
            
            {selectedPoll.analytics?.demographics && (
              <div>
                <h5 className="text-sm font-medium mb-2 text-card-foreground">Demographics</h5>
                <div className="space-y-2">
                  {Object.entries(selectedPoll.analytics.demographics.ageGroups || {}).map(([age, count]) => (
                    <div key={age} className="flex items-center justify-between">
                      <span className="text-sm">{age}</span>
                      <Badge variant="outline">{count}</Badge>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
      
      {/* Management Modal */}
      {showManagement && selectedPoll && (
        <div className="absolute top-16 right-4 w-96 bg-card border border-border rounded-lg shadow-large z-50">
          <div className="p-4 border-b border-border">
            <div className="flex items-center justify-between">
              <h4 className="font-semibold text-card-foreground">Poll Management</h4>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setShowManagement(false)}
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
          </div>
          <div className="p-4 space-y-4">
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium mb-2 text-card-foreground">Approval Status</label>
                <Badge className={cn("text-xs", getApprovalStatusColor(selectedPoll.management?.approvalStatus))}>
                  {selectedPoll.management?.approvalStatus || 'draft'}
                </Badge>
              </div>
              
              {selectedPoll.management?.approvalStatus === 'pending' && enableApproval && (
                <div className="space-y-2">
                  <div className="flex space-x-2">
                    <Button
                      size="sm"
                      onClick={() => handleApprovePoll(selectedPoll.id)}
                      className="flex items-center space-x-1"
                    >
                      <UserCheck className="w-4 h-4" />
                      <span>Approve</span>
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => handleRejectPoll(selectedPoll.id)}
                      className="flex items-center space-x-1"
                    >
                      <UserX className="w-4 h-4" />
                      <span>Reject</span>
                    </Button>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium mb-1 text-card-foreground">Rejection Reason</label>
                    <Input
                      placeholder="Enter rejection reason..."
                      value={approvalReason}
                      onChange={(e) => setApprovalReason(e.target.value)}
                      className="text-sm"
                    />
                  </div>
                </div>
              )}
              
              <div>
                <label className="block text-sm font-medium mb-2 text-card-foreground">Export Settings</label>
                <div className="space-y-2">
                  <label className="flex items-center space-x-2 text-card-foreground">
                    <input
                      type="checkbox"
                      checked={selectedPoll.exportSettings?.includeComments || false}
                      className="rounded border-input text-primary focus:ring-primary"
                    />
                    <span className="text-sm">Include Comments</span>
                  </label>
                  <label className="flex items-center space-x-2 text-card-foreground">
                    <input
                      type="checkbox"
                      checked={selectedPoll.exportSettings?.includeDemographics || false}
                      className="rounded border-input text-primary focus:ring-primary"
                    />
                    <span className="text-sm">Include Demographics</span>
                  </label>
                  <label className="flex items-center space-x-2 text-card-foreground">
                    <input
                      type="checkbox"
                      checked={selectedPoll.exportSettings?.includeAnalytics || false}
                      className="rounded border-input text-primary focus:ring-primary"
                    />
                    <span className="text-sm">Include Analytics</span>
                  </label>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
