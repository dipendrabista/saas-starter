/**
 * Advanced Search UI Component
 * 
 * Comprehensive search interface with filtering and analytics
 */

'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { Badge } from '@/components/common/Badge';
import { Input } from '@/components/common/Input';
import { 
  Search, 
  Filter, 
  Calendar, 
  User, 
  MessageCircle, 
  FileText, 
  Image, 
  Video, 
  Music, 
  MapPin, 
  BarChart3, 
  Settings, 
  Clock, 
  Hash, 
  AtSign, 
  Star, 
  Eye, 
  Download, 
  Share2, 
  MoreHorizontal,
  ChevronDown,
  ChevronUp,
  X,
  Check,
  SortAsc,
  SortDesc,
  RefreshCw,
  Save,
  Bookmark,
  Tag,
  Folder,
  Archive,
  Trash2
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface SearchResult {
  id: string;
  content: string;
  type: 'message' | 'comment';
  userId: string;
  userName: string;
  userAvatar?: string;
  roomId?: string;
  roomName?: string;
  contentType?: string;
  contentId?: string;
  messageType?: string;
  createdAt: Date;
  updatedAt: Date;
  relevanceScore?: number;
  highlights?: string[];
  attachments?: any[];
  metadata?: any;
}

interface SearchFilters {
  query?: string;
  userId?: string;
  roomId?: string;
  contentType?: string;
  contentId?: string;
  messageType?: string;
  dateFrom?: Date;
  dateTo?: Date;
  hasAttachments?: boolean;
  hasMentions?: boolean;
  isEdited?: boolean;
  isDeleted?: boolean;
  limit?: number;
  offset?: number;
  sortBy?: 'relevance' | 'date' | 'user';
  sortOrder?: 'asc' | 'desc';
}

interface SearchAnalytics {
  totalSearches: number;
  popularQueries: Array<{ query: string; count: number }>;
  searchTrends: Array<{ date: string; searches: number }>;
  userActivity: Array<{ userId: string; userName: string; searches: number }>;
  averageResponseTime: number;
  clickThroughRate: number;
  topResults: Array<{ resultId: string; clicks: number }>;
}

interface SearchPermissions {
  canSearch: boolean;
  canViewAnalytics: boolean;
  canExportResults: boolean;
  canSaveSearches: boolean;
  canViewSearchHistory: boolean;
  canManagePermissions: boolean;
  restrictedRooms: string[];
  restrictedUsers: string[];
  maxResultsPerSearch: number;
}

interface SearchHistory {
  id: string;
  query: string;
  filters: SearchFilters;
  resultsCount: number;
  searchTime: number;
  userId: string;
  userName: string;
  createdAt: Date;
  clickedResults: string[];
}

interface SearchExport {
  format: 'csv' | 'json' | 'pdf' | 'xlsx';
  includeMetadata: boolean;
  includeAttachments: boolean;
  includeAnalytics: boolean;
  dateRange?: { from: Date; to: Date };
  filters?: SearchFilters;
}

interface SearchStats {
  totalResults: number;
  resultsByType: { messages: number; comments: number };
  resultsByUser: Record<string, number>;
  resultsByRoom: Record<string, number>;
  searchTime: number;
  // Enhanced features
  analytics?: SearchAnalytics;
  permissions?: SearchPermissions;
  exportSettings?: SearchExport;
}

interface GenericAdvancedSearchProps {
  results: SearchResult[];
  stats: SearchStats;
  filters: SearchFilters;
  searchHistory: SearchHistory[];
  onSearch?: (filters: SearchFilters) => void;
  onFilterChange?: (filters: SearchFilters) => void;
  onResultClick?: (result: SearchResult) => void;
  onSaveSearch?: (name: string, filters: SearchFilters) => void;
  onLoadSavedSearch?: (searchId: string) => void;
  onExportResults?: (exportSettings: SearchExport) => void;
  onViewAnalytics?: () => void;
  onManagePermissions?: () => void;
  onViewSearchHistory?: () => void;
  onClearSearchHistory?: () => void;
  onUpdatePermissions?: (permissions: SearchPermissions) => void;
  savedSearches?: Array<{ id: string; name: string; filters: SearchFilters }>;
  className?: string;
  theme?: 'default' | 'minimal' | 'modern' | 'dark';
  size?: 'sm' | 'md' | 'lg';
  enableAdvancedFilters?: boolean;
  enableSavedSearches?: boolean;
  enableAnalytics?: boolean;
  enableExport?: boolean;
  enablePermissions?: boolean;
  enableSearchHistory?: boolean;
}

export default function GenericAdvancedSearch({
  results,
  stats,
  filters,
  searchHistory,
  onSearch,
  onFilterChange,
  onResultClick,
  onSaveSearch,
  onLoadSavedSearch,
  onExportResults,
  onViewAnalytics,
  onManagePermissions,
  onViewSearchHistory,
  onClearSearchHistory,
  onUpdatePermissions,
  savedSearches = [],
  className = '',
  theme = 'default',
  size = 'md',
  enableAdvancedFilters = true,
  enableSavedSearches = true,
  enableAnalytics = true,
  enableExport = true,
  enablePermissions = true,
  enableSearchHistory = true
}: GenericAdvancedSearchProps) {
  const [searchQuery, setSearchQuery] = useState(filters.query || '');
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [showSavedSearches, setShowSavedSearches] = useState(false);
  const [showAnalytics, setShowAnalytics] = useState(false);
  const [showPermissions, setShowPermissions] = useState(false);
  const [showSearchHistory, setShowSearchHistory] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);
  const [exportSettings, setExportSettings] = useState<SearchExport>({
    format: 'csv',
    includeMetadata: true,
    includeAttachments: false,
    includeAnalytics: false
  });
  const [selectedResults, setSelectedResults] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState<'relevance' | 'date' | 'user'>(filters.sortBy || 'relevance');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>(filters.sortOrder || 'desc');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [suggestions, setSuggestions] = useState<{
    users: string[];
    rooms: string[];
    hashtags: string[];
    commonWords: string[];
  }>({ users: [], rooms: [], hashtags: [], commonWords: [] });

  // Handle search
  const handleSearch = () => {
    const newFilters: SearchFilters = {
      ...filters,
      query: searchQuery,
      sortBy,
      sortOrder
    };
    onSearch?.(newFilters);
  };

  // Handle filter changes
  const handleFilterChange = (key: keyof SearchFilters, value: any) => {
    const newFilters = { ...filters, [key]: value };
    onFilterChange?.(newFilters);
  };

  // Handle result selection
  const handleSelectResult = (resultId: string) => {
    setSelectedResults(prev =>
      prev.includes(resultId)
        ? prev.filter(id => id !== resultId)
        : [...prev, resultId]
    );
  };

  const handleSelectAll = () => {
    if (selectedResults.length === results.length) {
      setSelectedResults([]);
    } else {
      setSelectedResults(results.map(r => r.id));
    }
  };

  // Enhanced functionality for missing features
  const handleExportResults = () => {
    const exportData = {
      ...exportSettings,
      filters: filters,
      selectedResults: selectedResults.length > 0 ? selectedResults : results.map(r => r.id)
    };
    onExportResults?.(exportData);
    setShowExportModal(false);
  };

  const handleViewAnalytics = () => {
    onViewAnalytics?.();
    setShowAnalytics(true);
  };

  const handleManagePermissions = () => {
    onManagePermissions?.();
    setShowPermissions(true);
  };

  const handleViewSearchHistory = () => {
    onViewSearchHistory?.();
    setShowSearchHistory(true);
  };

  const handleClearSearchHistory = () => {
    onClearSearchHistory?.();
  };

  const handleUpdatePermissions = (permissions: SearchPermissions) => {
    onUpdatePermissions?.(permissions);
  };

  const formatTimeAgo = (date: Date) => {
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);
    
    if (diffInSeconds < 60) return 'Just now';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
    return `${Math.floor(diffInSeconds / 86400)}d ago`;
  };

  const getPermissionIcon = (permission: boolean) => {
    return permission ? <Check className="w-4 h-4 text-green-500" /> : <X className="w-4 h-4 text-red-500" />;
  };

  // Get message type icon
  const getMessageTypeIcon = (type?: string) => {
    switch (type) {
      case 'text': return <MessageCircle className="w-4 h-4" />;
      case 'image': return <Image className="w-4 h-4" />;
      case 'file': return <FileText className="w-4 h-4" />;
      case 'audio': return <Music className="w-4 h-4" />;
      case 'video': return <Video className="w-4 h-4" />;
      case 'location': return <MapPin className="w-4 h-4" />;
      case 'poll': return <BarChart3 className="w-4 h-4" />;
      default: return <MessageCircle className="w-4 h-4" />;
    }
  };

  // Get result type color
  const getResultTypeColor = (type: string) => {
    switch (type) {
      case 'message': return 'bg-blue-500';
      case 'comment': return 'bg-green-500';
      default: return 'bg-muted/500';
    }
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
          <Search className="w-5 h-5" />
          <div>
            <h3 className="font-medium">Advanced Search</h3>
            <p className="text-sm text-muted-foreground">
              {stats.totalResults} results in {stats.searchTime}ms
            </p>
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          {enableAnalytics && (
            <Button
              size="sm"
              variant="outline"
              onClick={handleViewAnalytics}
            >
              <BarChart3 className="w-4 h-4" />
            </Button>
          )}
          
          {enableSearchHistory && (
            <Button
              size="sm"
              variant="outline"
              onClick={handleViewSearchHistory}
            >
              <Clock className="w-4 h-4" />
            </Button>
          )}
          
          {enablePermissions && (
            <Button
              size="sm"
              variant="outline"
              onClick={handleManagePermissions}
            >
              <Settings className="w-4 h-4" />
            </Button>
          )}
          
          {enableSavedSearches && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => setShowSavedSearches(!showSavedSearches)}
            >
              <Bookmark className="w-4 h-4" />
            </Button>
          )}
          
          {enableExport && selectedResults.length > 0 && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => setShowExportModal(true)}
            >
              <Download className="w-4 h-4" />
            </Button>
          )}
        </div>
      </div>

      {/* Search Bar */}
      <div className="p-4 border-b border-border">
        <div className="flex items-center space-x-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              placeholder="Search messages, comments, and content..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setShowSuggestions(e.target.value.length > 0);
              }}
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              className="pl-10"
            />
            {showSuggestions && (
              <div className="absolute top-full left-0 right-0 bg-card border border-border rounded-lg shadow-large z-50 mt-1">
                <div className="p-2">
                  {suggestions.users.length > 0 && (
                    <div className="mb-2">
                      <p className="text-xs font-medium text-muted-foreground mb-1">Users</p>
                      {suggestions.users.map((user) => (
                        <div
                          key={user}
                          className="flex items-center space-x-2 p-1 hover:bg-gray-100 rounded cursor-pointer"
                          onClick={() => {
                            setSearchQuery(`@${user}`);
                            setShowSuggestions(false);
                          }}
                        >
                          <User className="w-3 h-3 text-gray-400" />
                          <span className="text-sm">{user}</span>
                        </div>
                      ))}
                    </div>
                  )}
                  {suggestions.rooms.length > 0 && (
                    <div className="mb-2">
                      <p className="text-xs font-medium text-muted-foreground mb-1">Rooms</p>
                      {suggestions.rooms.map((room) => (
                        <div
                          key={room}
                          className="flex items-center space-x-2 p-1 hover:bg-gray-100 rounded cursor-pointer"
                          onClick={() => {
                            setSearchQuery(`#${room}`);
                            setShowSuggestions(false);
                          }}
                        >
                          <Hash className="w-3 h-3 text-gray-400" />
                          <span className="text-sm">{room}</span>
                        </div>
                      ))}
                    </div>
                  )}
                  {suggestions.hashtags.length > 0 && (
                    <div className="mb-2">
                      <p className="text-xs font-medium text-muted-foreground mb-1">Hashtags</p>
                      {suggestions.hashtags.map((hashtag) => (
                        <div
                          key={hashtag}
                          className="flex items-center space-x-2 p-1 hover:bg-gray-100 rounded cursor-pointer"
                          onClick={() => {
                            setSearchQuery(hashtag);
                            setShowSuggestions(false);
                          }}
                        >
                          <Hash className="w-3 h-3 text-gray-400" />
                          <span className="text-sm">{hashtag}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
          
          <Button onClick={handleSearch}>
            Search
          </Button>
          
          {enableAdvancedFilters && (
            <Button
              variant="outline"
              onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
            >
              <Filter className="w-4 h-4" />
            </Button>
          )}
        </div>
      </div>

      {/* Advanced Filters */}
      {showAdvancedFilters && (
        <div className="p-4 border-b border-border bg-muted/50">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-gray-700 mb-1 block">Content Type</label>
              <select
                value={filters.contentType || 'all'}
                onChange={(e) => handleFilterChange('contentType', e.target.value === 'all' ? undefined : e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded text-sm"
              >
                <option value="all">All Types</option>
                <option value="message">Messages</option>
                <option value="comment">Comments</option>
                <option value="file">Files</option>
                <option value="image">Images</option>
              </select>
            </div>
            
            <div>
              <label className="text-sm font-medium text-gray-700 mb-1 block">Message Type</label>
              <select
                value={filters.messageType || 'all'}
                onChange={(e) => handleFilterChange('messageType', e.target.value === 'all' ? undefined : e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded text-sm"
              >
                <option value="all">All Types</option>
                <option value="text">Text</option>
                <option value="image">Image</option>
                <option value="file">File</option>
                <option value="audio">Audio</option>
                <option value="video">Video</option>
              </select>
            </div>
            
            <div>
              <label className="text-sm font-medium text-gray-700 mb-1 block">Date From</label>
              <Input
                type="date"
                value={filters.dateFrom ? filters.dateFrom.toISOString().split('T')[0] : ''}
                onChange={(e) => handleFilterChange('dateFrom', e.target.value ? new Date(e.target.value) : undefined)}
                className="text-sm"
              />
            </div>
            
            <div>
              <label className="text-sm font-medium text-gray-700 mb-1 block">Date To</label>
              <Input
                type="date"
                value={filters.dateTo ? filters.dateTo.toISOString().split('T')[0] : ''}
                onChange={(e) => handleFilterChange('dateTo', e.target.value ? new Date(e.target.value) : undefined)}
                className="text-sm"
              />
            </div>
            
            <div className="col-span-2">
              <div className="flex items-center space-x-4">
                <label className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={filters.hasAttachments || false}
                    onChange={(e) => handleFilterChange('hasAttachments', e.target.checked ? true : undefined)}
                    className="rounded"
                  />
                  <span className="text-sm">Has Attachments</span>
                </label>
                
                <label className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={filters.hasMentions || false}
                    onChange={(e) => handleFilterChange('hasMentions', e.target.checked ? true : undefined)}
                    className="rounded"
                  />
                  <span className="text-sm">Has Mentions</span>
                </label>
                
                <label className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={filters.isEdited || false}
                    onChange={(e) => handleFilterChange('isEdited', e.target.checked ? true : undefined)}
                    className="rounded"
                  />
                  <span className="text-sm">Is Edited</span>
                </label>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Results Header */}
      <div className="flex items-center justify-between p-4 border-b border-border">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <span className="text-sm text-gray-600">Sort by:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="px-2 py-1 border border-gray-300 rounded text-sm"
            >
              <option value="relevance">Relevance</option>
              <option value="date">Date</option>
              <option value="user">User</option>
            </select>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
            >
              {sortOrder === 'asc' ? <SortAsc className="w-4 h-4" /> : <SortDesc className="w-4 h-4" />}
            </Button>
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          <label className="flex items-center space-x-2">
            <input
              type="checkbox"
              checked={selectedResults.length === results.length && results.length > 0}
              onChange={handleSelectAll}
              className="rounded"
            />
            <span className="text-sm text-gray-600">
              Select All ({selectedResults.length} selected)
            </span>
          </label>
        </div>
      </div>

      {/* Results */}
      <div className="flex-1 overflow-y-auto">
        {results.length === 0 ? (
          <div className="flex items-center justify-center h-full text-muted-foreground">
            <div className="text-center">
              <Search className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>No results found</p>
              <p className="text-sm">Try adjusting your search criteria</p>
            </div>
          </div>
        ) : (
          <div className="space-y-1">
            {results.map((result) => (
              <div
                key={result.id}
                className={cn(
                  'p-4 border-b border-gray-100 hover:bg-muted/50 cursor-pointer',
                  selectedResults.includes(result.id) && 'bg-blue-50 border-blue-200'
                )}
                onClick={() => onResultClick?.(result)}
              >
                <div className="flex items-start space-x-3">
                  <input
                    type="checkbox"
                    checked={selectedResults.includes(result.id)}
                    onChange={() => handleSelectResult(result.id)}
                    onClick={(e) => e.stopPropagation()}
                    className="mt-1 rounded"
                  />
                  
                  <div className="flex-shrink-0">
                    <div className={cn(
                      'w-8 h-8 rounded-full flex items-center justify-center text-white',
                      getResultTypeColor(result.type)
                    )}>
                      {getMessageTypeIcon(result.messageType)}
                    </div>
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <h4 className="text-sm font-medium text-gray-900 truncate">
                          {result.userName}
                        </h4>
                        <Badge variant="secondary" className="text-xs">
                          {result.type}
                        </Badge>
                        {result.roomName && (
                          <Badge variant="outline" className="text-xs">
                            {result.roomName}
                          </Badge>
                        )}
                        {result.relevanceScore && (
                          <Badge variant="outline" className="text-xs">
                            {Math.round(result.relevanceScore)}% match
                          </Badge>
                        )}
                      </div>
                      <span className="text-xs text-muted-foreground">
                        {formatTimeAgo(result.createdAt)}
                      </span>
                    </div>
                    
                    <p className="text-sm text-gray-600 mt-1 line-clamp-2">
                      {result.content}
                    </p>
                    
                    {result.highlights && result.highlights.length > 0 && (
                      <div className="mt-2">
                        {result.highlights.map((highlight, index) => (
                          <p
                            key={index}
                            className="text-xs text-muted-foreground italic"
                            dangerouslySetInnerHTML={{ __html: highlight }}
                          />
                        ))}
                      </div>
                    )}
                    
                    {result.attachments && result.attachments.length > 0 && (
                      <div className="flex items-center space-x-1 mt-2">
                        <FileText className="w-3 h-3 text-gray-400" />
                        <span className="text-xs text-muted-foreground">
                          {result.attachments.length} attachment(s)
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Analytics Panel */}
      {showAnalytics && (
        <div className="absolute top-16 right-4 w-80 bg-card border border-border rounded-lg shadow-large z-50">
          <div className="p-4 border-b border-border">
            <h4 className="font-medium">Search Analytics</h4>
          </div>
          <div className="p-4 space-y-4">
            <div>
              <h5 className="text-sm font-medium mb-2">Results by Type</h5>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm">Messages</span>
                  <Badge variant="secondary">{stats.resultsByType.messages}</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Comments</span>
                  <Badge variant="secondary">{stats.resultsByType.comments}</Badge>
                </div>
              </div>
            </div>
            
            <div>
              <h5 className="text-sm font-medium mb-2">Top Users</h5>
              <div className="space-y-1">
                {Object.entries(stats.resultsByUser).slice(0, 5).map(([user, count]) => (
                  <div key={user} className="flex items-center justify-between">
                    <span className="text-sm">{user}</span>
                    <Badge variant="outline">{count}</Badge>
                  </div>
                ))}
              </div>
            </div>
            
            <div>
              <h5 className="text-sm font-medium mb-2">Top Rooms</h5>
              <div className="space-y-1">
                {Object.entries(stats.resultsByRoom).slice(0, 5).map(([room, count]) => (
                  <div key={room} className="flex items-center justify-between">
                    <span className="text-sm">{room}</span>
                    <Badge variant="outline">{count}</Badge>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Saved Searches Panel */}
      {showSavedSearches && (
        <div className="absolute top-16 right-4 w-64 bg-card border border-border rounded-lg shadow-large z-50">
          <div className="p-4 border-b border-border">
            <h4 className="font-medium">Saved Searches</h4>
          </div>
          <div className="max-h-64 overflow-y-auto">
            {savedSearches.length === 0 ? (
              <div className="p-4 text-center text-muted-foreground">
                <Bookmark className="w-8 h-8 mx-auto mb-2 opacity-50" />
                <p className="text-sm">No saved searches</p>
              </div>
            ) : (
              <div className="space-y-1">
                {savedSearches.map((search) => (
                  <div
                    key={search.id}
                    className="p-3 hover:bg-muted/50 cursor-pointer"
                    onClick={() => onLoadSavedSearch?.(search.id)}
                  >
                    <p className="text-sm font-medium">{search.name}</p>
                    <p className="text-xs text-muted-foreground">{search.filters.query}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Enhanced Analytics Panel */}
      {showAnalytics && stats.analytics && (
        <div className="absolute top-16 right-4 w-96 bg-card border border-border rounded-lg shadow-large z-50">
          <div className="p-4 border-b border-border">
            <div className="flex items-center justify-between">
              <h4 className="font-semibold text-card-foreground">Search Analytics</h4>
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
                <div className="text-2xl font-bold text-primary">{stats.analytics.totalSearches}</div>
                <div className="text-sm text-muted-foreground">Total Searches</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-primary">{stats.analytics.averageResponseTime}ms</div>
                <div className="text-sm text-muted-foreground">Avg Response Time</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-primary">{Math.round(stats.analytics.clickThroughRate * 100)}%</div>
                <div className="text-sm text-muted-foreground">Click Through Rate</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-primary">{stats.totalResults}</div>
                <div className="text-sm text-muted-foreground">Total Results</div>
              </div>
            </div>
            
            <div>
              <h5 className="text-sm font-medium mb-2 text-card-foreground">Popular Queries</h5>
              <div className="space-y-1">
                {stats.analytics.popularQueries.slice(0, 5).map((query, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">{query.query}</span>
                    <Badge variant="outline">{query.count}</Badge>
                  </div>
                ))}
              </div>
            </div>
            
            <div>
              <h5 className="text-sm font-medium mb-2 text-card-foreground">Top Results</h5>
              <div className="space-y-1">
                {stats.analytics.topResults.slice(0, 5).map((result, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Result {result.resultId}</span>
                    <Badge variant="outline">{result.clicks} clicks</Badge>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Permissions Panel */}
      {showPermissions && stats.permissions && (
        <div className="absolute top-16 right-4 w-80 bg-card border border-border rounded-lg shadow-large z-50">
          <div className="p-4 border-b border-border">
            <div className="flex items-center justify-between">
              <h4 className="font-semibold text-card-foreground">Search Permissions</h4>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setShowPermissions(false)}
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
          </div>
          <div className="p-4 space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-card-foreground">Can Search</span>
                {getPermissionIcon(stats.permissions.canSearch)}
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-card-foreground">Can View Analytics</span>
                {getPermissionIcon(stats.permissions.canViewAnalytics)}
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-card-foreground">Can Export Results</span>
                {getPermissionIcon(stats.permissions.canExportResults)}
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-card-foreground">Can Save Searches</span>
                {getPermissionIcon(stats.permissions.canSaveSearches)}
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-card-foreground">Can View Search History</span>
                {getPermissionIcon(stats.permissions.canViewSearchHistory)}
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-card-foreground">Can Manage Permissions</span>
                {getPermissionIcon(stats.permissions.canManagePermissions)}
              </div>
            </div>
            
            <div>
              <h5 className="text-sm font-medium mb-2 text-card-foreground">Restrictions</h5>
              <div className="space-y-2">
                <div>
                  <span className="text-sm text-muted-foreground">Max Results: </span>
                  <Badge variant="outline">{stats.permissions.maxResultsPerSearch}</Badge>
                </div>
                <div>
                  <span className="text-sm text-muted-foreground">Restricted Rooms: </span>
                  <Badge variant="outline">{stats.permissions.restrictedRooms.length}</Badge>
                </div>
                <div>
                  <span className="text-sm text-muted-foreground">Restricted Users: </span>
                  <Badge variant="outline">{stats.permissions.restrictedUsers.length}</Badge>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Search History Panel */}
      {showSearchHistory && (
        <div className="absolute top-16 right-4 w-80 bg-card border border-border rounded-lg shadow-large z-50">
          <div className="p-4 border-b border-border">
            <div className="flex items-center justify-between">
              <h4 className="font-semibold text-card-foreground">Search History</h4>
              <div className="flex items-center space-x-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={handleClearSearchHistory}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setShowSearchHistory(false)}
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>
          <div className="max-h-96 overflow-y-auto">
            {searchHistory.length === 0 ? (
              <div className="p-4 text-center text-muted-foreground">
                <Clock className="w-8 h-8 mx-auto mb-2 opacity-50" />
                <p className="text-sm">No search history</p>
              </div>
            ) : (
              <div className="space-y-1">
                {searchHistory.map((search) => (
                  <div key={search.id} className="p-3 border-b border-border">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h5 className="font-medium text-card-foreground">{search.query}</h5>
                        <p className="text-sm text-muted-foreground">{search.resultsCount} results</p>
                      </div>
                      <span className="text-xs text-muted-foreground">{formatTimeAgo(search.createdAt)}</span>
                    </div>
                    
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>By {search.userName}</span>
                      <span>{search.searchTime}ms</span>
                    </div>
                    
                    {search.clickedResults.length > 0 && (
                      <div className="mt-2">
                        <span className="text-xs text-muted-foreground">Clicked: {search.clickedResults.length} results</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Export Modal */}
      {showExportModal && (
        <div className="absolute top-16 right-4 w-80 bg-card border border-border rounded-lg shadow-large z-50">
          <div className="p-4 border-b border-border">
            <div className="flex items-center justify-between">
              <h4 className="font-semibold text-card-foreground">Export Results</h4>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setShowExportModal(false)}
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
          </div>
          <div className="p-4 space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2 text-card-foreground">Export Format</label>
              <select
                value={exportSettings.format}
                onChange={(e) => setExportSettings(prev => ({ ...prev, format: e.target.value as 'csv' | 'json' | 'pdf' | 'xlsx' }))}
                className="w-full px-3 py-2 border border-input bg-background rounded text-sm text-card-foreground"
              >
                <option value="csv">CSV</option>
                <option value="json">JSON</option>
                <option value="pdf">PDF</option>
                <option value="xlsx">Excel</option>
              </select>
            </div>
            
            <div className="space-y-2">
              <label className="flex items-center space-x-2 text-card-foreground">
                <input
                  type="checkbox"
                  checked={exportSettings.includeMetadata}
                  onChange={(e) => setExportSettings(prev => ({ ...prev, includeMetadata: e.target.checked }))}
                  className="rounded border-input text-primary focus:ring-primary"
                />
                <span className="text-sm">Include Metadata</span>
              </label>
              
              <label className="flex items-center space-x-2 text-card-foreground">
                <input
                  type="checkbox"
                  checked={exportSettings.includeAttachments}
                  onChange={(e) => setExportSettings(prev => ({ ...prev, includeAttachments: e.target.checked }))}
                  className="rounded border-input text-primary focus:ring-primary"
                />
                <span className="text-sm">Include Attachments</span>
              </label>
              
              <label className="flex items-center space-x-2 text-card-foreground">
                <input
                  type="checkbox"
                  checked={exportSettings.includeAnalytics}
                  onChange={(e) => setExportSettings(prev => ({ ...prev, includeAnalytics: e.target.checked }))}
                  className="rounded border-input text-primary focus:ring-primary"
                />
                <span className="text-sm">Include Analytics</span>
              </label>
            </div>
            
            <div className="flex items-center space-x-2">
              <Button
                size="sm"
                onClick={handleExportResults}
                className="flex-1"
              >
                <Download className="w-4 h-4 mr-2" />
                Export Results
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => setShowExportModal(false)}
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
