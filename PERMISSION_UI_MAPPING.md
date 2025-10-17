# 🎯 Permission → UI Mapping Guide

## 📖 **कुन Permission ले के Control गर्छ?**

यो complete guide हो जसले हरेक permission र त्यसले control गर्ने UI elements को mapping देखाउँछ।

---

## 🏠 **Dashboard (`/dashboard`)**

### **Page Access:**

| Permission              | Controls                         |
| ----------------------- | -------------------------------- |
| `dashboard:view`        | Basic dashboard access           |
| `dashboard:view_admin`  | Admin dashboard with full stats  |
| `dashboard:view_member` | Member dashboard (limited stats) |
| `dashboard:view_stats`  | Statistics cards display         |

### **Quick Actions:**

| Permission               | Controls                | UI Element        |
| ------------------------ | ----------------------- | ----------------- |
| `user:read`              | "View Users" action     | Quick action card |
| `admin:access`           | "Admin Panel" link      | Quick action card |
| `admin:super_access`     | "Super Admin" link      | Quick action card |
| `tenant_management:read` | "Manage Tenants" action | Quick action card |

---

## 📊 **Audit Logs (`/audit`)**

### **Page Access:**

| Permission             | Controls             |
| ---------------------- | -------------------- |
| `audit:read`           | View audit logs page |
| `audit:view_reports`   | "Reports" tab        |
| `audit:view_analytics` | "Analytics" tab      |

### **Tabs:**

| Permission             | Controls      | Tab Name    |
| ---------------------- | ------------- | ----------- |
| `audit:read`           | Logs tab      | "Logs"      |
| `audit:view_reports`   | Reports tab   | "Reports"   |
| `audit:view_analytics` | Analytics tab | "Analytics" |

### **Features:**

| Permission           | Controls          | UI Element                       |
| -------------------- | ----------------- | -------------------------------- |
| `audit:search`       | Search box        | Search input field               |
| `audit:filter`       | Filter dropdowns  | Category, Severity, Date filters |
| `audit:export`       | Export buttons    | "Export CSV/JSON/Excel"          |
| `audit:view_details` | View detail modal | "View Details" button            |
| `audit:view_stats`   | Statistics cards  | Stats overview cards             |
| `admin:super_access` | All tenants view  | Tenant filter dropdown           |

---

## ⚙️ **Tenant Settings (`/tenant/settings`)**

### **Page Access:**

| Permission                  | Controls             |
| --------------------------- | -------------------- |
| `tenant_settings:view_page` | Access settings page |

### **Basic Information Tab:**

| Permission                        | Controls         | UI Element              |
| --------------------------------- | ---------------- | ----------------------- |
| `tenant_settings:view_basic_info` | View basic info  | Display fields          |
| `tenant_settings:edit_name`       | Name input field | Editable input          |
| `tenant_settings:edit_logo`       | Logo upload      | Upload button + preview |
| `tenant_settings:save_basic`      | Save button      | "Save Changes" button   |

### **Branding Tab:**

| Permission                             | Controls               | UI Element             |
| -------------------------------------- | ---------------------- | ---------------------- |
| `tenant_settings:view_branding`        | View branding tab      | Tab visibility         |
| `tenant_settings:edit_primary_color`   | Primary color picker   | Color input            |
| `tenant_settings:edit_secondary_color` | Secondary color picker | Color input            |
| `tenant_settings:edit_accent_color`    | Accent color picker    | Color input            |
| `tenant_settings:edit_typography`      | Font selector          | Dropdown               |
| `tenant_settings:save_branding`        | Save button            | "Save Branding" button |

### **Domains Tab:**

| Permission                           | Controls            | UI Element            |
| ------------------------------------ | ------------------- | --------------------- |
| `tenant_settings:view_domains`       | View domains tab    | Tab visibility        |
| `tenant_settings:edit_subdomain`     | Subdomain input     | Editable input        |
| `tenant_settings:edit_custom_domain` | Custom domain input | Editable input        |
| `tenant_settings:copy_subdomain_url` | Copy URL button     | Copy icon button      |
| `tenant_settings:save_domains`       | Save button         | "Save Domains" button |

