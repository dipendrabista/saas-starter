/**
 * Generic File Explorer Component
 * 
 * A file and folder explorer component
 */

import React, { useState } from 'react';
import { Folder, FolderOpen, File, ChevronRight, ChevronDown, Download, Trash2, MoreVertical } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface FileSystemItem {
  id: string;
  name: string;
  type: 'file' | 'folder';
  size?: number;
  modified?: Date;
  icon?: React.ReactNode;
  children?: FileSystemItem[];
}

export interface GenericFileExplorerProps {
  items: FileSystemItem[];
  onItemClick?: (item: FileSystemItem) => void;
  onItemDoubleClick?: (item: FileSystemItem) => void;
  showActions?: boolean;
  selectable?: boolean;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'compact' | 'detailed';
  className?: string;
}

export const GenericFileExplorer: React.FC<GenericFileExplorerProps> = ({
  items,
  onItemClick,
  onItemDoubleClick,
  showActions = true,
  selectable = true,
  size = 'md',
  variant = 'default',
  className,
}) => {
  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(new Set());
  const [selectedItem, setSelectedItem] = useState<string | null>(null);

  const sizeClasses = {
    sm: {
      item: 'px-2 py-1 text-sm',
      icon: 'h-4 w-4',
    },
    md: {
      item: 'px-3 py-2 text-base',
      icon: 'h-5 w-5',
    },
    lg: {
      item: 'px-4 py-3 text-lg',
      icon: 'h-6 w-6',
    },
  };

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const toggleFolder = (itemId: string) => {
    const newExpanded = new Set(expandedFolders);
    if (newExpanded.has(itemId)) {
      newExpanded.delete(itemId);
    } else {
      newExpanded.add(itemId);
    }
    setExpandedFolders(newExpanded);
  };

  const handleItemClick = (item: FileSystemItem) => {
    if (selectable) {
      setSelectedItem(item.id);
    }
    
    if (item.type === 'folder') {
      toggleFolder(item.id);
    }
    
    onItemClick?.(item);
  };

  const renderItem = (item: FileSystemItem, level: number = 0) => {
    const isExpanded = expandedFolders.has(item.id);
    const isSelected = selectedItem === item.id;
    const hasChildren = item.children && item.children.length > 0;

    return (
      <div key={item.id}>
        <div
          onClick={() => handleItemClick(item)}
          onDoubleClick={() => onItemDoubleClick?.(item)}
          className={cn(
            'flex items-center space-x-2 cursor-pointer transition-colors rounded-md',
            sizeClasses[size].item,
            isSelected && 'bg-blue-100 text-blue-900',
            !isSelected && 'hover:bg-gray-100',
            `pl-${level * 4 + 2}`
          )}
          style={{ paddingLeft: `${level * 16 + 8}px` }}
        >
          {item.type === 'folder' && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                toggleFolder(item.id);
              }}
              className="p-0.5 hover:bg-gray-200 rounded"
            >
              {isExpanded ? (
                <ChevronDown className={sizeClasses[size].icon} />
              ) : (
                <ChevronRight className={sizeClasses[size].icon} />
              )}
            </button>
          )}
          {item.type === 'folder' && !hasChildren && <div className={sizeClasses[size].icon} />}

          {item.icon ? (
            <span>{item.icon}</span>
          ) : item.type === 'folder' ? (
            isExpanded ? (
              <FolderOpen className={cn(sizeClasses[size].icon, 'text-blue-600')} />
            ) : (
              <Folder className={cn(sizeClasses[size].icon, 'text-blue-600')} />
            )
          ) : (
            <File className={cn(sizeClasses[size].icon, 'text-gray-600')} />
          )}

          <span className="flex-1 truncate">{item.name}</span>

          {variant === 'detailed' && (
            <>
              {item.size && (
                <span className="text-xs text-gray-500">
                  {formatSize(item.size)}
                </span>
              )}
              {item.modified && (
                <span className="text-xs text-gray-500">
                  {item.modified.toLocaleDateString()}
                </span>
              )}
            </>
          )}

          {showActions && isSelected && (
            <div className="flex items-center space-x-1">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  // Download action
                }}
                className="p-1 hover:bg-gray-200 rounded"
              >
                <Download className="h-4 w-4" />
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  // Delete action
                }}
                className="p-1 hover:bg-red-100 rounded"
              >
                <Trash2 className="h-4 w-4 text-red-600" />
              </button>
            </div>
          )}
        </div>

        {item.type === 'folder' && isExpanded && hasChildren && (
          <div className="mt-1">
            {item.children!.map((child) => renderItem(child, level + 1))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className={cn('w-full border border-gray-200 rounded-lg overflow-auto', className)}>
      <div className="p-2">
        {items.map((item) => renderItem(item))}
      </div>
    </div>
  );
};

export default GenericFileExplorer;
