# 🔧 Quick Wins Integration & Testing Guide

## 📋 **Current Status**

Features are **created** but **not yet integrated** into the main app. Let's integrate and test them!

---

## ✅ **Step 1: Integration Steps**

### 1.1 Update Root Layout

Update `app/layout.tsx` to include keyboard shortcuts:

```typescript
// app/layout.tsx
import { KeyboardShortcutsProvider } from './KeyboardShortcutsProvider';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} ${poppins.variable} font-sans antialiased`}>
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        <EnhancedErrorBoundary
          enableReporting={process.env.NODE_ENV === 'production'}
          showDetails={process.env.NODE_ENV === 'development'}
        >
          <KeyboardShortcutsProvider>
            <Providers>
              {children}
              <PerformanceMonitor
                enabled={process.env.NODE_ENV === 'production'}
                reportInterval={30000}
              />
            </Providers>
          </KeyboardShortcutsProvider>
        </EnhancedErrorBoundary>
        <Toaster />
      </body>
    </html>
  );
}
```

### 1.2 Add Search Input Attribute

In your search component, add `data-search-input` attribute:

```typescript
// components/common/Search.tsx or wherever your search is
<input
  type="text"
  data-search-input  // Add this attribute
  placeholder="Search..."
  // ... other props
/>
```

---

## 🧪 **Step 2: Testing Each Feature**

### 2.1 Test Keyboard Shortcuts

**Test Steps:**
1. Start the dev server: `npm run dev`
2. Open http://localhost:3000
3. Test these shortcuts:

```
✅ Press '?' → Should show keyboard shortcuts modal
✅ Press 'Esc' → Should close the modal
✅ Press 'Ctrl/Cmd + K' → Should focus search input (if exists)
✅ Press '/' → Should focus search input
✅ Press 'H' → Should go to home page
✅ Press 'D' → Should go to dashboard
✅ Press 'P' → Should go to profile
✅ Press 'S' → Should go to settings
```

**Expected Results:**
- ✅ Modal appears with all shortcuts listed
- ✅ Navigation works correctly
- ✅ No shortcuts trigger while typing in input fields

### 2.2 Test Bulk Actions

Create a test page: `app/test/bulk-actions/page.tsx`

```typescript
'use client';

import { useState } from 'react';
import {
  BulkActions,
  BulkSelectCheckbox,
  useBulkSelection,
  commonBulkActions,
} from '@/components';
import toast from '@/lib/toast-enhanced';

interface User {
  id: string;
  name: string;
  email: string;
}

export default function BulkActionsTestPage() {
  const [users] = useState<User[]>([
    { id: '1', name: 'John Doe', email: 'john@example.com' },
    { id: '2', name: 'Jane Smith', email: 'jane@example.com' },
    { id: '3', name: 'Bob Johnson', email: 'bob@example.com' },
    { id: '4', name: 'Alice Williams', email: 'alice@example.com' },
    { id: '5', name: 'Charlie Brown', email: 'charlie@example.com' },
  ]);

  const { selectedIds, toggleSelection, selectAll, deselectAll, isSelected } =
    useBulkSelection(users);

  const actions = [
    commonBulkActions.delete((ids) => {
      toast.success(`Deleted ${ids.length} users`);
      console.log('Deleting:', ids);
    }),
    commonBulkActions.export((ids) => {
      toast.success(`Exported ${ids.length} users`);
      console.log('Exporting:', ids);
    }),
    commonBulkActions.email((ids) => {
      toast.info(`Emailing ${ids.length} users`);
      console.log('Emailing:', ids);
    }),
  ];

  return (
    <div className="container mx-auto py-8">
      <h1 className="text-2xl font-bold mb-6">Bulk Actions Test</h1>
      
      <div className="rounded-lg border bg-card">
        <table className="w-full">
          <thead>
            <tr className="border-b">
              <th className="p-4 text-left">
                <input
                  type="checkbox"
                  checked={selectedIds.length === users.length}
                  onChange={(e) => (e.target.checked ? selectAll() : deselectAll())}
                  className="h-4 w-4 rounded border-gray-300"
                />
              </th>
              <th className="p-4 text-left">Name</th>
              <th className="p-4 text-left">Email</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id} className="border-b last:border-0">
                <td className="p-4">
                  <BulkSelectCheckbox
                    id={user.id}
                    checked={isSelected(user.id)}
                    onChange={() => toggleSelection(user.id)}
                  />
                </td>
                <td className="p-4">{user.name}</td>
                <td className="p-4">{user.email}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <BulkActions
        selectedIds={selectedIds}
        totalItems={users.length}
        onSelectAll={selectAll}
        onDeselectAll={deselectAll}
        actions={actions}
        itemLabel="users"
      />
    </div>
  );
}
```

**Test Steps:**
1. Navigate to http://localhost:3000/test/bulk-actions
2. Select individual checkboxes
3. Click "Select all"
4. Try bulk actions (Delete, Export, Email)

**Expected Results:**
- ✅ Checkboxes work correctly
- ✅ Bottom toolbar appears when items selected
- ✅ Bulk actions trigger toasts
- ✅ Select all/deselect all works

### 2.3 Test CSV Export

Create test page: `app/test/csv-export/page.tsx`

```typescript
'use client';

