/**
 * Generic Activity Feed Component
 * 
 * User activity stream with filtering, real-time updates, and rich content
 */

'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { Badge } from '@/components/common/Badge';
import { Input } from '@/components/common/Input';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/common/Avatar';
import { 
  Activity, 
  Filter, 
  Search, 
  RefreshCw,
  MoreVertical,
  Heart,
  ThumbsUp,
  MessageSquare,
  Share2,
  Download,
  Edit,
  Trash2,
  Plus,
  User,
  FileText,
  Image,
  Video,
  Music,
  Archive,
  Calendar,
  Clock,
  Eye,
  ExternalLink,
  Bell,
  AtSign,
  Phone
} from 'lucide-react';
import { cn } from '@/lib/utils';

export interface ActivityUser {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  role?: string;
}

export interface ActivityItem {
  id: string;
  userId: string;
  actorId: string;
  actor: ActivityUser;
  action: string;
  objectType: string;
  objectId: string;
  objectName?: string;
  title: string;
  description?: string;
  metadata?: any;
  isPublic: boolean;
  tenantId?: string;
  organizationId?: string;
  createdAt: Date;
  // Enhanced features
  type: 'user_action' | 'system_event' | 'notification' | 'file_change' | 'comment' | 'mention' | 'call' | 'meeting' | 'custom';
  priority?: 'low' | 'medium' | 'high' | 'urgent';
  category?: string;
  tags?: string[];
  relatedItems?: string[]; // IDs of related activities for aggregation
  isRead?: boolean;
  aggregatedCount?: number; // For aggregated activities
}

export interface ActivityFilter {
  action?: string;
  objectType?: string;
  userId?: string;
  dateRange?: {
    from: Date;
    to: Date;
  };
  isPublic?: boolean;
  // Enhanced filtering
  type?: string;
  priority?: string;
  category?: string;
  tags?: string[];
  isRead?: boolean;
  aggregated?: boolean;
}

export interface ActivityFeedProps {
  userId?: string;
  filters?: ActivityFilter;
  onFilterChange?: (filters: ActivityFilter) => void;
  onRefresh?: () => Promise<void>;
  onLoadMore?: () => Promise<void>;
  onExport?: (format: 'csv' | 'json' | 'pdf', activities: ActivityItem[]) => Promise<void>;
  onAggregateActivities?: (activities: ActivityItem[]) => ActivityItem[];
  className?: string;
  theme?: 'default' | 'minimal' | 'modern' | 'dark';
  size?: 'sm' | 'md' | 'lg';
}

