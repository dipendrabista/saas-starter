/**
 * Bulk Actions Component
 *
 * Allows selecting multiple items and performing bulk operations
 */

'use client';

import * as React from 'react';
import {
  Check,
  Trash2,
  Download,
  Mail,
  Archive,
  MoreHorizontal,
  X,
} from 'lucide-react';
import { Button } from './Button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from './DropdownMenu';

export interface BulkAction {
  id: string;
  label: string;
  icon?: React.ReactNode;
  onClick: (selectedIds: string[]) => void;
  variant?: 'default' | 'destructive';
  disabled?: boolean;
}

interface BulkActionsProps {
  selectedIds: string[];
  totalItems: number;
  onSelectAll: () => void;
  onDeselectAll: () => void;
  actions: BulkAction[];
  itemLabel?: string; // e.g., "users", "files", "items"
}

export function BulkActions({
  selectedIds,
  totalItems,
  onSelectAll,
  onDeselectAll,
  actions,
  itemLabel = 'items',
}: BulkActionsProps) {
  const selectedCount = selectedIds.length;
  const allSelected = selectedCount === totalItems && totalItems > 0;

  if (selectedCount === 0) {
    return null;
  }

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 animate-slide-in-up">
      <div className="bg-background dark:bg-card rounded-lg shadow-xl border border-border dark:border-gray-700 p-4 min-w-[320px]">
        <div className="flex items-center justify-between gap-4">
          {/* Selection Info */}
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                <Check className="h-4 w-4 text-primary" />
              </div>
              <div>
                <p className="text-sm font-medium text-foreground dark:text-white">
                  {selectedCount} {itemLabel} selected
                </p>
                {!allSelected && (
                  <button
                    onClick={onSelectAll}
                    className="text-xs text-primary hover:underline"
                  >
                    Select all {totalItems}
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2">
            {/* Primary actions (show first 2) */}
            {actions.slice(0, 2).map((action) => (
              <Button
                key={action.id}
                size="sm"
                variant={
                  action.variant === 'destructive' ? 'destructive' : 'outline'
                }
                onClick={() => action.onClick(selectedIds)}
                disabled={action.disabled}
                className="gap-2"
              >
                {action.icon}
                {action.label}
              </Button>
            ))}

            {/* More actions dropdown */}
            {actions.length > 2 && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button size="sm" variant="outline">
                    <MoreHorizontal className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  {actions.slice(2).map((action, index) => (
                    <React.Fragment key={action.id}>
                      {index > 0 && action.variant === 'destructive' && (
                        <DropdownMenuSeparator />
                      )}
                      <DropdownMenuItem
                        onClick={() => action.onClick(selectedIds)}
                        disabled={action.disabled}
                        className={
                          action.variant === 'destructive'
                            ? 'text-red-600 dark:text-red-400 focus:text-red-600 dark:text-red-400 dark:text-red-400'
                            : ''
                        }
                      >
                        {action.icon}
                        <span>{action.label}</span>
                      </DropdownMenuItem>
                    </React.Fragment>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            )}

            {/* Clear selection */}
            <Button
              size="sm"
              variant="ghost"
              onClick={onDeselectAll}
              className="text-muted-foreground hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

// Checkbox for individual items
interface BulkSelectCheckboxProps {
  id: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

export function BulkSelectCheckbox({
  id,
  checked,
  onChange,
}: BulkSelectCheckboxProps) {
  return (
    <div className="flex items-center">
      <input
        type="checkbox"
        id={`bulk-select-${id}`}
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="h-4 w-4 text-primary border-border rounded focus:ring-primary cursor-pointer"
      />
      <label htmlFor={`bulk-select-${id}`} className="sr-only">
        Select item
      </label>
    </div>
  );
}

// Hook for managing bulk selection
export function useBulkSelection<T extends { id: string }>(items: T[]) {
  const [selectedIds, setSelectedIds] = React.useState<string[]>([]);

  const toggleSelection = React.useCallback((id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  }, []);

  const selectAll = React.useCallback(() => {
    setSelectedIds(items.map((item) => item.id));
  }, [items]);

  const deselectAll = React.useCallback(() => {
    setSelectedIds([]);
  }, []);

  const isSelected = React.useCallback(
    (id: string) => selectedIds.includes(id),
    [selectedIds]
  );

  return {
    selectedIds,
    toggleSelection,
    selectAll,
    deselectAll,
    isSelected,
    selectedCount: selectedIds.length,
  };
}

// Example bulk actions
export const commonBulkActions = {
  delete: (onDelete: (ids: string[]) => void): BulkAction => ({
    id: 'delete',
    label: 'Delete',
    icon: <Trash2 className="h-4 w-4" />,
    onClick: onDelete,
    variant: 'destructive',
  }),
  export: (onExport: (ids: string[]) => void): BulkAction => ({
    id: 'export',
    label: 'Export',
    icon: <Download className="h-4 w-4" />,
    onClick: onExport,
  }),
  email: (onEmail: (ids: string[]) => void): BulkAction => ({
    id: 'email',
    label: 'Email',
    icon: <Mail className="h-4 w-4" />,
    onClick: onEmail,
  }),
  archive: (onArchive: (ids: string[]) => void): BulkAction => ({
    id: 'archive',
    label: 'Archive',
    icon: <Archive className="h-4 w-4" />,
    onClick: onArchive,
  }),
};