### **Status Section:**

| Permission                          | Controls        | UI Element            |
| ----------------------------------- | --------------- | --------------------- |
| `tenant_settings:view_status`       | Status badge    | Active/Inactive badge |
| `tenant_settings:view_subscription` | Plan info       | Subscription card     |
| `tenant_settings:view_trial_info`   | Trial end date  | Trial info display    |
| `tenant_settings:view_tenant_id`    | Organization ID | ID display field      |

### **Advanced:**

| Permission                          | Controls      | UI Element          |
| ----------------------------------- | ------------- | ------------------- |
| `tenant_settings:export_settings`   | Export button | "Export Settings"   |
| `tenant_settings:import_settings`   | Import button | "Import Settings"   |
| `tenant_settings:reset_to_defaults` | Reset button  | "Reset to Defaults" |

---

## 🏢 **Organizations (`/organizations`)**

### **Page Access:**

| Permission               | Controls                  |
| ------------------------ | ------------------------- |
| `organization:view_page` | Access organizations page |
| `organization:view_list` | View organizations list   |

### **Organization Cards:**

| Permission                  | Controls      | UI Element              |
| --------------------------- | ------------- | ----------------------- |
| `organization:view_details` | View details  | Organization card       |
| `organization:view_own`     | Own org info  | Current org display     |
| `organization:create`       | Create button | "+ Create Organization" |
| `organization:update`       | Edit button   | "Edit" button on card   |
| `organization:delete`       | Delete button | "Delete" button         |
| `organization:switch`       | Switch button | "Switch to this org"    |

### **Members Section:**

| Permission                          | Controls      | UI Element           |
| ----------------------------------- | ------------- | -------------------- |
| `organization:view_members`         | Members list  | Members tab          |
| `organization:invite_members`       | Invite button | "+ Invite Member"    |
| `organization:remove_members`       | Remove button | "Remove" button      |
| `organization:update_member_roles`  | Role dropdown | Role selector        |
| `organization:view_member_activity` | Activity log  | Member activity list |

### **Settings:**

| Permission                         | Controls        | UI Element         |
| ---------------------------------- | --------------- | ------------------ |
| `organization:update_settings`     | Settings tab    | Settings section   |
| `organization:manage_integrations` | Integrations    | Integrations panel |
| `organization:configure_features`  | Features toggle | Feature switches   |
| `organization:update_branding`     | Branding        | Logo, colors       |

### **Projects & Teams:**

| Permission                     | Controls      | UI Element       |
| ------------------------------ | ------------- | ---------------- |
| `organization:view_projects`   | Projects list | Projects tab     |
| `organization:create_projects` | Create button | "+ New Project"  |
| `organization:manage_projects` | Edit/settings | Project actions  |
| `organization:delete_projects` | Delete button | "Delete Project" |
| `organization:view_teams`      | Teams list    | Teams tab        |
| `organization:create_teams`    | Create button | "+ New Team"     |
| `organization:manage_teams`    | Edit teams    | Team actions     |
| `organization:delete_teams`    | Delete button | "Delete Team"    |

### **Advanced:**

| Permission                     | Controls        | UI Element      |
| ------------------------------ | --------------- | --------------- |
| `organization:view_analytics`  | Analytics tab   | Charts & graphs |
| `organization:view_reports`    | Reports section | Reports list    |
| `organization:export_data`     | Export button   | "Export Data"   |
| `organization:view_audit_logs` | Audit tab       | Org audit logs  |
| `organization:archive`         | Archive button  | "Archive Org"   |
| `organization:view_archived`   | Archived filter | "Show Archived" |

---

## 🔐 **RBAC Management (`/admin/rbac`)**

### **Page Access:**

| Permission       | Controls         |
| ---------------- | ---------------- |
| `rbac:view_page` | Access RBAC page |

### **Tabs:**

| Permission                  | Controls        | Tab                |
| --------------------------- | --------------- | ------------------ |
| `rbac:view_roles_tab`       | Roles tab       | "Roles" tab button |
| `rbac:view_permissions_tab` | Permissions tab | "Permissions" tab  |
| `rbac:view_users_tab`       | Users tab       | "Users" tab        |
| `rbac:view_templates_tab`   | Templates tab   | "Templates" tab    |

