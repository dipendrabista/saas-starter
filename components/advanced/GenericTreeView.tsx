/**
 * Generic Tree View Component
 * 
 * A hierarchical tree structure component
 */

import React, { useState } from 'react';
import { ChevronRight, ChevronDown, Folder, FolderOpen, File } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface TreeNode {
  id: string;
  label: string;
  icon?: React.ReactNode;
  children?: TreeNode[];
  data?: any;
  expanded?: boolean;
  disabled?: boolean;
}

export interface GenericTreeViewProps {
  nodes: TreeNode[];
  onNodeSelect?: (node: TreeNode) => void;
  onNodeExpand?: (node: TreeNode) => void;
  onNodeCollapse?: (node: TreeNode) => void;
  variant?: 'default' | 'minimal' | 'nested';
  size?: 'sm' | 'md' | 'lg';
  showIcons?: boolean;
  selectable?: boolean;
  className?: string;
}

export const GenericTreeView: React.FC<GenericTreeViewProps> = ({
  nodes,
  onNodeSelect,
  onNodeExpand,
  onNodeCollapse,
  variant = 'default',
  size = 'md',
  showIcons = true,
  selectable = true,
  className,
}) => {
  const [expandedNodes, setExpandedNodes] = useState<Set<string>>(
    new Set(nodes.filter(n => n.expanded).map(n => n.id))
  );
  const [selectedNode, setSelectedNode] = useState<string | null>(null);

  const sizeClasses = {
    sm: {
      item: 'px-2 py-1 text-sm',
      icon: 'h-3 w-3',
      indent: 'ml-4',
    },
    md: {
      item: 'px-3 py-2 text-base',
      icon: 'h-4 w-4',
      indent: 'ml-6',
    },
    lg: {
      item: 'px-4 py-3 text-lg',
      icon: 'h-5 w-5',
      indent: 'ml-8',
    },
  };

  const toggleExpand = (node: TreeNode) => {
    if (node.disabled) return;
    
    const newExpanded = new Set(expandedNodes);
    if (newExpanded.has(node.id)) {
      newExpanded.delete(node.id);
      onNodeCollapse?.(node);
    } else {
      newExpanded.add(node.id);
      onNodeExpand?.(node);
    }
    setExpandedNodes(newExpanded);
  };

  const handleNodeClick = (node: TreeNode) => {
    if (node.disabled) return;
    
    if (node.children && node.children.length > 0) {
      toggleExpand(node);
    }
    
    if (selectable) {
      setSelectedNode(node.id);
      onNodeSelect?.(node);
    }
  };

  const renderNode = (node: TreeNode, level: number = 0) => {
    const isExpanded = expandedNodes.has(node.id);
    const isSelected = selectedNode === node.id;
    const hasChildren = node.children && node.children.length > 0;

    return (
      <div key={node.id}>
        <div
          onClick={() => handleNodeClick(node)}
          className={cn(
            'flex items-center space-x-2 cursor-pointer transition-colors duration-200',
            sizeClasses[size].item,
            isSelected && 'bg-blue-100 text-blue-900',
            !isSelected && 'hover:bg-gray-100',
            node.disabled && 'opacity-50 cursor-not-allowed',
            level > 0 && sizeClasses[size].indent
          )}
          style={{ marginLeft: `${level * 20}px` }}
        >
          {hasChildren ? (
            <button
              onClick={(e) => {
                e.stopPropagation();
                toggleExpand(node);
              }}
              className="p-0.5 hover:bg-gray-200 rounded"
            >
              {isExpanded ? (
                <ChevronDown className={sizeClasses[size].icon} />
              ) : (
                <ChevronRight className={sizeClasses[size].icon} />
              )}
            </button>
          ) : (
            <div className={sizeClasses[size].icon} />
          )}

          {showIcons && !node.icon && (
            <>
              {hasChildren ? (
                isExpanded ? (
                  <FolderOpen className={sizeClasses[size].icon} />
                ) : (
                  <Folder className={sizeClasses[size].icon} />
                )
              ) : (
                <File className={sizeClasses[size].icon} />
              )}
            </>
          )}

          {node.icon && <span>{node.icon}</span>}

          <span>{node.label}</span>
        </div>

        {hasChildren && isExpanded && (
          <div className="mt-1">
            {node.children!.map((child) => renderNode(child, level + 1))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className={cn('w-full', className)}>
      {nodes.map((node) => renderNode(node))}
    </div>
  );
};

export default GenericTreeView;
