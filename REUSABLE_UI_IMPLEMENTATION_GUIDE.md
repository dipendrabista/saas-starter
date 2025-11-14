# Reusable UI Modules Implementation Guide

## 🎯 **IMPLEMENTATION PRIORITY MATRIX**

### **HIGH IMPACT + LOW COMPLEXITY (Start Here)**
1. **Toast Notifications** - Easy to build, used everywhere
2. **Loading States** - Simple but essential for UX
3. **Error Boundaries** - Prevents crashes, easy to implement
4. **Basic Forms** - Foundation for data collection
5. **Data Tables** - Core functionality, moderate complexity

### **HIGH IMPACT + HIGH COMPLEXITY (Plan Carefully)**
1. **Authentication System** - Complex but absolutely critical
2. **RBAC System** - Complex but essential for multi-tenant
3. **File Management** - Complex but high user value
4. **Real-time Features** - Complex but great engagement
5. **Advanced Analytics** - Complex but valuable insights

### **MEDIUM IMPACT + LOW COMPLEXITY (Quick Wins)**
1. **Search Components** - Easy to build, good UX
2. **Modal Systems** - Like our Modal Wizard
3. **Date Pickers** - Common need, moderate complexity
4. **Pagination** - Simple but essential
5. **Breadcrumbs** - Easy navigation component

## 🚀 **QUICK IMPLEMENTATION EXAMPLES**

### 1. **Toast Notification System** (High Impact, Low Complexity)

```typescript
// components/common/Toast.tsx
'use client';

import React, { createContext, useContext, useState, useCallback } from 'react';
import { X, CheckCircle, AlertCircle, Info, AlertTriangle } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Toast {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  description?: string;
  duration?: number;
}

interface ToastContextType {
  toasts: Toast[];
  addToast: (toast: Omit<Toast, 'id'>) => void;
  removeToast: (id: string) => void;
}

const ToastContext = createContext<ToastContextType | null>(null);

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within ToastProvider');
  }
  return context;
};

export const ToastProvider = ({ children }: { children: React.ReactNode }) => {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const addToast = useCallback((toast: Omit<Toast, 'id'>) => {
    const id = Math.random().toString(36).substr(2, 9);
    const newToast = { ...toast, id };
    
    setToasts(prev => [...prev, newToast]);
    
    // Auto remove after duration
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, toast.duration || 5000);
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ toasts, addToast, removeToast }}>
      {children}
      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </ToastContext.Provider>
  );
};

const ToastContainer = ({ toasts, onRemove }: { toasts: Toast[], onRemove: (id: string) => void }) => (
  <div className="fixed top-4 right-4 z-[9999] space-y-2">
    {toasts.map(toast => (
      <ToastItem key={toast.id} toast={toast} onRemove={onRemove} />
    ))}
  </div>
);

const ToastItem = ({ toast, onRemove }: { toast: Toast, onRemove: (id: string) => void }) => {
  const icons = {
    success: CheckCircle,
    error: AlertCircle,
    warning: AlertTriangle,
    info: Info
  };

  const colors = {
    success: 'bg-green-50 border-green-200 text-green-800',
    error: 'bg-red-50 border-red-200 text-red-800',
    warning: 'bg-yellow-50 border-yellow-200 text-yellow-800',
    info: 'bg-blue-50 border-blue-200 text-blue-800'
  };

  const Icon = icons[toast.type];

  return (
    <div className={cn(
      "max-w-sm w-full bg-white shadow-lg rounded-lg border p-4",
      colors[toast.type]
    )}>
      <div className="flex items-start">
        <Icon className="h-5 w-5 mt-0.5 mr-3" />
        <div className="flex-1">
          <h4 className="font-medium">{toast.title}</h4>
          {toast.description && (
            <p className="text-sm mt-1 opacity-90">{toast.description}</p>
          )}
        </div>
        <button
          onClick={() => onRemove(toast.id)}
          className="ml-3 text-gray-400 hover:text-gray-600"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};

// Usage Example
export const ExampleUsage = () => {
  const { addToast } = useToast();

  const handleSuccess = () => {
    addToast({
      type: 'success',
      title: 'Success!',
      description: 'Your action was completed successfully.'
    });
  };

  const handleError = () => {
    addToast({
      type: 'error',
      title: 'Error!',
      description: 'Something went wrong. Please try again.'
    });
  };

  return (
    <div className="space-x-2">
      <button onClick={handleSuccess} className="bg-green-500 text-white px-4 py-2 rounded">
        Show Success
      </button>
      <button onClick={handleError} className="bg-red-500 text-white px-4 py-2 rounded">
        Show Error
      </button>
    </div>
  );
};
```