import { useState } from 'react';
import { Button } from '@/components/common/Button';
import { exportToCSV, formatters, useCSVExport } from '@/lib/utils/csv-export';
import toast from '@/lib/toast-enhanced';

export default function CSVExportTestPage() {
  const { exportData, isExporting } = useCSVExport();

  const sampleData = [
    {
      id: 1,
      name: 'John Doe',
      email: 'john@example.com',
      role: 'Admin',
      createdAt: new Date('2024-01-01'),
      salary: 50000,
      active: true,
    },
    {
      id: 2,
      name: 'Jane Smith',
      email: 'jane@example.com',
      role: 'User',
      createdAt: new Date('2024-01-15'),
      salary: 45000,
      active: true,
    },
    {
      id: 3,
      name: 'Bob Johnson',
      email: 'bob@example.com',
      role: 'Manager',
      createdAt: new Date('2024-02-01'),
      salary: 60000,
      active: false,
    },
  ];

  const columns = [
    { key: 'id', label: 'ID' },
    { key: 'name', label: 'Name' },
    { key: 'email', label: 'Email' },
    { key: 'role', label: 'Role' },
    { key: 'createdAt', label: 'Created At', format: formatters.datetime },
    { key: 'salary', label: 'Salary', format: (value: number) => formatters.currency(value, 'USD') },
    { key: 'active', label: 'Active', format: formatters.boolean },
  ];

  const handleExport = async () => {
    await exportData(sampleData, columns, {
      filename: `users-export-${new Date().toISOString()}.csv`,
    });
    toast.success('CSV exported successfully!');
  };

  return (
    <div className="container mx-auto py-8">
      <h1 className="text-2xl font-bold mb-6">CSV Export Test</h1>
      
      <div className="mb-6">
        <table id="test-table" className="w-full rounded-lg border bg-card">
          <thead>
            <tr className="border-b">
              {columns.map((col) => (
                <th key={col.key as string} className="p-4 text-left">
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sampleData.map((row) => (
              <tr key={row.id} className="border-b last:border-0">
                <td className="p-4">{row.id}</td>
                <td className="p-4">{row.name}</td>
                <td className="p-4">{row.email}</td>
                <td className="p-4">{row.role}</td>
                <td className="p-4">{new Date(row.createdAt).toLocaleDateString()}</td>
                <td className="p-4">${row.salary.toLocaleString()}</td>
                <td className="p-4">{row.active ? 'Yes' : 'No'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex gap-4">
        <Button onClick={handleExport} disabled={isExporting}>
          {isExporting ? 'Exporting...' : 'Export with Formatters'}
        </Button>
      </div>
    </div>
  );
}
```

**Test Steps:**
1. Navigate to http://localhost:3000/test/csv-export
2. Click "Export with Formatters"
3. Check downloaded CSV file

**Expected Results:**
- ✅ CSV file downloads
- ✅ Dates formatted correctly
- ✅ Currency formatted as $50,000
- ✅ Booleans show as Yes/No

### 2.4 Test Loading Skeletons

Create test page: `app/test/skeletons/page.tsx`

```typescript
'use client';

import { useState } from 'react';
import { Button } from '@/components/common/Button';
import {
  CardSkeleton,
  TableSkeleton,
  ListSkeleton,
  DashboardSkeleton,
  ProfileSkeleton,
} from '@/components';

export default function SkeletonsTestPage() {
  const [showCard, setShowCard] = useState(true);
  const [showTable, setShowTable] = useState(true);
  const [showList, setShowList] = useState(true);

  return (
    <div className="container mx-auto py-8 space-y-8">
      <h1 className="text-2xl font-bold">Loading Skeletons Test</h1>

      <div>
        <div className="flex gap-4 mb-4">
          <Button onClick={() => setShowCard(!showCard)}>
            Toggle Card Skeleton
          </Button>
          <Button onClick={() => setShowTable(!showTable)}>
            Toggle Table Skeleton
          </Button>
          <Button onClick={() => setShowList(!showList)}>
            Toggle List Skeleton
          </Button>
        </div>
      </div>

      <div className="space-y-8">
        <div>
          <h2 className="text-lg font-semibold mb-4">Card Skeleton</h2>
          {showCard ? <CardSkeleton /> : <div className="p-6 border rounded-lg">Loaded Content</div>}
        </div>

        <div>
          <h2 className="text-lg font-semibold mb-4">Table Skeleton</h2>
          {showTable ? <TableSkeleton rows={5} columns={4} /> : <div className="p-6 border rounded-lg">Loaded Table</div>}
        </div>

        <div>
          <h2 className="text-lg font-semibold mb-4">List Skeleton</h2>
          {showList ? <ListSkeleton items={5} /> : <div className="p-6 border rounded-lg">Loaded List</div>}
        </div>

        <div>
          <h2 className="text-lg font-semibold mb-4">Dashboard Skeleton</h2>
          <DashboardSkeleton />
        </div>

        <div>
          <h2 className="text-lg font-semibold mb-4">Profile Skeleton</h2>
          <ProfileSkeleton />
        </div>
      </div>
    </div>
  );
}
```

**Test Steps:**
1. Navigate to http://localhost:3000/test/skeletons
2. Toggle each skeleton type
3. Observe animations

**Expected Results:**
- ✅ Smooth pulse animations
- ✅ Proper layout and sizing
- ✅ Toggle between skeleton and content works

### 2.5 Test Empty States

Create test page: `app/test/empty-states/page.tsx`

```typescript
'use client';

import { EmptyStates } from '@/components';
import toast from '@/lib/toast-enhanced';

export default function EmptyStatesTestPage() {
  return (
    <div className="container mx-auto py-8 space-y-8">
      <h1 className="text-2xl font-bold mb-6">Empty States Test</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="p-6 border rounded-lg">
          <h3 className="font-semibold mb-4">No Results</h3>
          <EmptyStates.NoResults />
        </div>

        <div className="p-6 border rounded-lg">
          <h3 className="font-semibold mb-4">No Data</h3>
          <EmptyStates.NoData />
        </div>

        <div className="p-6 border rounded-lg">
          <h3 className="font-semibold mb-4">No Files</h3>
          <EmptyStates.NoFiles
            action={{
              label: 'Upload File',
              onClick: () => toast.info('Upload clicked'),
            }}
          />
        </div>

        <div className="p-6 border rounded-lg">
          <h3 className="font-semibold mb-4">No Users</h3>
          <EmptyStates.NoUsers
            action={{
              label: 'Invite Users',
              onClick: () => toast.info('Invite clicked'),
            }}
          />
        </div>

        <div className="p-6 border rounded-lg">
          <h3 className="font-semibold mb-4">Error</h3>
          <EmptyStates.Error />
        </div>

        <div className="p-6 border rounded-lg">
          <h3 className="font-semibold mb-4">Success</h3>
          <EmptyStates.Success />
        </div>
      </div>
    </div>
  );
}
```

**Test Steps:**
1. Navigate to http://localhost:3000/test/empty-states
2. Click action buttons
3. Verify toasts appear

**Expected Results:**
- ✅ Icons display correctly
- ✅ Text is readable
- ✅ Action buttons work
- ✅ Toasts appear on click

### 2.6 Test Enhanced Toasts

Create test page: `app/test/toasts/page.tsx`

```typescript
'use client';

import { Button } from '@/components/common/Button';
import toast, { toastPresets } from '@/lib/toast-enhanced';

export default function ToastsTestPage() {
  const testPromise = () =>
    new Promise((resolve) => setTimeout(resolve, 2000));

  return (
    <div className="container mx-auto py-8">
      <h1 className="text-2xl font-bold mb-6">Enhanced Toasts Test</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Button onClick={() => toast.success('Success message')}>
          Success Toast
        </Button>
        <Button onClick={() => toast.error('Error message')}>
          Error Toast
        </Button>
        <Button onClick={() => toast.warning('Warning message')}>
          Warning Toast
        </Button>
        <Button onClick={() => toast.info('Info message')}>
          Info Toast
        </Button>
        <Button onClick={() => toast.loading('Loading...')}>
          Loading Toast
        </Button>
        <Button
          onClick={() =>
            toast.promise(testPromise(), {
              loading: 'Processing...',
              success: 'Done!',
              error: 'Failed!',
            })
          }
        >
          Promise Toast
        </Button>

        <Button onClick={() => toastPresets.saved()}>
          Saved Preset
        </Button>
        <Button onClick={() => toastPresets.deleted('User')}>
          Deleted Preset
        </Button>
        <Button onClick={() => toastPresets.loginSuccess()}>
          Login Success
        </Button>
        <Button onClick={() => toastPresets.copied()}>
          Copied Preset
        </Button>
        <Button onClick={() => toastPresets.networkError()}>
          Network Error
        </Button>
        <Button onClick={() => toast.dismissAll()}>
          Dismiss All
        </Button>
      </div>
    </div>
  );
}
```

**Test Steps:**
1. Navigate to http://localhost:3000/test/toasts
2. Click each button
3. Test promise toast
4. Test dismiss all

**Expected Results:**
- ✅ Toasts appear correctly
- ✅ Icons show properly
- ✅ Promise toast transitions (loading → success)
- ✅ Dismiss all clears toasts

---

## 🚀 **Quick Test Script**

Create `scripts/test-quick-wins.sh`:

```bash
#!/bin/bash

echo "🧪 Testing Quick Win Features..."
echo ""

# Start dev server in background
echo "🚀 Starting dev server..."
npm run dev &
SERVER_PID=$!

# Wait for server to start
sleep 5

# Open test URLs
echo "📝 Opening test pages..."
open http://localhost:3000/test/bulk-actions
sleep 2
open http://localhost:3000/test/csv-export
sleep 2
open http://localhost:3000/test/skeletons
sleep 2
open http://localhost:3000/test/empty-states
sleep 2
open http://localhost:3000/test/toasts

echo ""
echo "✅ Test pages opened!"
echo "Press Ctrl+C to stop the server"
echo ""
echo "Test keyboard shortcuts:"
echo "  - Press '?' to see shortcuts"
echo "  - Press 'H' to go home"
echo "  - Press 'Ctrl+K' for search"

# Wait for user to stop
wait $SERVER_PID
```

---

## ✅ **Integration Checklist**

- [ ] Update `app/layout.tsx` with KeyboardShortcutsProvider
- [ ] Add `data-search-input` to search component
- [ ] Create test pages for each feature
- [ ] Test keyboard shortcuts
- [ ] Test bulk actions
- [ ] Test CSV export
- [ ] Test loading skeletons
- [ ] Test empty states
- [ ] Test enhanced toasts
- [ ] Verify all features work together

---

## 📊 **Expected Test Results**

| Feature | Test | Expected Result |
|---------|------|-----------------|
| Keyboard Shortcuts | Press `?` | Modal shows shortcuts |
| Keyboard Shortcuts | Press `Ctrl+K` | Search focuses |
| Bulk Actions | Select items | Toolbar appears |
| Bulk Actions | Click action | Toast confirms |
| CSV Export | Click export | File downloads |
| CSV Export | Check file | Data formatted |
| Skeletons | Toggle | Smooth animation |
| Empty States | View states | Icons/text show |
| Toasts | Click buttons | Toasts appear |
| Toasts | Promise toast | Loading → success |

---

## 🎯 **Next Steps**

1. **Run integration:** Update layout.tsx
2. **Create test pages:** Copy test code above
3. **Run tests:** `npm run dev` and visit test pages
4. **Verify:** Check all features work
5. **Use in production:** Replace loading/empty states in real pages

---

**All features are ready to integrate and test!** 🚀

For detailed usage, see `QUICK_WINS_GUIDE.md`
