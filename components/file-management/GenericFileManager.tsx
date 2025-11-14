/**
 * Generic Reusable File Manager Component
 * 
 * A production-ready file browser and organization system that can be used in any project.
 * Features: File browsing, organization, search, bulk operations, context menus
 * 
 * Usage:
 * <GenericFileManager
 *   files={files}
 *   onFileSelect={handleFileSelect}
 *   onFileMove={handleFileMove}
 *   onFileDelete={handleFileDelete}
 *   viewMode="grid"
 * />
 */

'use client';

import React, { useState, useCallback, useMemo } from 'react';
import {
  Folder,
  File,
  Image,
  FileText,
  Video,
  Music,
  Archive,
  Search,
  Grid3X3,
  List,
  MoreVertical,
  Download,
  Trash2,
  Edit,
  Copy,
  Move,
  Share,
  Eye,
  Star,
  Calendar,
  User,
  Filter,
  SortAsc,
  SortDesc
} from 'lucide-react';
import { cn } from '@/lib/utils';

// ============================================================================
// TYPES & INTERFACES
// ============================================================================

export interface FileSystemItem {
  id: string;
  name: string;
  type: 'file' | 'folder';
  mimeType?: string;
  size?: number;
  path: string;
  parentId?: string;
  children?: FileSystemItem[];
  createdAt: Date;
  updatedAt: Date;
  createdBy?: string;
  updatedBy?: string;
  isStarred?: boolean;
  isShared?: boolean;
  permissions?: {
    canRead: boolean;
    canWrite: boolean;
    canDelete: boolean;
    canShare: boolean;
  };
  metadata?: {
    thumbnail?: string;
    description?: string;
    tags?: string[];
    version?: string;
  };
}

export interface FileManagerConfig {
  viewMode?: 'grid' | 'list' | 'compact';
  sortBy?: 'name' | 'size' | 'date' | 'type';
  sortOrder?: 'asc' | 'desc';
  showThumbnails?: boolean;
  showFileInfo?: boolean;
  allowMultiSelect?: boolean;
  allowDragDrop?: boolean;
  allowContextMenu?: boolean;
  allowSearch?: boolean;
  allowFilter?: boolean;
  pageSize?: number;
  enablePagination?: boolean;
}

export interface FileManagerProps {
  files: FileSystemItem[];
  onFileSelect?: (file: FileSystemItem) => void;
  onFileOpen?: (file: FileSystemItem) => void;
  onFileEdit?: (file: FileSystemItem) => void;
  onFileDelete?: (fileId: string) => void;
  onFileMove?: (fileId: string, newPath: string) => void;
  onFileCopy?: (fileId: string) => void;
  onFileShare?: (fileId: string) => void;
  onFileStar?: (fileId: string, starred: boolean) => void;
  onFolderCreate?: (name: string, parentId?: string) => void;
  onFileUpload?: (files: File[], parentId?: string) => void;
  config?: FileManagerConfig;
  className?: string;
  theme?: 'default' | 'minimal' | 'modern' | 'dark';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  emptyMessage?: string;
}

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

const getFileIcon = (item: FileSystemItem) => {
  if (item.type === 'folder') return Folder;
  
  const mimeType = item.mimeType || '';
  if (mimeType.startsWith('image/')) return Image;
  if (mimeType.startsWith('video/')) return Video;
  if (mimeType.startsWith('audio/')) return Music;
  if (mimeType.includes('pdf') || mimeType.includes('document')) return FileText;
  if (mimeType.includes('zip') || mimeType.includes('rar')) return Archive;
  return File;
};

const formatDate = (date: Date): string => {
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }).format(date);
};

// ============================================================================
// MAIN COMPONENT
// ============================================================================