### 2. **Data Table Component** (High Impact, Medium Complexity)

```typescript
// components/common/DataTable.tsx
'use client';

import React, { useState, useMemo } from 'react';
import { ChevronUp, ChevronDown, Search, Filter, Download } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { Input } from '@/components/common/Input';

interface Column<T> {
  key: keyof T;
  label: string;
  sortable?: boolean;
  render?: (value: any, row: T) => React.ReactNode;
  width?: string;
}

interface DataTableProps<T> {
  data: T[];
  columns: Column<T>[];
  searchable?: boolean;
  exportable?: boolean;
  onExport?: (data: T[]) => void;
  loading?: boolean;
  emptyMessage?: string;
}

export function DataTable<T extends Record<string, any>>({
  data,
  columns,
  searchable = true,
  exportable = true,
  onExport,
  loading = false,
  emptyMessage = 'No data available'
}: DataTableProps<T>) {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortField, setSortField] = useState<keyof T | null>(null);
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Filter and sort data
  const filteredAndSortedData = useMemo(() => {
    let result = [...data];

    // Search filter
    if (searchTerm) {
      result = result.filter(row =>
        columns.some(column => {
          const value = row[column.key];
          return String(value).toLowerCase().includes(searchTerm.toLowerCase());
        })
      );
    }

    // Sort
    if (sortField) {
      result.sort((a, b) => {
        const aVal = a[sortField];
        const bVal = b[sortField];
        
        if (aVal < bVal) return sortDirection === 'asc' ? -1 : 1;
        if (aVal > bVal) return sortDirection === 'asc' ? 1 : -1;
        return 0;
      });
    }

    return result;
  }, [data, searchTerm, sortField, sortDirection]);

  // Pagination
  const totalPages = Math.ceil(filteredAndSortedData.length / pageSize);
  const startIndex = (currentPage - 1) * pageSize;
  const paginatedData = filteredAndSortedData.slice(startIndex, startIndex + pageSize);

  const handleSort = (field: keyof T) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const handleExport = () => {
    if (onExport) {
      onExport(filteredAndSortedData);
    } else {
      // Default CSV export
      const csvContent = [
        columns.map(col => col.label).join(','),
        ...filteredAndSortedData.map(row =>
          columns.map(col => `"${row[col.key]}"`).join(',')
        )
      ].join('\n');
      
      const blob = new Blob([csvContent], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'export.csv';
      a.click();
      URL.revokeObjectURL(url);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          {searchable && (
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 w-64"
              />
            </div>
          )}
        </div>
        
        {exportable && (
          <Button onClick={handleExport} variant="outline" size="sm">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
        )}
      </div>

      {/* Table */}
      <div className="border rounded-lg overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              {columns.map((column) => (
                <th
                  key={String(column.key)}
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                  style={{ width: column.width }}
                >
                  <button
                    onClick={() => column.sortable && handleSort(column.key)}
                    className={cn(
                      "flex items-center space-x-1",
                      column.sortable && "hover:text-gray-700 cursor-pointer"
                    )}
                  >
                    <span>{column.label}</span>
                    {column.sortable && (
                      <div className="flex flex-col">
                        <ChevronUp 
                          className={cn(
                            "h-3 w-3",
                            sortField === column.key && sortDirection === 'asc' 
                              ? "text-primary" 
                              : "text-gray-300"
                          )} 
                        />
                        <ChevronDown 
                          className={cn(
                            "h-3 w-3 -mt-1",
                            sortField === column.key && sortDirection === 'desc' 
                              ? "text-primary" 
                              : "text-gray-300"
                          )} 
                        />
                      </div>
                    )}
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {paginatedData.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="px-6 py-12 text-center text-gray-500">
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              paginatedData.map((row, index) => (
                <tr key={index} className="hover:bg-gray-50">
                  {columns.map((column) => (
                    <td key={String(column.key)} className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {column.render 
                        ? column.render(row[column.key], row)
                        : String(row[column.key] || '')
                      }
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <span className="text-sm text-gray-700">
              Showing {startIndex + 1} to {Math.min(startIndex + pageSize, filteredAndSortedData.length)} of {filteredAndSortedData.length} results
            </span>
          </div>
          
          <div className="flex items-center space-x-2">
            <Button
              onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              variant="outline"
              size="sm"
            >
              Previous
            </Button>
            
            <span className="text-sm text-gray-700">
              Page {currentPage} of {totalPages}
            </span>
            
            <Button
              onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
              disabled={currentPage === totalPages}
              variant="outline"
              size="sm"
            >
              Next
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

// Usage Example
export const ExampleDataTable = () => {
  const data = [
    { id: 1, name: 'John Doe', email: 'john@example.com', role: 'Admin', status: 'Active' },
    { id: 2, name: 'Jane Smith', email: 'jane@example.com', role: 'User', status: 'Inactive' },
    { id: 3, name: 'Bob Johnson', email: 'bob@example.com', role: 'User', status: 'Active' },
  ];

  const columns = [
    { key: 'name', label: 'Name', sortable: true },
    { key: 'email', label: 'Email', sortable: true },
    { key: 'role', label: 'Role', sortable: true },
    { 
      key: 'status', 
      label: 'Status', 
      sortable: true,
      render: (value: string) => (
        <span className={`px-2 py-1 rounded-full text-xs ${
          value === 'Active' 
            ? 'bg-green-100 text-green-800' 
            : 'bg-red-100 text-red-800'
        }`}>
          {value}
        </span>
      )
    },
  ];

  return (
    <DataTable
      data={data}
      columns={columns}
      searchable={true}
      exportable={true}
      emptyMessage="No users found"
    />
  );
};
```