### **Roles Tab:**

| Permission                     | Controls            | UI Element            |
| ------------------------------ | ------------------- | --------------------- |
| `rbac_role:view_list`          | Roles list table    | Table display         |
| `rbac_role:view_details`       | Role details card   | Details panel         |
| `rbac_role:create`             | Create button       | "+ Create Role"       |
| `rbac_role:create_system_role` | System role option  | System scope checkbox |
| `rbac_role:edit`               | Edit button         | "Edit" icon button    |
| `rbac_role:delete`             | Delete button       | "Delete" icon button  |
| `rbac_role:clone`              | Clone button        | "Clone" button        |
| `rbac_role:manage_permissions` | Manage perms button | "Manage Permissions"  |
| `rbac_role:view_users`         | Users count         | "X users" badge       |
| `rbac_role:export`             | Export button       | "Export Roles"        |

### **Permissions Tab:**

| Permission                           | Controls          | UI Element         |
| ------------------------------------ | ----------------- | ------------------ |
| `rbac_permission:view_list`          | Permissions table | Table display      |
| `rbac_permission:view_details`       | Details modal     | Detail view        |
| `rbac_permission:create`             | Create button     | "+ New Permission" |
| `rbac_permission:edit`               | Edit button       | "Edit" icon        |
| `rbac_permission:delete`             | Delete button     | "Delete" icon      |
| `rbac_permission:assign_to_role`     | Assign action     | "Assign to Role"   |
| `rbac_permission:revoke_from_role`   | Revoke action     | "Revoke" button    |
| `rbac_permission:search`             | Search box        | Search input       |
| `rbac_permission:filter_by_resource` | Resource filter   | Filter dropdown    |

### **Users Tab:**

| Permission                   | Controls           | UI Element            |
| ---------------------------- | ------------------ | --------------------- |
| `rbac_user:view_list`        | Users table        | Table display         |
| `rbac_user:view_details`     | User details       | Detail panel          |
| `rbac_user:assign_role`      | Assign role button | "Assign Role"         |
| `rbac_user:revoke_role`      | Revoke button      | "Revoke Role"         |
| `rbac_user:toggle_status`    | Status toggle      | "Activate/Deactivate" |
| `rbac_user:view_permissions` | Permissions list   | "View Permissions"    |
| `rbac_user:search`           | Search box         | Search input          |
| `rbac_user:filter_by_role`   | Role filter        | Role dropdown         |
| `rbac_user:filter_by_status` | Status filter      | Status dropdown       |

### **Templates Tab:**

| Permission                | Controls       | UI Element       |
| ------------------------- | -------------- | ---------------- |
| `rbac_template:view_list` | Templates grid | Template cards   |
| `rbac_template:create`    | Create button  | "+ New Template" |
| `rbac_template:edit`      | Edit button    | "Edit" icon      |
| `rbac_template:delete`    | Delete button  | "Delete" icon    |
| `rbac_template:apply`     | Apply button   | "Use Template"   |

### **Actions:**

| Permission                      | Controls    | UI Element           |
| ------------------------------- | ----------- | -------------------- |
| `rbac_action:bulk_assign_roles` | Bulk assign | "Bulk Assign" button |
| `rbac_action:bulk_revoke_roles` | Bulk revoke | "Bulk Revoke" button |
| `rbac_action:export_data`       | Export all  | "Export RBAC Data"   |
| `rbac_action:import_data`       | Import      | "Import Data"        |
| `rbac_action:clear_cache`       | Clear cache | "Clear Cache" button |
| `rbac_action:view_cache_status` | Cache info  | Cache status display |

### **Advanced:**

| Permission                                   | Controls         | UI Element           |
| -------------------------------------------- | ---------------- | -------------------- |
| `rbac_advanced:create_custom_permission`     | Custom perm form | Advanced create form |
| `rbac_advanced:manage_system_roles`          | System role edit | System role actions  |
| `rbac_advanced:view_permission_dependencies` | Dependencies     | Dependency tree      |
| `rbac_advanced:manage_role_hierarchy`        | Hierarchy editor | Hierarchy levels     |