export function GenericFileManager({
  files,
  onFileSelect,
  onFileOpen,
  onFileEdit,
  onFileDelete,
  onFileMove,
  onFileCopy,
  onFileShare,
  onFileStar,
  onFolderCreate,
  onFileUpload,
  config = {},
  className,
  theme = 'default',
  size = 'md',
  loading = false,
  emptyMessage = 'No files found'
}: FileManagerProps) {
  const [selectedFiles, setSelectedFiles] = useState<Set<string>>(new Set());
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState(config.sortBy || 'name');
  const [sortOrder, setSortOrder] = useState(config.sortOrder || 'asc');
  const [viewMode, setViewMode] = useState(config.viewMode || 'grid');
  const [currentPage, setCurrentPage] = useState(1);
  const [contextMenu, setContextMenu] = useState<{
    x: number;
    y: number;
    file: FileSystemItem;
  } | null>(null);

  const {
    showThumbnails = true,
    showFileInfo = true,
    allowMultiSelect = true,
    allowDragDrop = true,
    allowContextMenu = true,
    allowSearch = true,
    allowFilter = true,
    pageSize = 20,
    enablePagination = true
  } = config;

  // Filter and sort files
  const filteredAndSortedFiles = useMemo(() => {
    let result = [...files];

    // Search filter
    if (searchTerm) {
      result = result.filter(file =>
        file.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        file.metadata?.tags?.some(tag => 
          tag.toLowerCase().includes(searchTerm.toLowerCase())
        )
      );
    }

    // Sort
    result.sort((a, b) => {
      let aVal: any, bVal: any;
      
      switch (sortBy) {
        case 'name':
          aVal = a.name.toLowerCase();
          bVal = b.name.toLowerCase();
          break;
        case 'size':
          aVal = a.size || 0;
          bVal = b.size || 0;
          break;
        case 'date':
          aVal = a.updatedAt.getTime();
          bVal = b.updatedAt.getTime();
          break;
        case 'type':
          aVal = a.mimeType || '';
          bVal = b.mimeType || '';
          break;
        default:
          aVal = a.name.toLowerCase();
          bVal = b.name.toLowerCase();
      }

      if (aVal < bVal) return sortOrder === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });

    return result;
  }, [files, searchTerm, sortBy, sortOrder]);

  // Pagination
  const totalPages = Math.ceil(filteredAndSortedFiles.length / pageSize);
  const startIndex = (currentPage - 1) * pageSize;
  const paginatedFiles = enablePagination 
    ? filteredAndSortedFiles.slice(startIndex, startIndex + pageSize)
    : filteredAndSortedFiles;

  // Theme classes
  const themeClasses = {
    default: 'bg-white border border-gray-200',
    minimal: 'bg-transparent border-0',
    modern: 'bg-gray-50 border border-gray-200 rounded-lg',
    dark: 'bg-gray-900 border border-gray-700 text-white'
  };

  // Size classes
  const sizeClasses = {
    sm: 'text-xs',
    md: 'text-sm',
    lg: 'text-base'
  };

  const handleFileClick = useCallback((file: FileSystemItem) => {
    if (file.type === 'folder') {
      onFileOpen?.(file);
    } else {
      onFileSelect?.(file);
    }
  }, [onFileSelect, onFileOpen]);

  const handleFileDoubleClick = useCallback((file: FileSystemItem) => {
    onFileOpen?.(file);
  }, [onFileOpen]);

  const handleMultiSelect = useCallback((fileId: string, event: React.MouseEvent) => {
    if (!allowMultiSelect) return;

    if (event.ctrlKey || event.metaKey) {
      setSelectedFiles(prev => {
        const newSet = new Set(prev);
        if (newSet.has(fileId)) {
          newSet.delete(fileId);
        } else {
          newSet.add(fileId);
        }
        return newSet;
      });
    } else {
      setSelectedFiles(new Set([fileId]));
    }
  }, [allowMultiSelect]);

  const handleContextMenu = useCallback((event: React.MouseEvent, file: FileSystemItem) => {
    if (!allowContextMenu) return;
    
    event.preventDefault();
    setContextMenu({
      x: event.clientX,
      y: event.clientY,
      file
    });
  }, [allowContextMenu]);

  const handleSort = useCallback((field: string) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field as any);
      setSortOrder('asc');
    }
  }, [sortBy, sortOrder]);

  const handleBulkAction = useCallback((action: string) => {
    selectedFiles.forEach(fileId => {
      switch (action) {
        case 'delete':
          onFileDelete?.(fileId);
          break;
        case 'download':
          // Handle bulk download
          break;
        case 'move':
          // Handle bulk move
          break;
      }
    });
    setSelectedFiles(new Set());
  }, [selectedFiles, onFileDelete]);

  const closeContextMenu = useCallback(() => {
    setContextMenu(null);
  }, []);

  // Grid View Component
  const GridView = () => (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
      {paginatedFiles.map((file) => {
        const Icon = getFileIcon(file);
        const isSelected = selectedFiles.has(file.id);
        
        return (
          <div
            key={file.id}
            className={cn(
              "group relative p-3 rounded-lg border cursor-pointer transition-all",
              "hover:shadow-md hover:border-primary/50",
              isSelected && "bg-primary/10 border-primary",
              theme === 'dark' ? "bg-gray-800 border-gray-700" : "bg-white border-gray-200"
            )}
            onClick={(e) => {
              handleFileClick(file);
              handleMultiSelect(file.id, e);
            }}
            onDoubleClick={() => handleFileDoubleClick(file)}
            onContextMenu={(e) => handleContextMenu(e, file)}
          >
            {/* Thumbnail/Icon */}
            <div className="flex flex-col items-center space-y-2">
              {showThumbnails && file.metadata?.thumbnail ? (
                <img
                  src={file.metadata.thumbnail}
                  alt={file.name}
                  className="w-12 h-12 object-cover rounded"
                />
              ) : (
                <div className={cn(
                  "w-12 h-12 rounded-lg flex items-center justify-center",
                  file.type === 'folder' ? "bg-blue-100 text-blue-600" : "bg-gray-100 text-gray-600"
                )}>
                  <Icon className="h-6 w-6" />
                </div>
              )}

              {/* File Name */}
              <div className="text-center min-w-0 w-full">
                <p className={cn(
                  "font-medium truncate",
                  sizeClasses[size],
                  theme === 'dark' ? "text-white" : "text-gray-900"
                )}>
                  {file.name}
                </p>
                
                {showFileInfo && (
                  <div className="text-xs text-gray-500 mt-1">
                    {file.type === 'file' && file.size && (
                      <p>{formatFileSize(file.size)}</p>
                    )}
                    <p>{formatDate(file.updatedAt)}</p>
                  </div>
                )}
              </div>

              {/* Actions */}
              <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <div className="flex space-x-1">
                  {file.isStarred !== undefined && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onFileStar?.(file.id, !file.isStarred);
                      }}
                      className="p-1 rounded hover:bg-gray-100"
                    >
                      <Star className={cn(
                        "h-3 w-3",
                        file.isStarred ? "text-yellow-500 fill-current" : "text-gray-400"
                      )} />
                    </button>
                  )}
                  
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setContextMenu({
                        x: e.clientX,
                        y: e.clientY,
                        file
                      });
                    }}
                    className="p-1 rounded hover:bg-gray-100"
                  >
                    <MoreVertical className="h-3 w-3 text-gray-400" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );

  // List View Component
  const ListView = () => (
    <div className="space-y-1">
      {paginatedFiles.map((file) => {
        const Icon = getFileIcon(file);
        const isSelected = selectedFiles.has(file.id);
        
        return (
          <div
            key={file.id}
            className={cn(
              "flex items-center space-x-3 p-3 rounded-lg cursor-pointer transition-all",
              "hover:bg-gray-50",
              isSelected && "bg-primary/10",
              theme === 'dark' ? "hover:bg-gray-800" : "hover:bg-gray-50"
            )}
            onClick={(e) => {
              handleFileClick(file);
              handleMultiSelect(file.id, e);
            }}
            onDoubleClick={() => handleFileDoubleClick(file)}
            onContextMenu={(e) => handleContextMenu(e, file)}
          >
            {/* Icon */}
            <div className="flex-shrink-0">
              <Icon className={cn(
                "h-5 w-5",
                file.type === 'folder' ? "text-blue-500" : "text-gray-500"
              )} />
            </div>

            {/* File Info */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center space-x-2">
                <p className={cn(
                  "font-medium truncate",
                  sizeClasses[size],
                  theme === 'dark' ? "text-white" : "text-gray-900"
                )}>
                  {file.name}
                </p>
                
                {file.isStarred && (
                  <Star className="h-4 w-4 text-yellow-500 fill-current" />
                )}
                
                {file.isShared && (
                  <Share className="h-4 w-4 text-green-500" />
                )}
              </div>
              
              {showFileInfo && (
                <div className="flex items-center space-x-4 text-xs text-gray-500">
                  {file.size && (
                    <span>{formatFileSize(file.size)}</span>
                  )}
                  <span>{formatDate(file.updatedAt)}</span>
                  {file.createdBy && (
                    <span>by {file.createdBy}</span>
                  )}
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="flex items-center space-x-1 opacity-0 group-hover:opacity-100">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onFileOpen?.(file);
                }}
                className="p-1 rounded hover:bg-gray-100"
                title="Open"
              >
                <Eye className="h-4 w-4 text-gray-400" />
              </button>
              
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setContextMenu({
                    x: e.clientX,
                    y: e.clientY,
                    file
                  });
                }}
                className="p-1 rounded hover:bg-gray-100"
              >
                <MoreVertical className="h-4 w-4 text-gray-400" />
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className={cn("space-y-4", className)}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          {/* Search */}
          {allowSearch && (
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search files..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
              />
            </div>
          )}

          {/* Sort */}
          {allowFilter && (
            <div className="flex items-center space-x-2">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary"
              >
                <option value="name">Name</option>
                <option value="size">Size</option>
                <option value="date">Date</option>
                <option value="type">Type</option>
              </select>
              
              <button
                onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
                className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                {sortOrder === 'asc' ? (
                  <SortAsc className="h-4 w-4" />
                ) : (
                  <SortDesc className="h-4 w-4" />
                )}
              </button>
            </div>
          )}
        </div>

        {/* View Mode Toggle */}
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setViewMode('grid')}
            className={cn(
              "p-2 rounded-lg",
              viewMode === 'grid' ? "bg-primary text-white" : "bg-gray-100 text-gray-600"
            )}
          >
            <Grid3X3 className="h-4 w-4" />
          </button>
          
          <button
            onClick={() => setViewMode('list')}
            className={cn(
              "p-2 rounded-lg",
              viewMode === 'list' ? "bg-primary text-white" : "bg-gray-100 text-gray-600"
            )}
          >
            <List className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Bulk Actions */}
      {selectedFiles.size > 0 && (
        <div className="flex items-center space-x-2 p-3 bg-primary/10 rounded-lg">
          <span className="text-sm font-medium">
            {selectedFiles.size} file{selectedFiles.size > 1 ? 's' : ''} selected
          </span>
          
          <div className="flex items-center space-x-1">
            <button
              onClick={() => handleBulkAction('download')}
              className="px-3 py-1 bg-blue-500 text-white text-sm rounded hover:bg-blue-600"
            >
              Download
            </button>
            
            <button
              onClick={() => handleBulkAction('move')}
              className="px-3 py-1 bg-green-500 text-white text-sm rounded hover:bg-green-600"
            >
              Move
            </button>
            
            <button
              onClick={() => handleBulkAction('delete')}
              className="px-3 py-1 bg-red-500 text-white text-sm rounded hover:bg-red-600"
            >
              Delete
            </button>
          </div>
        </div>
      )}

      {/* File List */}
      <div className={cn("rounded-lg", themeClasses[theme])}>
        {paginatedFiles.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-gray-500">
            <File className="h-12 w-12 mb-4" />
            <p className="text-lg font-medium">{emptyMessage}</p>
            <p className="text-sm">Try adjusting your search or filters</p>
          </div>
        ) : (
          <>
            {viewMode === 'grid' ? <GridView /> : <ListView />}
          </>
        )}
      </div>

      {/* Pagination */}
      {enablePagination && totalPages > 1 && (
        <div className="flex items-center justify-between">
          <div className="text-sm text-gray-700">
            Showing {startIndex + 1} to {Math.min(startIndex + pageSize, filteredAndSortedFiles.length)} of {filteredAndSortedFiles.length} files
          </div>
          
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              className="px-3 py-1 border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50"
            >
              Previous
            </button>
            
            <span className="text-sm">
              Page {currentPage} of {totalPages}
            </span>
            
            <button
              onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
              disabled={currentPage === totalPages}
              className="px-3 py-1 border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50"
            >
              Next
            </button>
          </div>
        </div>
      )}

      {/* Context Menu */}
      {contextMenu && (
        <div
          className="fixed z-[9999] bg-white border border-gray-200 rounded-lg shadow-lg py-1"
          style={{
            left: contextMenu.x,
            top: contextMenu.y
          }}
          onClick={closeContextMenu}
        >
          <button
            onClick={() => {
              onFileOpen?.(contextMenu.file);
              closeContextMenu();
            }}
            className="flex items-center space-x-2 w-full px-3 py-2 text-sm hover:bg-gray-100"
          >
            <Eye className="h-4 w-4" />
            <span>Open</span>
          </button>
          
          <button
            onClick={() => {
              onFileEdit?.(contextMenu.file);
              closeContextMenu();
            }}
            className="flex items-center space-x-2 w-full px-3 py-2 text-sm hover:bg-gray-100"
          >
            <Edit className="h-4 w-4" />
            <span>Edit</span>
          </button>
          
          <button
            onClick={() => {
              onFileCopy?.(contextMenu.file.id);
              closeContextMenu();
            }}
            className="flex items-center space-x-2 w-full px-3 py-2 text-sm hover:bg-gray-100"
          >
            <Copy className="h-4 w-4" />
            <span>Copy</span>
          </button>
          
          <button
            onClick={() => {
              onFileShare?.(contextMenu.file.id);
              closeContextMenu();
            }}
            className="flex items-center space-x-2 w-full px-3 py-2 text-sm hover:bg-gray-100"
          >
            <Share className="h-4 w-4" />
            <span>Share</span>
          </button>
          
          <hr className="my-1" />
          
          <button
            onClick={() => {
              onFileDelete?.(contextMenu.file.id);
              closeContextMenu();
            }}
            className="flex items-center space-x-2 w-full px-3 py-2 text-sm text-red-600 hover:bg-red-50"
          >
            <Trash2 className="h-4 w-4" />
            <span>Delete</span>
          </button>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// PRESET CONFIGURATIONS
// ============================================================================

export const FileManagerPresets = {
  // Image gallery
  imageGallery: {
    viewMode: 'grid' as const,
    showThumbnails: true,
    showFileInfo: true,
    allowMultiSelect: true,
    theme: 'modern' as const,
    size: 'lg' as const
  },

  // Document library
  documentLibrary: {
    viewMode: 'list' as const,
    showThumbnails: false,
    showFileInfo: true,
    allowMultiSelect: true,
    theme: 'default' as const,
    size: 'md' as const
  },

  // File browser
  fileBrowser: {
    viewMode: 'list' as const,
    showThumbnails: true,
    showFileInfo: true,
    allowMultiSelect: true,
    allowDragDrop: true,
    allowContextMenu: true,
    theme: 'default' as const,
    size: 'md' as const
  },

  // Compact view
  compactView: {
    viewMode: 'list' as const,
    showThumbnails: false,
    showFileInfo: false,
    allowMultiSelect: false,
    theme: 'minimal' as const,
    size: 'sm' as const
  }
};

// ============================================================================
// EXPORTS
// ============================================================================

export default GenericFileManager;