### 3. **Permission Gate Component** (High Impact, Low Complexity)

```typescript
// components/rbac/PermissionGate.tsx
'use client';

import React from 'react';
import { usePermissions } from '@/hooks/usePermissions';

interface PermissionGateProps {
  permission: string;
  fallback?: React.ReactNode;
  children: React.ReactNode;
  requireAll?: boolean; // If true, user must have ALL permissions
  permissions?: string[]; // Multiple permissions
}

export const PermissionGate: React.FC<PermissionGateProps> = ({
  permission,
  permissions = [],
  fallback = null,
  children,
  requireAll = false
}) => {
  const { hasPermission, hasAllPermissions, hasAnyPermission } = usePermissions();

  // Single permission check
  if (permission && permissions.length === 0) {
    return hasPermission(permission) ? <>{children}</> : <>{fallback}</>;
  }

  // Multiple permissions check
  if (permissions.length > 0) {
    const hasAccess = requireAll 
      ? hasAllPermissions(permissions)
      : hasAnyPermission(permissions);
    
    return hasAccess ? <>{children}</> : <>{fallback}</>;
  }

  return <>{fallback}</>;
};

// Usage Examples
export const ExampleUsage = () => {
  return (
    <div className="space-y-4">
      {/* Single permission */}
      <PermissionGate permission="users:create">
        <button className="bg-blue-500 text-white px-4 py-2 rounded">
          Create User
        </button>
      </PermissionGate>

      {/* Multiple permissions (any) */}
      <PermissionGate 
        permissions={['users:edit', 'users:delete']}
        fallback={<p>You don't have permission to edit or delete users</p>}
      >
        <div className="space-x-2">
          <button className="bg-green-500 text-white px-4 py-2 rounded">
            Edit User
          </button>
          <button className="bg-red-500 text-white px-4 py-2 rounded">
            Delete User
          </button>
        </div>
      </PermissionGate>

      {/* Multiple permissions (all required) */}
      <PermissionGate 
        permissions={['admin:access', 'reports:view']}
        requireAll={true}
        fallback={<p>You need both admin access and report viewing permissions</p>}
      >
        <button className="bg-purple-500 text-white px-4 py-2 rounded">
          Admin Reports
        </button>
      </PermissionGate>
    </div>
  );
};
```