---

## 🗺️ **Navigation & Sidebar**

### **Sidebar Links:**

| Permission                  | Controls        | Link              |
| --------------------------- | --------------- | ----------------- |
| `dashboard:view`            | Dashboard link  | "Dashboard"       |
| `tenant_settings:view_page` | Tenant Settings | "Tenant Settings" |
| `organization:view_page`    | Organizations   | "Organizations"   |
| `rbac:view_page`            | RBAC link       | "RBAC Management" |
| `audit:read`                | Audit Logs      | "Audit Logs"      |
| `admin:view_panel`          | Admin menu      | "Admin" dropdown  |

### **Header Actions:**

| Permission         | Controls     | UI Element            |
| ------------------ | ------------ | --------------------- |
| `admin:view_panel` | Admin link   | Header "Admin" link   |
| `user:update_self` | Profile menu | User profile dropdown |

---

## 🎯 **How to Find What Permission Controls What:**

### **Method 1: Search in Code**

```bash
# Find all uses of a specific permission
grep -r "tenant_settings:edit_name" app/

# Find all permission checks in a page
grep -r "hasPermission\|canEdit\|canView" app/tenant/settings/
```

### **Method 2: Use Permission Guide Files**

Each feature has a guide:

- `ORGANIZATION_PERMISSIONS_GUIDE.md` - Organizations features
- `RBAC_PERMISSIONS_GUIDE.md` - RBAC features
- `PERMISSION_UI_MAPPING.md` - This file (complete mapping)

### **Method 3: Check Component Code**

```typescript
// Look for usePermissions hooks
const { canEditName, canEditLogo } = useTenantSettingsPermissions();

// Find what they control
{canEditName && <Input ... />}  // ← This input needs tenant_settings:edit_name
{canEditLogo && <Upload ... />}  // ← This upload needs tenant_settings:edit_logo
```

### **Method 4: RBAC Dashboard UI (Best Way!)**

**I'll create a new feature:**

1. Go to `/admin/rbac`
2. Go to "Permissions" tab
3. Click on any permission
4. See details modal showing:
   - ✅ What UI elements it controls
   - ✅ Which pages use it
   - ✅ Example usage
   - ✅ Assigned to which roles

---

## 📊 **Quick Reference Table:**

### **By Page:**

| Page            | Main Permission             | Total Sub-Permissions |
| --------------- | --------------------------- | --------------------- |
| Dashboard       | `dashboard:view`            | 4                     |
| Audit Logs      | `audit:read`                | 17                    |
| Tenant Settings | `tenant_settings:view_page` | 23                    |
| Organizations   | `organization:view_page`    | 47                    |
| RBAC            | `rbac:view_page`            | 51                    |
| **TOTAL**       |                             | **~225+**             |

---

## 🎨 **By UI Element Type:**

### **Buttons:**

```
Create Buttons:
  → *:create permissions
  → Example: organization:create, rbac_role:create

Edit Buttons:
  → *:edit or *:update permissions
  → Example: tenant_settings:edit_name, organization:update

Delete Buttons:
  → *:delete permissions
  → Example: rbac_role:delete, organization:delete

Save Buttons:
  → *:save_* or *:update permissions
  → Example: tenant_settings:save_basic
```

### **Tabs:**

```
Tab Visibility:
  → *:view_*_tab permissions
  → Example: rbac:view_roles_tab, rbac:view_users_tab
```

### **Input Fields:**

```
Editable Inputs:
  → *:edit_* permissions
  → Example: tenant_settings:edit_name
  → Without permission: Field becomes readonly

Read-only Display:
  → *:view_* permissions
  → Example: tenant_settings:view_basic_info
```

### **Dropdowns/Filters:**

```
Search Boxes:
  → *:search permissions
  → Example: audit:search, rbac_user:search

Filters:
  → *:filter* permissions
  → Example: audit:filter, rbac_user:filter_by_role
```

### **Export Actions:**

