/**
 * Empty State Component
 * 
 * Provides better UX when there's no data to display
 */

'use client';

import * as React from 'react';
import {
  Inbox,
  Search,
  FileX,
  Users,
  FolderOpen,
  Package,
  Mail,
  FileText,
  Image as ImageIcon,
  Database,
  AlertCircle,
  CheckCircle,
  XCircle,
  LucideIcon,
} from 'lucide-react';
import { Button } from './Button';
import { cn } from '@/lib/utils';

export interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description?: string;
  action?: {
    label: string;
    onClick: () => void;
  };
  secondaryAction?: {
    label: string;
    onClick: () => void;
  };
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export function EmptyState({
  icon: Icon = Inbox,
  title,
  description,
  action,
  secondaryAction,
  className,
  size = 'md',
}: EmptyStateProps) {
  const sizeClasses = {
    sm: {
      container: 'py-8',
      icon: 'h-10 w-10',
      title: 'text-base',
      description: 'text-xs',
    },
    md: {
      container: 'py-12',
      icon: 'h-12 w-12',
      title: 'text-lg',
      description: 'text-sm',
    },
    lg: {
      container: 'py-16',
      icon: 'h-16 w-16',
      title: 'text-xl',
      description: 'text-base',
    },
  };

  const classes = sizeClasses[size];

  return (
    <div className={cn('flex flex-col items-center justify-center text-center', classes.container, className)}>
      {/* Icon */}
      <div className="mb-4 rounded-full bg-muted/50 p-4">
        <Icon className={cn(classes.icon, 'text-muted-foreground')} />
      </div>

      {/* Title */}
      <h3 className={cn('font-semibold text-foreground mb-2', classes.title)}>
        {title}
      </h3>

      {/* Description */}
      {description && (
        <p className={cn('text-muted-foreground max-w-sm', classes.description)}>
          {description}
        </p>
      )}

      {/* Actions */}
      {(action || secondaryAction) && (
        <div className="flex items-center gap-4 mt-6">
          {action && (
            <Button onClick={action.onClick}>
              {action.label}
            </Button>
          )}
          {secondaryAction && (
            <Button variant="outline" onClick={secondaryAction.onClick}>
              {secondaryAction.label}
            </Button>
          )}
        </div>
      )}
    </div>
  );
}

// Predefined empty states for common scenarios
export const EmptyStates = {
  NoResults: (props?: Partial<EmptyStateProps>) => (
    <EmptyState
      icon={Search}
      title="No results found"
      description="Try adjusting your search or filter to find what you're looking for."
      {...props}
    />
  ),

  NoData: (props?: Partial<EmptyStateProps>) => (
    <EmptyState
      icon={Database}
      title="No data available"
      description="There's no data to display yet. Start by adding some items."
      {...props}
    />
  ),

  NoFiles: (props?: Partial<EmptyStateProps>) => (
    <EmptyState
      icon={FileX}
      title="No files found"
      description="Upload your first file to get started."
      action={{ label: 'Upload File', onClick: () => {} }}
      {...props}
    />
  ),

  NoUsers: (props?: Partial<EmptyStateProps>) => (
    <EmptyState
      icon={Users}
      title="No users found"
      description="Invite team members to collaborate."
      action={{ label: 'Invite Users', onClick: () => {} }}
      {...props}
    />
  ),

  NoContent: (props?: Partial<EmptyStateProps>) => (
    <EmptyState
      icon={FileText}
      title="No content yet"
      description="Create your first item to get started."
      action={{ label: 'Create New', onClick: () => {} }}
      {...props}
    />
  ),

  NoMessages: (props?: Partial<EmptyStateProps>) => (
    <EmptyState
      icon={Mail}
      title="No messages"
      description="Your inbox is empty. Start a conversation to get started."
      {...props}
    />
  ),

  NoImages: (props?: Partial<EmptyStateProps>) => (
    <EmptyState
      icon={ImageIcon}
      title="No images found"
      description="Upload images to your gallery."
      action={{ label: 'Upload Images', onClick: () => {} }}
      {...props}
    />
  ),

  EmptyFolder: (props?: Partial<EmptyStateProps>) => (
    <EmptyState
      icon={FolderOpen}
      title="This folder is empty"
      description="Add files or create subfolders to organize your content."
      {...props}
    />
  ),

  NoNotifications: (props?: Partial<EmptyStateProps>) => (
    <EmptyState
      icon={Inbox}
      title="No notifications"
      description="You're all caught up! Check back later for updates."
      size="sm"
      {...props}
    />
  ),

  NoOrders: (props?: Partial<EmptyStateProps>) => (
    <EmptyState
      icon={Package}
      title="No orders yet"
      description="Your order history will appear here."
      {...props}
    />
  ),

  Error: (props?: Partial<EmptyStateProps>) => (
    <EmptyState
      icon={AlertCircle}
      title="Something went wrong"
      description="We couldn't load the data. Please try again."
      action={{ label: 'Retry', onClick: () => window.location.reload() }}
      {...props}
    />
  ),

  Success: (props?: Partial<EmptyStateProps>) => (
    <EmptyState
      icon={CheckCircle}
      title="All done!"
      description="Everything is up to date."
      size="sm"
      {...props}
    />
  ),

  Unauthorized: (props?: Partial<EmptyStateProps>) => (
    <EmptyState
      icon={XCircle}
      title="Access denied"
      description="You don't have permission to view this content."
      {...props}
    />
  ),
};

// Empty state for tables
export function TableEmptyState({ onAction }: { onAction?: () => void }) {
  return (
    <tr>
      <td colSpan={100}>
        <EmptyState
          icon={Database}
          title="No data available"
          description="Add items to see them here."
          action={
            onAction
              ? {
                  label: 'Add Item',
                  onClick: onAction,
                }
              : undefined
          }
          size="sm"
        />
      </td>
    </tr>
  );
}

// Empty state wrapper for conditional rendering
export function ConditionalEmptyState({
  isEmpty,
  children,
  emptyState,
}: {
  isEmpty: boolean;
  children: React.ReactNode;
  emptyState: React.ReactNode;
}) {
  if (isEmpty) {
    return <>{emptyState}</>;
  }

  return <>{children}</>;
}

