/**
 * File Collaboration & Version Control UI Component
 * 
 * Advanced file collaboration with version control, comments, and real-time editing
 */

'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { Badge } from '@/components/common/Badge';
import { Input } from '@/components/common/Input';
import { 
  FileText, 
  FileImage, 
  FileVideo, 
  FileAudio, 
  File, 
  Folder, 
  FolderOpen, 
  Upload, 
  Download, 
  Share2, 
  Edit, 
  Trash2, 
  Copy, 
  Move, 
  History, 
  GitBranch, 
  GitCommit, 
  GitMerge, 
  Users, 
  Eye, 
  Lock, 
  Unlock, 
  Star, 
  Heart, 
  MessageSquare, 
  AlertCircle, 
  CheckCircle, 
  Clock, 
  User, 
  Settings, 
  Search, 
  Filter, 
  SortAsc, 
  SortDesc, 
  Grid, 
  List, 
  MoreHorizontal, 
  Plus, 
  Minus, 
  ArrowUp, 
  ArrowDown, 
  RefreshCw, 
  Save, 
  Undo, 
  Redo, 
  Maximize, 
  Minimize, 
  ExternalLink, 
  Link, 
  Bookmark, 
  Tag, 
  Calendar, 
  BarChart3, 
  PieChart, 
  TrendingUp, 
  Activity, 
  Zap, 
  Shield, 
  Key, 
  Globe, 
  Smartphone, 
  Monitor, 
  Tablet,
  X
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface FileVersion {
  id: string;
  version: string;
  fileName: string;
  fileSize: number;
  mimeType: string;
  uploadedBy: string;
  uploadedByName: string;
  uploadedAt: Date;
  changes: string;
  isCurrent: boolean;
  downloadUrl: string;
  previewUrl?: string;
}

interface FileCollaborator {
  id: string;
  name: string;
  avatar?: string;
  role: 'owner' | 'editor' | 'viewer' | 'commenter';
  permissions: {
    canView: boolean;
    canEdit: boolean;
    canComment: boolean;
    canShare: boolean;
    canDelete: boolean;
  };
  lastActive: Date;
  isOnline: boolean;
}

interface FileComment {
  id: string;
  content: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  createdAt: Date;
  updatedAt: Date;
  isResolved: boolean;
  replies: FileComment[];
  position?: {
    page: number;
    x: number;
    y: number;
  };
}

interface CollaborativeFile {
  id: string;
  name: string;
  type: 'document' | 'image' | 'video' | 'audio' | 'spreadsheet' | 'presentation' | 'pdf' | 'other';
  mimeType: string;
  size: number;
  url: string;
  previewUrl?: string;
  thumbnailUrl?: string;
  ownerId: string;
  ownerName: string;
  ownerAvatar?: string;
  createdAt: Date;
  updatedAt: Date;
  versions: FileVersion[];
  collaborators: FileCollaborator[];
  comments: FileComment[];
  tags: string[];
  isPublic: boolean;
  isLocked: boolean;
  lockedBy?: string;
  lockedAt?: Date;
  downloadCount: number;
  viewCount: number;
  shareCount: number;
  folderId?: string;
  folderName?: string;
  permissions: {
    canView: boolean;
    canEdit: boolean;
    canComment: boolean;
    canShare: boolean;
    canDelete: boolean;
    canManageVersions: boolean;
  };
  // Enhanced features
  tracking?: {
    lastViewed?: Date;
    lastDownloaded?: Date;
    lastShared?: Date;
    lastEdited?: Date;
    accessFrequency: 'low' | 'medium' | 'high';
    userSessions: number;
  };
  analytics?: {
    accessPatterns: {
      hourly: Record<string, number>;
      daily: Record<string, number>;
      weekly: Record<string, number>;
    };
    userEngagement: {
      activeUsers: number;
      averageSessionTime: number;
      bounceRate: number;
    };
    performance: {
      loadTime: number;
      errorRate: number;
      uptime: number;
    };
  };
  sharing?: {
    publicLink?: string;
    passwordProtected?: boolean;
    expirationDate?: Date;
    downloadLimit?: number;
    allowedDomains?: string[];
    requireSignIn: boolean;
    sharePermissions: {
      canView: boolean;
      canDownload: boolean;
      canComment: boolean;
    };
  };
}

interface GenericFileCollaborationProps {
  files: CollaborativeFile[];
  currentUser: { id: string; name: string; avatar?: string };
  onUploadFile?: (file: File, folderId?: string) => void;
  onDownloadFile?: (fileId: string, versionId?: string) => void;
  onShareFile?: (fileId: string, permissions: any) => void;
  onEditFile?: (fileId: string) => void;
  onDeleteFile?: (fileId: string) => void;
  onRenameFile?: (fileId: string, newName: string) => void;
  onMoveFile?: (fileId: string, folderId: string) => void;
  onCopyFile?: (fileId: string) => void;
  onAddComment?: (fileId: string, content: string, position?: any) => void;
  onResolveComment?: (commentId: string) => void;
  onReplyToComment?: (commentId: string, content: string) => void;
  onAddCollaborator?: (fileId: string, userId: string, role: string) => void;
  onRemoveCollaborator?: (fileId: string, userId: string) => void;
  onUpdatePermissions?: (fileId: string, userId: string, permissions: any) => void;
  onCreateVersion?: (fileId: string, file: File, changes: string) => void;
  onRestoreVersion?: (fileId: string, versionId: string) => void;
  onLockFile?: (fileId: string) => void;
  onUnlockFile?: (fileId: string) => void;
  onViewAnalytics?: (fileId: string) => void;
  onUpdateTracking?: (fileId: string, tracking: CollaborativeFile['tracking']) => void;
  onUpdateSharing?: (fileId: string, sharing: CollaborativeFile['sharing']) => void;
  onGeneratePublicLink?: (fileId: string) => void;
  onRevokeAccess?: (fileId: string, userId: string) => void;
  className?: string;
  theme?: 'default' | 'minimal' | 'modern' | 'dark';
  size?: 'sm' | 'md' | 'lg';
  enableUpload?: boolean;
  enableVersionControl?: boolean;
  enableComments?: boolean;
  enableCollaboration?: boolean;
  enableRealTime?: boolean;
  enableAnalytics?: boolean;
  enableTracking?: boolean;
  enablePublicSharing?: boolean;
}

export default function GenericFileCollaboration({
  files,
  currentUser,
  onUploadFile,
  onDownloadFile,
  onShareFile,
  onEditFile,
  onDeleteFile,
  onRenameFile,
  onMoveFile,
  onCopyFile,
  onAddComment,
  onResolveComment,
  onReplyToComment,
  onAddCollaborator,
  onRemoveCollaborator,
  onUpdatePermissions,
  onCreateVersion,
  onRestoreVersion,
  onLockFile,
  onUnlockFile,
  onViewAnalytics,
  onUpdateTracking,
  onUpdateSharing,
  onGeneratePublicLink,
  onRevokeAccess,
  className = '',
  theme = 'default',
  size = 'md',
  enableUpload = true,
  enableVersionControl = true,
  enableComments = true,
  enableCollaboration = true,
  enableRealTime = true,
  enableAnalytics = true,
  enableTracking = true,
  enablePublicSharing = true
}: GenericFileCollaborationProps) {
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [sortBy, setSortBy] = useState<'name' | 'date' | 'size' | 'type'>('name');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [filterType, setFilterType] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFiles, setSelectedFiles] = useState<string[]>([]);
  const [showUpload, setShowUpload] = useState(false);
  const [showVersionHistory, setShowVersionHistory] = useState<string | null>(null);
  const [showComments, setShowComments] = useState<string | null>(null);
  const [showCollaborators, setShowCollaborators] = useState<string | null>(null);
  const [showAnalytics, setShowAnalytics] = useState(false);
  const [showTracking, setShowTracking] = useState(false);
  const [showSharing, setShowSharing] = useState(false);
  const [selectedFile, setSelectedFile] = useState<CollaborativeFile | null>(null);
  const [draggedFile, setDraggedFile] = useState<string | null>(null);

  // Filter and sort files
  const filteredFiles = files
    .filter(file => {
      if (searchQuery) {
        return file.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
               file.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
      }
      return true;
    })
    .filter(file => {
      if (filterType !== 'all') {
        return file.type === filterType;
      }
      return true;
    })
    .sort((a, b) => {
      let comparison = 0;
      switch (sortBy) {
        case 'name':
          comparison = a.name.localeCompare(b.name);
          break;
        case 'date':
          comparison = b.updatedAt.getTime() - a.updatedAt.getTime();
          break;
        case 'size':
          comparison = b.size - a.size;
          break;
        case 'type':
          comparison = a.type.localeCompare(b.type);
          break;
      }
      return sortOrder === 'asc' ? comparison : -comparison;
    });

  // Handle file selection
  const handleFileSelect = (fileId: string) => {
    setSelectedFiles(prev =>
      prev.includes(fileId)
        ? prev.filter(id => id !== fileId)
        : [...prev, fileId]
    );
  };

  const handleSelectAll = () => {
    if (selectedFiles.length === filteredFiles.length) {
      setSelectedFiles([]);
    } else {
      setSelectedFiles(filteredFiles.map(f => f.id));
    }
  };

  // Handle file upload
  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files) {
      Array.from(files).forEach(file => {
        onUploadFile?.(file);
      });
    }
  };

  // Handle drag and drop
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const files = e.dataTransfer.files;
    if (files) {
      Array.from(files).forEach(file => {
        onUploadFile?.(file);
      });
    }
  };

  // Get file type icon
  const getFileTypeIcon = (type: string) => {
    switch (type) {
      case 'document': return <FileText className="w-4 h-4" />;
      case 'image': return <FileImage className="w-4 h-4" />;
      case 'video': return <FileVideo className="w-4 h-4" />;
      case 'audio': return <FileAudio className="w-4 h-4" />;
      case 'spreadsheet': return <FileText className="w-4 h-4" />;
      case 'presentation': return <FileText className="w-4 h-4" />;
      case 'pdf': return <FileText className="w-4 h-4" />;
      default: return <File className="w-4 h-4" />;
    }
  };

  // Get file type color
  const getFileTypeColor = (type: string) => {
    switch (type) {
      case 'document': return 'bg-blue-500';
      case 'image': return 'bg-green-500';
      case 'video': return 'bg-purple-500';
      case 'audio': return 'bg-orange-500';
      case 'spreadsheet': return 'bg-yellow-500';
      case 'presentation': return 'bg-red-500';
      case 'pdf': return 'bg-red-600';
      default: return 'bg-muted/500';
    }
  };

  // Format file size
  const formatFileSize = (bytes: number) => {
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    if (bytes === 0) return '0 Bytes';
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
  };

  // Format time ago
  const formatTimeAgo = (date: Date) => {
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

  // Enhanced functionality for missing features
  const handleViewAnalytics = (fileId: string) => {
    const file = files.find(f => f.id === fileId);
    if (file) {
      setSelectedFile(file);
      setShowAnalytics(true);
      onViewAnalytics?.(file.id);
    }
  };

  const handleViewTracking = (fileId: string) => {
    const file = files.find(f => f.id === fileId);
    if (file) {
      setSelectedFile(file);
      setShowTracking(true);
    }
  };

  const handleViewSharing = (fileId: string) => {
    const file = files.find(f => f.id === fileId);
    if (file) {
      setSelectedFile(file);
      setShowSharing(true);
    }
  };

  const handleGeneratePublicLink = (fileId: string) => {
    onGeneratePublicLink?.(fileId);
  };

  const handleUpdateTracking = (fileId: string, tracking: CollaborativeFile['tracking']) => {
    onUpdateTracking?.(fileId, tracking);
  };

  const handleUpdateSharing = (fileId: string, sharing: CollaborativeFile['sharing']) => {
    onUpdateSharing?.(fileId, sharing);
  };

  const getAccessFrequencyColor = (frequency?: string) => {
    switch (frequency) {
      case 'high': return 'text-green-600 bg-green-50';
      case 'medium': return 'text-yellow-600 bg-yellow-50';
      case 'low': return 'text-red-600 bg-red-50';
      default: return 'text-muted-foreground bg-muted';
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
          <Folder className="w-5 h-5" />
          <div>
            <h3 className="font-medium">File Collaboration</h3>
            <p className="text-sm text-muted-foreground">{filteredFiles.length} files</p>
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
          
          {enableUpload && (
            <Button
              size="sm"
              onClick={() => setShowUpload(!showUpload)}
            >
              <Upload className="w-4 h-4" />
            </Button>
          )}
        </div>
      </div>

      {/* Toolbar */}
      <div className="flex items-center justify-between p-4 border-b border-border">
        <div className="flex items-center space-x-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              placeholder="Search files..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 w-64"
            />
          </div>
          
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded text-sm"
          >
            <option value="all">All Types</option>
            <option value="document">Documents</option>
            <option value="image">Images</option>
            <option value="video">Videos</option>
            <option value="audio">Audio</option>
            <option value="spreadsheet">Spreadsheets</option>
            <option value="presentation">Presentations</option>
            <option value="pdf">PDFs</option>
          </select>
          
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="px-3 py-2 border border-gray-300 rounded text-sm"
          >
            <option value="name">Name</option>
            <option value="date">Date</option>
            <option value="size">Size</option>
            <option value="type">Type</option>
          </select>
          
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
          >
            {sortOrder === 'asc' ? <SortAsc className="w-4 h-4" /> : <SortDesc className="w-4 h-4" />}
          </Button>
        </div>
        
        <div className="flex items-center space-x-2">
          <Button
            size="sm"
            variant={viewMode === 'grid' ? 'default' : 'ghost'}
            onClick={() => setViewMode('grid')}
          >
            <Grid className="w-4 h-4" />
          </Button>
          <Button
            size="sm"
            variant={viewMode === 'list' ? 'default' : 'ghost'}
            onClick={() => setViewMode('list')}
          >
            <List className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Upload Area */}
      {showUpload && (
        <div 
          className="p-8 border-b border-border bg-muted/50 border-2 border-dashed border-gray-300"
          onDragOver={handleDragOver}
          onDrop={handleDrop}
        >
          <div className="text-center">
            <Upload className="w-12 h-12 mx-auto mb-4 text-gray-400" />
            <p className="text-lg font-medium mb-2">Upload Files</p>
            <p className="text-sm text-gray-600 mb-4">
              Drag and drop files here or click to browse
            </p>
            <input
              type="file"
              multiple
              onChange={handleFileUpload}
              className="hidden"
              id="file-upload"
            />
            <label htmlFor="file-upload">
              <Button asChild>
                <span>Choose Files</span>
              </Button>
            </label>
          </div>
        </div>
      )}

      {/* Files List */}
      <div className="flex-1 overflow-y-auto p-4">
        {filteredFiles.length === 0 ? (
          <div className="flex items-center justify-center h-full text-muted-foreground">
            <div className="text-center">
              <Folder className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>No files found</p>
              <p className="text-sm">Upload files to get started</p>
            </div>
          </div>
        ) : (
          <div className={cn(
            viewMode === 'grid' 
              ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4'
              : 'space-y-2'
          )}>
            {filteredFiles.map((file) => (
              <Card 
                key={file.id} 
                className={cn(
                  'hover:shadow-md transition-shadow cursor-pointer',
                  selectedFiles.includes(file.id) && 'ring-2 ring-blue-500'
                )}
                onClick={() => handleFileSelect(file.id)}
              >
                <CardContent className="p-4">
                  {viewMode === 'grid' ? (
                    // Grid View
                    <div className="text-center">
                      <div className={cn(
                        'w-12 h-12 mx-auto mb-3 rounded-lg flex items-center justify-center text-white',
                        getFileTypeColor(file.type)
                      )}>
                        {getFileTypeIcon(file.type)}
                      </div>
                      
                      <h4 className="font-medium text-sm mb-1 truncate">{file.name}</h4>
                      <p className="text-xs text-muted-foreground mb-2">{formatFileSize(file.size)}</p>
                      
                      <div className="flex items-center justify-center space-x-1 mb-2">
                        {file.isLocked && <Lock className="w-3 h-3 text-red-500" />}
                        {file.isPublic && <Globe className="w-3 h-3 text-green-500" />}
                        {file.collaborators.length > 1 && <Users className="w-3 h-3 text-blue-500" />}
                        {file.comments.length > 0 && <MessageSquare className="w-3 h-3 text-orange-500" />}
                      </div>
                      
                      <div className="flex items-center justify-center space-x-1">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={(e) => {
                            e.stopPropagation();
                            onDownloadFile?.(file.id);
                          }}
                        >
                          <Download className="w-3 h-3" />
                        </Button>
                        
                        {file.permissions.canEdit && (
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={(e) => {
                              e.stopPropagation();
                              onEditFile?.(file.id);
                            }}
                          >
                            <Edit className="w-3 h-3" />
                          </Button>
                        )}
                        
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={(e) => {
                            e.stopPropagation();
                            setShowVersionHistory(file.id);
                          }}
                        >
                          <History className="w-3 h-3" />
                        </Button>
                        
                        {enableAnalytics && (
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleViewAnalytics(file.id);
                            }}
                          >
                            <BarChart3 className="w-3 h-3" />
                          </Button>
                        )}
                        
                        {enableTracking && (
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleViewTracking(file.id);
                            }}
                          >
                            <Eye className="w-3 h-3" />
                          </Button>
                        )}
                        
                        {enablePublicSharing && (
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleViewSharing(file.id);
                            }}
                          >
                            <Share2 className="w-3 h-3" />
                          </Button>
                        )}
                      </div>
                    </div>
                  ) : (
                    // List View
                    <div className="flex items-center space-x-3">
                      <div className={cn(
                        'w-8 h-8 rounded flex items-center justify-center text-white',
                        getFileTypeColor(file.type)
                      )}>
                        {getFileTypeIcon(file.type)}
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <h4 className="font-medium text-sm truncate">{file.name}</h4>
                        <p className="text-xs text-muted-foreground">
                          {formatFileSize(file.size)} • {formatTimeAgo(file.updatedAt)}
                        </p>
                      </div>
                      
                      <div className="flex items-center space-x-1">
                        {file.isLocked && <Lock className="w-4 h-4 text-red-500" />}
                        {file.isPublic && <Globe className="w-4 h-4 text-green-500" />}
                        {file.collaborators.length > 1 && <Users className="w-4 h-4 text-blue-500" />}
                        {file.comments.length > 0 && <MessageSquare className="w-4 h-4 text-orange-500" />}
                      </div>
                      
                      <div className="flex items-center space-x-1">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={(e) => {
                            e.stopPropagation();
                            onDownloadFile?.(file.id);
                          }}
                        >
                          <Download className="w-4 h-4" />
                        </Button>
                        
                        {file.permissions.canEdit && (
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={(e) => {
                              e.stopPropagation();
                              onEditFile?.(file.id);
                            }}
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                        )}
                        
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={(e) => {
                            e.stopPropagation();
                            setShowVersionHistory(file.id);
                          }}
                        >
                          <History className="w-4 h-4" />
                        </Button>
                        
                        {enableAnalytics && (
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleViewAnalytics(file.id);
                            }}
                          >
                            <BarChart3 className="w-4 h-4" />
                          </Button>
                        )}
                        
                        {enableTracking && (
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleViewTracking(file.id);
                            }}
                          >
                            <Eye className="w-4 h-4" />
                          </Button>
                        )}
                        
                        {enablePublicSharing && (
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleViewSharing(file.id);
                            }}
                          >
                            <Share2 className="w-4 h-4" />
                          </Button>
                        )}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Version History Panel */}
      {showVersionHistory && (
        <div className="absolute top-16 right-4 w-96 bg-card border border-border rounded-lg shadow-large z-50">
          <div className="p-4 border-b border-border">
            <div className="flex items-center justify-between">
              <h4 className="font-medium">Version History</h4>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setShowVersionHistory(null)}
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
          </div>
          <div className="max-h-96 overflow-y-auto">
            {files.find(f => f.id === showVersionHistory)?.versions.map((version) => (
              <div key={version.id} className="p-3 border-b border-gray-100">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center space-x-2">
                    <Badge variant={version.isCurrent ? "default" : "secondary"}>
                      v{version.version}
                    </Badge>
                    {version.isCurrent && (
                      <Badge variant="outline" className="text-xs">Current</Badge>
                    )}
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {formatTimeAgo(version.uploadedAt)}
                  </span>
                </div>
                
                <p className="text-sm text-gray-600 mb-2">{version.changes}</p>
                
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>By {version.uploadedByName}</span>
                  <span>{formatFileSize(version.fileSize)}</span>
                </div>
                
                <div className="flex items-center space-x-2 mt-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => onDownloadFile?.(showVersionHistory, version.id)}
                    className="text-xs"
                  >
                    <Download className="w-3 h-3 mr-1" />
                    Download
                  </Button>
                  
                  {!version.isCurrent && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => onRestoreVersion?.(showVersionHistory, version.id)}
                      className="text-xs"
                    >
                      <RefreshCw className="w-3 h-3 mr-1" />
                      Restore
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Analytics Panel */}
      {showAnalytics && (
        <div className="absolute top-16 right-4 w-80 bg-card border border-border rounded-lg shadow-large z-50">
          <div className="p-4 border-b border-border">
            <h4 className="font-medium">File Analytics</h4>
          </div>
          <div className="p-4 space-y-4">
            <div>
              <h5 className="text-sm font-medium mb-2">Storage Usage</h5>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm">Total Files</span>
                  <Badge variant="secondary">{files.length}</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Total Size</span>
                  <Badge variant="secondary">
                    {formatFileSize(files.reduce((sum, f) => sum + f.size, 0))}
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Total Downloads</span>
                  <Badge variant="secondary">
                    {files.reduce((sum, f) => sum + f.downloadCount, 0)}
                  </Badge>
                </div>
              </div>
            </div>
            
            <div>
              <h5 className="text-sm font-medium mb-2">File Types</h5>
              <div className="space-y-1">
                {Array.from(new Set(files.map(f => f.type))).map(type => {
                  const count = files.filter(f => f.type === type).length;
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
              <h5 className="text-sm font-medium mb-2">Collaboration Stats</h5>
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-sm">Shared Files</span>
                  <Badge variant="outline">
                    {files.filter(f => f.collaborators.length > 1).length}
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Files with Comments</span>
                  <Badge variant="outline">
                    {files.filter(f => f.comments.length > 0).length}
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Locked Files</span>
                  <Badge variant="outline">
                    {files.filter(f => f.isLocked).length}
                  </Badge>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tracking Panel */}
      {showTracking && selectedFile && (
        <div className="absolute top-16 right-4 w-80 bg-card border border-border rounded-lg shadow-large z-50">
          <div className="p-4 border-b border-border">
            <div className="flex items-center justify-between">
              <h4 className="font-semibold text-card-foreground">File Tracking</h4>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setShowTracking(false)}
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
          </div>
          <div className="p-4 space-y-4">
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium mb-2 text-card-foreground">Access Frequency</label>
                <Badge className={cn("text-xs", getAccessFrequencyColor(selectedFile.tracking?.accessFrequency))}>
                  {selectedFile.tracking?.accessFrequency || 'low'}
                </Badge>
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-2 text-card-foreground">Last Activities</label>
                <div className="space-y-2">
                  {selectedFile.tracking?.lastViewed && (
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Last Viewed</span>
                      <span className="text-card-foreground">{formatTimeAgo(selectedFile.tracking.lastViewed)}</span>
                    </div>
                  )}
                  {selectedFile.tracking?.lastDownloaded && (
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Last Downloaded</span>
                      <span className="text-card-foreground">{formatTimeAgo(selectedFile.tracking.lastDownloaded)}</span>
                    </div>
                  )}
                  {selectedFile.tracking?.lastShared && (
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Last Shared</span>
                      <span className="text-card-foreground">{formatTimeAgo(selectedFile.tracking.lastShared)}</span>
                    </div>
                  )}
                  {selectedFile.tracking?.lastEdited && (
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Last Edited</span>
                      <span className="text-card-foreground">{formatTimeAgo(selectedFile.tracking.lastEdited)}</span>
                    </div>
                  )}
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-2 text-card-foreground">User Sessions</label>
                <div className="text-center">
                  <div className="text-2xl font-bold text-primary">{selectedFile.tracking?.userSessions || 0}</div>
                  <div className="text-sm text-muted-foreground">Total Sessions</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Sharing Panel */}
      {showSharing && selectedFile && (
        <div className="absolute top-16 right-4 w-80 bg-card border border-border rounded-lg shadow-large z-50">
          <div className="p-4 border-b border-border">
            <div className="flex items-center justify-between">
              <h4 className="font-semibold text-card-foreground">File Sharing</h4>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setShowSharing(false)}
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
          </div>
          <div className="p-4 space-y-4">
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium mb-2 text-card-foreground">Public Link</label>
                {selectedFile.sharing?.publicLink ? (
                  <div className="flex items-center space-x-2">
                    <Input
                      value={selectedFile.sharing.publicLink}
                      readOnly
                      className="text-sm"
                    />
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => navigator.clipboard.writeText(selectedFile.sharing?.publicLink || '')}
                    >
                      <Copy className="w-4 h-4" />
                    </Button>
                  </div>
                ) : (
                  <Button
                    size="sm"
                    onClick={() => handleGeneratePublicLink(selectedFile.id)}
                    className="w-full"
                  >
                    <Link className="w-4 h-4 mr-2" />
                    Generate Public Link
                  </Button>
                )}
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-2 text-card-foreground">Sharing Settings</label>
                <div className="space-y-2">
                  <label className="flex items-center space-x-2 text-card-foreground">
                    <input
                      type="checkbox"
                      checked={selectedFile.sharing?.passwordProtected || false}
                      onChange={(e) => {
                        const updatedSharing = {
                          ...selectedFile.sharing,
                          passwordProtected: e.target.checked,
                          requireSignIn: selectedFile.sharing?.requireSignIn || false,
                          sharePermissions: selectedFile.sharing?.sharePermissions || {
                            canView: true,
                            canDownload: true,
                            canComment: false
                          }
                        };
                        handleUpdateSharing(selectedFile.id, updatedSharing);
                      }}
                      className="rounded border-input text-primary focus:ring-primary"
                    />
                    <span className="text-sm">Password Protected</span>
                  </label>
                  
                  <label className="flex items-center space-x-2 text-card-foreground">
                    <input
                      type="checkbox"
                      checked={selectedFile.sharing?.requireSignIn || false}
                      onChange={(e) => {
                        const updatedSharing = {
                          ...selectedFile.sharing,
                          requireSignIn: e.target.checked,
                          passwordProtected: selectedFile.sharing?.passwordProtected || false,
                          sharePermissions: selectedFile.sharing?.sharePermissions || {
                            canView: true,
                            canDownload: true,
                            canComment: false
                          }
                        };
                        handleUpdateSharing(selectedFile.id, updatedSharing);
                      }}
                      className="rounded border-input text-primary focus:ring-primary"
                    />
                    <span className="text-sm">Require Sign In</span>
                  </label>
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-2 text-card-foreground">Download Limit</label>
                <Input
                  type="number"
                  placeholder="Unlimited"
                  value={selectedFile.sharing?.downloadLimit || ''}
                  onChange={(e) => {
                    const updatedSharing = {
                      ...selectedFile.sharing,
                      downloadLimit: e.target.value ? parseInt(e.target.value) : undefined,
                      requireSignIn: selectedFile.sharing?.requireSignIn || false,
                      passwordProtected: selectedFile.sharing?.passwordProtected || false,
                      sharePermissions: selectedFile.sharing?.sharePermissions || {
                        canView: true,
                        canDownload: true,
                        canComment: false
                      }
                    };
                    handleUpdateSharing(selectedFile.id, updatedSharing);
                  }}
                  className="text-sm"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-2 text-card-foreground">Expiration Date</label>
                <Input
                  type="datetime-local"
                  value={selectedFile.sharing?.expirationDate ? new Date(selectedFile.sharing.expirationDate).toISOString().slice(0, 16) : ''}
                  onChange={(e) => {
                    const updatedSharing = {
                      ...selectedFile.sharing,
                      expirationDate: e.target.value ? new Date(e.target.value) : undefined,
                      requireSignIn: selectedFile.sharing?.requireSignIn || false,
                      passwordProtected: selectedFile.sharing?.passwordProtected || false,
                      sharePermissions: selectedFile.sharing?.sharePermissions || {
                        canView: true,
                        canDownload: true,
                        canComment: false
                      }
                    };
                    handleUpdateSharing(selectedFile.id, updatedSharing);
                  }}
                  className="text-sm"
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