export default function GenericActivityFeed({
  userId,
  filters,
  onFilterChange,
  onRefresh,
  onLoadMore,
  onExport,
  onAggregateActivities,
  className,
  theme = 'default',
  size = 'md'
}: ActivityFeedProps) {
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilters, setSelectedFilters] = useState<ActivityFilter>(filters || {});
  const [showFilters, setShowFilters] = useState(false);
  // Enhanced state for new features
  const [aggregatedActivities, setAggregatedActivities] = useState<ActivityItem[]>([]);
  const [showAggregated, setShowAggregated] = useState(false);
  const [exportFormat, setExportFormat] = useState<'csv' | 'json' | 'pdf'>('csv');
  const [isExporting, setIsExporting] = useState(false);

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

  // Load activities
  useEffect(() => {
    loadActivities();
  }, [userId, selectedFilters]);

  const loadActivities = async () => {
    setIsLoading(true);
    try {
      // In a real implementation, fetch from API
      // const response = await fetch(`/api/activity-feed?${new URLSearchParams(selectedFilters)}`);
      // const data = await response.json();
      // setActivities(data.activities);
      
      // Mock data for demo
      setActivities([
        {
          id: '1',
          userId: 'user-1',
          actorId: 'user-1',
          actor: {
            id: 'user-1',
            name: 'John Doe',
            email: 'john@example.com',
            avatar: undefined,
            role: 'Admin'
          },
          action: 'uploaded',
          objectType: 'file',
          objectId: 'file-1',
          objectName: 'Project Proposal.pdf',
          title: 'John Doe uploaded Project Proposal.pdf',
          description: 'A comprehensive project proposal document',
          isPublic: true,
          createdAt: new Date(Date.now() - 1000 * 60 * 30),
          type: 'user_action',
          priority: 'medium',
          category: 'file_management',
          tags: ['document', 'proposal'],
          isRead: false
        },
        {
          id: '2',
          userId: 'user-2',
          actorId: 'user-2',
          actor: {
            id: 'user-2',
            name: 'Jane Smith',
            email: 'jane@example.com',
            avatar: undefined,
            role: 'Manager'
          },
          action: 'commented',
          objectType: 'file',
          objectId: 'file-1',
          objectName: 'Project Proposal.pdf',
          title: 'Jane Smith commented on Project Proposal.pdf',
          description: 'Great work on the proposal!',
          isPublic: true,
          createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2),
          type: 'comment',
          priority: 'low',
          category: 'collaboration',
          tags: ['comment', 'feedback'],
          isRead: true
        },
        {
          id: '3',
          userId: 'user-3',
          actorId: 'user-3',
          actor: {
            id: 'user-3',
            name: 'Mike Johnson',
            email: 'mike@example.com',
            avatar: undefined,
            role: 'Developer'
          },
          action: 'shared',
          objectType: 'file',
          objectId: 'file-2',
          objectName: 'Code Repository',
          title: 'Mike Johnson shared Code Repository',
          description: 'Shared with the development team',
          isPublic: false,
          createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24),
          type: 'user_action',
          priority: 'high',
          category: 'file_management',
          tags: ['share', 'code'],
          isRead: false
        },
        {
          id: '4',
          userId: 'user-1',
          actorId: 'user-1',
          actor: {
            id: 'user-1',
            name: 'John Doe',
            email: 'john@example.com',
            avatar: undefined,
            role: 'Admin'
          },
          action: 'created',
          objectType: 'project',
          objectId: 'project-1',
          objectName: 'New Website Project',
          title: 'John Doe created New Website Project',
          description: 'A new project for the company website redesign',
          isPublic: true,
          createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2),
          type: 'user_action',
          priority: 'urgent',
          category: 'project_management',
          tags: ['project', 'website'],
          isRead: true
        }
      ]);
    } catch (error) {
      console.error('Failed to load activities:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRefresh = async () => {
    if (onRefresh) {
      await onRefresh();
    }
    await loadActivities();
  };

  const handleFilterChange = (newFilters: ActivityFilter) => {
    setSelectedFilters(newFilters);
    if (onFilterChange) {
      onFilterChange(newFilters);
    }
  };

  const getActionIcon = (action: string, objectType: string) => {
    switch (action) {
      case 'uploaded':
      case 'created':
        return <Plus className="h-4 w-4" />;
      case 'edited':
      case 'updated':
        return <Edit className="h-4 w-4" />;
      case 'deleted':
        return <Trash2 className="h-4 w-4" />;
      case 'shared':
        return <Share2 className="h-4 w-4" />;
      case 'commented':
        return <MessageSquare className="h-4 w-4" />;
      case 'downloaded':
        return <Download className="h-4 w-4" />;
      case 'viewed':
        return <Eye className="h-4 w-4" />;
      default:
        return <Activity className="h-4 w-4" />;
    }
  };

  const getObjectIcon = (objectType: string) => {
    switch (objectType) {
      case 'file':
        return <FileText className="h-4 w-4" />;
      case 'image':
        return <Image className="h-4 w-4" />;
      case 'video':
        return <Video className="h-4 w-4" />;
      case 'audio':
        return <Music className="h-4 w-4" />;
      case 'project':
        return <Archive className="h-4 w-4" />;
      case 'task':
        return <Calendar className="h-4 w-4" />;
      default:
        return <FileText className="h-4 w-4" />;
    }
  };

  // Enhanced functionality for missing features
  const aggregateActivities = (activities: ActivityItem[]): ActivityItem[] => {
    if (onAggregateActivities) {
      return onAggregateActivities(activities);
    }
    
    // Default aggregation logic
    const grouped = activities.reduce((acc, activity) => {
      const key = `${activity.action}_${activity.objectType}_${activity.actorId}`;
      if (!acc[key]) {
        acc[key] = {
          ...activity,
          aggregatedCount: 1,
          relatedItems: [activity.id]
        };
      } else {
        acc[key].aggregatedCount = (acc[key].aggregatedCount || 1) + 1;
        acc[key].relatedItems?.push(activity.id);
        acc[key].title = `${activity.actor.name} performed ${activity.action} ${acc[key].aggregatedCount} times`;
      }
      return acc;
    }, {} as Record<string, ActivityItem>);

    return Object.values(grouped);
  };

  const handleAggregateToggle = () => {
    if (!showAggregated) {
      const aggregated = aggregateActivities(activities);
      setAggregatedActivities(aggregated);
    }
    setShowAggregated(!showAggregated);
  };

  const handleExport = async () => {
    if (!onExport) return;
    
    setIsExporting(true);
    try {
      const activitiesToExport = showAggregated ? aggregatedActivities : activities;
      await onExport(exportFormat, activitiesToExport);
    } catch (error) {
      console.error('Export failed:', error);
    } finally {
      setIsExporting(false);
    }
  };

  const getPriorityColor = (priority?: string) => {
    switch (priority) {
      case 'urgent': return 'text-red-500 bg-red-50';
      case 'high': return 'text-orange-500 bg-orange-50';
      case 'medium': return 'text-yellow-500 bg-yellow-50';
      case 'low': return 'text-green-500 bg-green-50';
      default: return 'text-muted-foreground bg-muted';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'user_action': return <User className="h-4 w-4" />;
      case 'system_event': return <Activity className="h-4 w-4" />;
      case 'notification': return <Bell className="h-4 w-4" />;
      case 'file_change': return <FileText className="h-4 w-4" />;
      case 'comment': return <MessageSquare className="h-4 w-4" />;
      case 'mention': return <AtSign className="h-4 w-4" />;
      case 'call': return <Phone className="h-4 w-4" />;
      case 'meeting': return <Calendar className="h-4 w-4" />;
      default: return <Activity className="h-4 w-4" />;
    }
  };

  const getActionColor = (action: string) => {
    switch (action) {
      case 'uploaded':
      case 'created':
        return 'text-green-600';
      case 'edited':
      case 'updated':
        return 'text-blue-600';
      case 'deleted':
        return 'text-red-600';
      case 'shared':
        return 'text-purple-600';
      case 'commented':
        return 'text-orange-600';
      case 'downloaded':
        return 'text-indigo-600';
      case 'viewed':
        return 'text-muted-foreground';
      default:
        return 'text-muted-foreground';
    }
  };

  const formatTimeAgo = (date: Date): string => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    
    const minutes = Math.floor(diff / (1000 * 60));
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);
    const weeks = Math.floor(days / 7);
    const months = Math.floor(days / 30);
    
    if (months > 0) return `${months}mo ago`;
    if (weeks > 0) return `${weeks}w ago`;
    if (days > 0) return `${days}d ago`;
    if (hours > 0) return `${hours}h ago`;
    if (minutes > 0) return `${minutes}m ago`;
    return 'Just now';
  };

  const filteredActivities = activities.filter(activity => {
    if (searchQuery && !activity.title.toLowerCase().includes(searchQuery.toLowerCase())) {
      return false;
    }
    
    if (selectedFilters.action && activity.action !== selectedFilters.action) {
      return false;
    }
    
    if (selectedFilters.objectType && activity.objectType !== selectedFilters.objectType) {
      return false;
    }
    
    if (selectedFilters.userId && activity.userId !== selectedFilters.userId) {
      return false;
    }
    
    if (selectedFilters.isPublic !== undefined && activity.isPublic !== selectedFilters.isPublic) {
      return false;
    }
    
    // Enhanced filtering for new fields
    if (selectedFilters.type && activity.type !== selectedFilters.type) {
      return false;
    }
    
    if (selectedFilters.priority && activity.priority !== selectedFilters.priority) {
      return false;
    }
    
    if (selectedFilters.category && activity.category !== selectedFilters.category) {
      return false;
    }
    
    if (selectedFilters.isRead !== undefined && activity.isRead !== selectedFilters.isRead) {
      return false;
    }
    
    if (selectedFilters.tags && selectedFilters.tags.length > 0) {
      const hasMatchingTag = activity.tags?.some(tag => 
        selectedFilters.tags?.includes(tag)
      );
      if (!hasMatchingTag) return false;
    }
    
    return true;
  });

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
              <Activity className="h-5 w-5" />
              Activity Feed
            </CardTitle>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleAggregateToggle}
                className={showAggregated ? "bg-primary text-primary-foreground" : ""}
              >
                <Archive className="h-4 w-4" />
                {showAggregated ? 'Show Individual' : 'Aggregate'}
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleExport}
                disabled={isExporting}
              >
                <Download className="h-4 w-4" />
                Export
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowFilters(!showFilters)}
              >
                <Filter className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleRefresh}
                disabled={isLoading}
              >
                <RefreshCw className={cn("h-4 w-4", isLoading && "animate-spin")} />
              </Button>
            </div>
          </div>
          
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search activities..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          
          {/* Filters */}
          {showFilters && (
            <div className="space-y-3 p-3 bg-muted/50 rounded-lg">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium mb-1">Action</label>
                  <select
                    value={selectedFilters.action || ''}
                    onChange={(e) => handleFilterChange({ ...selectedFilters, action: e.target.value || undefined })}
                    className="w-full p-2 border border-border rounded-md text-sm"
                  >
                    <option value="">All Actions</option>
                    <option value="uploaded">Uploaded</option>
                    <option value="created">Created</option>
                    <option value="edited">Edited</option>
                    <option value="deleted">Deleted</option>
                    <option value="shared">Shared</option>
                    <option value="commented">Commented</option>
                    <option value="downloaded">Downloaded</option>
                    <option value="viewed">Viewed</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Object Type</label>
                  <select
                    value={selectedFilters.objectType || ''}
                    onChange={(e) => handleFilterChange({ ...selectedFilters, objectType: e.target.value || undefined })}
                    className="w-full p-2 border border-border rounded-md text-sm"
                  >
                    <option value="">All Types</option>
                    <option value="file">File</option>
                    <option value="image">Image</option>
                    <option value="video">Video</option>
                    <option value="project">Project</option>
                    <option value="task">Task</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Activity Type</label>
                  <select
                    value={selectedFilters.type || ''}
                    onChange={(e) => handleFilterChange({ ...selectedFilters, type: e.target.value || undefined })}
                    className="w-full p-2 border border-border rounded-md text-sm"
                  >
                    <option value="">All Types</option>
                    <option value="user_action">User Action</option>
                    <option value="system_event">System Event</option>
                    <option value="notification">Notification</option>
                    <option value="file_change">File Change</option>
                    <option value="comment">Comment</option>
                    <option value="mention">Mention</option>
                    <option value="call">Call</option>
                    <option value="meeting">Meeting</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Priority</label>
                  <select
                    value={selectedFilters.priority || ''}
                    onChange={(e) => handleFilterChange({ ...selectedFilters, priority: e.target.value || undefined })}
                    className="w-full p-2 border border-border rounded-md text-sm"
                  >
                    <option value="">All Priorities</option>
                    <option value="urgent">Urgent</option>
                    <option value="high">High</option>
                    <option value="medium">Medium</option>
                    <option value="low">Low</option>
                  </select>
                </div>
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleFilterChange({})}
                >
                  Clear Filters
                </Button>
              </div>
            </div>
          )}
        </CardHeader>
        <CardContent>
          <div className="space-y-4 overflow-y-auto">
            {(showAggregated ? aggregatedActivities : filteredActivities).length === 0 ? (
              <div className="text-center py-8">
                <Activity className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-muted-foreground">No activities found</p>
                <p className="text-sm text-muted-foreground">Try adjusting your filters</p>
              </div>
            ) : (
              (showAggregated ? aggregatedActivities : filteredActivities).map((activity) => (
                <div key={activity.id} className="flex gap-3 p-3 hover:bg-muted/50 rounded-lg transition-colors">
                  <Avatar className="h-10 w-10">
                    <AvatarImage src={activity.actor.avatar} alt={activity.actor.name} />
                    <AvatarFallback>{activity.actor.name.charAt(0).toUpperCase()}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <div className={cn("flex items-center gap-1", getActionColor(activity.action))}>
                        {getActionIcon(activity.action, activity.objectType)}
                        <span className="font-medium text-sm">{activity.actor.name}</span>
                      </div>
                      {activity.actor.role && (
                        <Badge variant="outline" className="text-xs">
                          {activity.actor.role}
                        </Badge>
                      )}
                      {/* Enhanced features */}
                      {activity.type && (
                        <Badge variant="secondary" className="text-xs flex items-center gap-1">
                          {getTypeIcon(activity.type)}
                          {activity.type.replace('_', ' ')}
                        </Badge>
                      )}
                      {activity.priority && (
                        <Badge variant="outline" className={cn("text-xs", getPriorityColor(activity.priority))}>
                          {activity.priority}
                        </Badge>
                      )}
                      {activity.aggregatedCount && activity.aggregatedCount > 1 && (
                        <Badge variant="destructive" className="text-xs">
                          {activity.aggregatedCount} activities
                        </Badge>
                      )}
                      <span className="text-xs text-muted-foreground">
                        {formatTimeAgo(activity.createdAt)}
                      </span>
                    </div>
                    
                    <p className="text-sm text-card-foreground mb-1">
                      {activity.title}
                    </p>
                    
                    {activity.description && (
                      <p className="text-sm text-muted-foreground mb-2">
                        {activity.description}
                      </p>
                    )}
                    
                    {/* Enhanced metadata display */}
                    <div className="flex items-center gap-2">
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        {getObjectIcon(activity.objectType)}
                        <span className="capitalize">{activity.objectType}</span>
                        {activity.objectName && (
                          <>
                            <span>•</span>
                            <span>{activity.objectName}</span>
                          </>
                        )}
                      </div>
                      {activity.category && (
                        <Badge variant="outline" className="text-xs">
                          {activity.category}
                        </Badge>
                      )}
                      {activity.tags && activity.tags.length > 0 && (
                        <div className="flex gap-1">
                          {activity.tags.slice(0, 3).map((tag) => (
                            <Badge key={tag} variant="secondary" className="text-xs">
                              #{tag}
                            </Badge>
                          ))}
                          {activity.tags.length > 3 && (
                            <Badge variant="secondary" className="text-xs">
                              +{activity.tags.length - 3}
                            </Badge>
                          )}
                        </div>
                      )}
                      {!activity.isPublic && (
                        <Badge variant="secondary" className="text-xs">
                          Private
                        </Badge>
                      )}
                      {activity.isRead === false && (
                        <Badge variant="destructive" className="text-xs">
                          Unread
                        </Badge>
                      )}
                    </div>
                  </div>
                  <Button variant="ghost" size="sm">
                    <MoreVertical className="h-4 w-4" />
                  </Button>
                </div>
              ))
            )}
          </div>
          
          {/* Load More */}
          {(showAggregated ? aggregatedActivities : filteredActivities).length > 0 && (
            <div className="text-center mt-4">
              <Button
                variant="outline"
                onClick={onLoadMore}
                disabled={isLoading}
              >
                Load More
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