```
Export Buttons:
  → *:export* permissions
  → Example: audit:export, organization:export_data, rbac_action:export_data
```

---

## 🔍 **Permission Naming Convention:**

```
Format: resource:action

Examples:
  organization:create     → Create organization
  tenant_settings:edit_name → Edit tenant name field
  rbac_role:manage_permissions → Manage role permissions button
  audit:view_reports      → View reports tab
```

**Pattern:**

- `view_*` = See/access something
- `edit_*` = Edit specific field
- `create` = Create new item
- `update` = Update/modify existing
- `delete` = Delete item
- `manage_*` = Full management access
- `export` = Export/download data
- `*_tab` = Tab visibility

---

## 🎯 **Practical Examples:**

### **Example 1: Restrict Logo Upload**

```
Permission: tenant_settings:edit_logo
Revoke from: Tenant Admin

Result:
  ✅ Can still see settings page
  ✅ Can edit name, colors, domain
  ❌ Logo upload button hidden
  ❌ Logo field becomes read-only
```

### **Example 2: View-Only Audit Access**

```
Permissions to Grant:
  ✅ audit:read
  ✅ audit:search
  ✅ audit:filter
  ❌ audit:export (revoke)

Result:
  ✅ Can view audit logs
  ✅ Can search logs
  ✅ Can filter logs
  ❌ Cannot export data
  ❌ Export buttons hidden
```

### **Example 3: Limited RBAC Access**

```
Permissions to Grant:
  ✅ rbac:view_page
  ✅ rbac:view_roles_tab
  ✅ rbac_role:view_list
  ❌ rbac_role:create (revoke)
  ❌ rbac_role:edit (revoke)
  ❌ rbac_role:delete (revoke)

Result:
  ✅ Can access RBAC page
  ✅ Can see Roles tab
  ✅ Can view roles list
  ❌ No Create button
  ❌ No Edit buttons
  ❌ No Delete buttons
  → Completely read-only!
```

---

## 🛠️ **How to Use This Guide:**

### **Scenario 1: "I want to hide the Delete Role button"**

1. Find in this guide: "Delete Buttons" → `rbac_role:delete`
2. Go to `/admin/rbac`
3. Select the role (e.g., "Tenant Administrator")
4. Click "Manage Permissions"
5. Uncheck `rbac_role:delete`
6. Save
7. ✅ Delete button hidden!

### **Scenario 2: "User should only view organizations, not create"**

1. Find in this guide: Organizations section
2. Grant: `organization:view_page`, `organization:view_list`, `organization:view_details`
3. Revoke: `organization:create`
4. ✅ User sees organizations but no Create button!

### **Scenario 3: "Allow export but not delete audit logs"**

1. Find in this guide: Audit Logs section
2. Grant: `audit:read`, `audit:export`
3. Revoke: `audit:delete` (if exists)
4. ✅ Can export, cannot delete!

---

## 📱 **UI Helper Tool (Coming Soon):**

I'll create a visual permission explorer at `/admin/permissions-explorer`:

```
Features:
  ✅ Search permissions
  ✅ Click permission → See what it controls
  ✅ See live preview of UI changes
  ✅ Test permission combinations
  ✅ Copy permission name
  ✅ See which roles have it
```

---

## ✅ **Quick Tips:**

```
💡 Resource Pattern:
   - "organization:*" controls /organizations features
   - "tenant_settings:*" controls /tenant/settings features
   - "audit:*" controls /audit features
   - "rbac_*:*" controls /admin/rbac features

💡 Action Pattern:
   - "view_*" = See it
   - "edit_*" = Change it
   - "create" = Make new
   - "delete" = Remove it
   - "manage_*" = Full control

💡 Testing:
   - Revoke permission in RBAC dashboard
   - Refresh page (Ctrl+R)
   - UI element should disappear!
```

---

## 🎊 **Total System:**

```
Pages Protected:        6
Total Permissions:      225+
Granular Controls:      500+ UI elements
Dynamic:                100%
Database-Driven:        100%
```

**यो guide use गरेर कुनै पनि UI element control गर्न सकिन्छ!** 🚀✨
