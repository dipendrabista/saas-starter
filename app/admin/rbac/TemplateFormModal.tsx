/**
 * Template Form Modal Component
 * Used for creating and editing role templates
 */

'use client';

import { useState, useEffect } from 'react';
import { X, Key } from 'lucide-react';
import { H3 } from '@/components/common/Typography';
import { logger } from '@/lib/logger';

interface TemplateFormModalProps {
  mode: 'create' | 'edit';
  template?: unknown;
  onClose: () => void;
  onSave: (data: unknown) => Promise<void>;
}

export function TemplateFormModal({
  mode,
  template,
  onClose,
  onSave,
}: TemplateFormModalProps) {
  const [formData, setFormData] = useState({
    name: template?.name || '',
    description: template?.description || '',
    category: template?.category || 'custom',
    permissions: template?.permissions || [],
    isPublic: template?.isPublic || false,
  });
  const [allPermissions, setAllPermissions] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [fetchingPerms, setFetchingPerms] = useState(true);

  useEffect(() => {
    fetchPermissions();
  }, []);

  const fetchPermissions = async () => {
    try {
      const accessToken = localStorage.getItem('access_token');
      const headers: HeadersInit = {
        'Content-Type': 'application/json',
      };

      if (accessToken) {
        headers['Authorization'] = `Bearer ${accessToken}`;
      }

      const response = await fetch('/api/rbac/permissions', {
        credentials: 'include',
        headers,
      });

      if (response.ok) {
        const data = await response.json();
        setAllPermissions(data.data?.all || []);
      }
    } catch (error) {
      logger.error('Error fetching permissions:', error as Error);
    } finally {
      setFetchingPerms(false);
    }
  };

  const handlePermissionToggle = (permSlug: string) => {
    setFormData((prev) => ({
      ...prev,
      permissions: prev.permissions.includes(permSlug)
        ? prev.permissions.filter((p: string) => p !== permSlug)
        : [...prev.permissions, permSlug],
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    await onSave(formData);
    setLoading(false);
  };

  const categories = [
    { value: 'sales', label: 'Sales' },
    { value: 'support', label: 'Support' },
    { value: 'finance', label: 'Finance' },
    { value: 'operations', label: 'Operations' },
    { value: 'custom', label: 'Custom' },
  ];

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-background rounded-lg shadow-lg max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-border flex items-center justify-between">
          <H3>
            {mode === 'create' ? 'Create Template' : 'Edit Template'}
          </H3>
          <button
            onClick={onClose}
            className="text-muted-foreground hover:text-foreground"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto">
          <div className="px-6 py-4 space-y-4">
            {/* Name */}
            <div>
              <label className="block text-sm font-medium mb-2">
                Template Name *
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                className="w-full px-3 py-2 border border-border rounded-md bg-background"
                required
              />
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-medium mb-2">
                Description
              </label>
              <textarea
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
                rows={3}
                className="w-full px-3 py-2 border border-border rounded-md bg-background"
              />
            </div>

            {/* Category */}
            <div>
              <label className="block text-sm font-medium mb-2">
                Category *
              </label>
              <select
                value={formData.category}
                onChange={(e) =>
                  setFormData({ ...formData, category: e.target.value })
                }
                className="w-full px-3 py-2 border border-border rounded-md bg-background"
                required
              >
                {categories.map((cat) => (
                  <option key={cat.value} value={cat.value}>
                    {cat.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Public Toggle */}
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="isPublic"
                checked={formData.isPublic}
                onChange={(e) =>
                  setFormData({ ...formData, isPublic: e.target.checked })
                }
                className="rounded"
              />
              <label htmlFor="isPublic" className="text-sm">
                Public Template (available to all tenants)
              </label>
            </div>

            {/* Permissions */}
            <div>
              <label className="block text-sm font-medium mb-2">
                Permissions ({formData.permissions.length} selected)
              </label>
              {fetchingPerms ? (
                <div className="text-center py-8 text-muted-foreground">
                  Loading permissions...
                </div>
              ) : (
                <div className="border border-border rounded-md p-4 max-h-80 overflow-y-auto space-y-2">
                  {allPermissions.map((perm) => {
                    const permSlug = `${perm.resource}:${perm.action}`;
                    const isSelected = formData.permissions.includes(permSlug);
                    return (
                      <label
                        key={perm.id}
                        className="flex items-center gap-2 p-2 hover:bg-muted rounded cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => handlePermissionToggle(permSlug)}
                          className="rounded"
                        />
                        <Key className="w-3 h-3 text-primary" />
                        <span className="text-sm font-medium">
                          {perm.name}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          ({permSlug})
                        </span>
                      </label>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Footer */}
          <div className="px-6 py-4 border-t border-border flex items-center justify-end gap-4">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-border rounded-md hover:bg-muted transition-colors"
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors disabled:opacity-50"
              disabled={loading || fetchingPerms}
            >
              {loading
                ? 'Saving...'
                : mode === 'create'
                  ? 'Create Template'
                  : 'Update Template'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