## 🎯 **IMPLEMENTATION STRATEGY**

### **Week 1: Foundation Components**
1. Toast Notification System
2. Loading States
3. Error Boundaries
4. Basic Button/Input Components
5. Modal System (like our Modal Wizard)

### **Week 2: Data Components**
1. Data Table
2. Search Components
3. Pagination
4. Form Components
5. File Upload

### **Week 3: Advanced Features**
1. Permission Gates
2. Dashboard Components
3. Chart Components
4. Calendar Components
5. Notification Center

### **Week 4: Integration & Polish**
1. Theme System
2. Accessibility Features
3. Performance Optimization
4. Documentation
5. Testing

## 🚀 **QUICK WINS (Implement First)**

### **1. Toast Notifications** (2-3 hours)
- High user impact
- Easy to implement
- Used everywhere
- Immediate UX improvement

### **2. Loading States** (1-2 hours)
- Simple but essential
- Prevents user confusion
- Easy to add to existing components

### **3. Error Boundaries** (1-2 hours)
- Prevents app crashes
- Easy to implement
- Critical for production

### **4. Permission Gates** (2-3 hours)
- Essential for multi-tenant apps
- Easy to implement
- High security value

### **5. Data Tables** (1-2 days)
- Core functionality
- Moderate complexity
- High user value

## 📊 **COMPONENT REUSABILITY SCORE**

| Component | Reusability | Complexity | Impact | Priority |
|-----------|-------------|------------|--------|----------|
| Toast Notifications | ⭐⭐⭐⭐⭐ | ⭐⭐ | ⭐⭐⭐⭐⭐ | 1 |
| Data Tables | ⭐⭐⭐⭐⭐ | ⭐⭐⭐ | ⭐⭐⭐⭐⭐ | 2 |
| Permission Gates | ⭐⭐⭐⭐⭐ | ⭐⭐ | ⭐⭐⭐⭐⭐ | 3 |
| Modal System | ⭐⭐⭐⭐⭐ | ⭐⭐⭐ | ⭐⭐⭐⭐ | 4 |
| File Upload | ⭐⭐⭐⭐ | ⭐⭐⭐⭐ | ⭐⭐⭐⭐ | 5 |
| Dashboard Components | ⭐⭐⭐⭐ | ⭐⭐⭐⭐ | ⭐⭐⭐⭐ | 6 |
| Calendar System | ⭐⭐⭐ | ⭐⭐⭐⭐ | ⭐⭐⭐ | 7 |
| Chat System | ⭐⭐⭐ | ⭐⭐⭐⭐⭐ | ⭐⭐⭐ | 8 |

## 🎯 **NEXT STEPS**

1. **Start with Toast Notifications** - Quick win, high impact
2. **Implement Data Tables** - Core functionality
3. **Add Permission Gates** - Security foundation
4. **Build Modal System** - Like our Modal Wizard
5. **Create Dashboard Components** - User engagement

Each component should be:
- **Generic and reusable**
- **Well documented**
- **TypeScript typed**
- **Accessible**
- **Theme-aware**
- **Mobile responsive**

This approach will give you a solid foundation of reusable components that will save significant development time and provide professional functionality across any SaaS application!
