/**
 * Generate Complete UI Mapping for All Permissions
 *
 * Creates comprehensive TypeScript mapping object for all 298 permissions
 */

import { PrismaClient } from '@prisma/client';
import * as fs from 'fs';
import * as path from 'path';

const prisma = new PrismaClient();

interface PermissionMapping {
  page: string;
  uiElement: string;
  controls: string;
  example: string;
  category: string;
}

function generateMapping(
  resource: string,
  action: string,
  description: string
): PermissionMapping {
  // Determine page - order matters (more specific first)
  let page = 'Other';
  if (resource.includes('dashboard')) page = 'Dashboard';
  else if (
    resource.includes('audit_log') ||
    resource.includes('audit_analytics') ||
    resource.includes('audit_stats')
  )
    page = 'Audit Logs';
  else if (resource.includes('audit')) page = 'Audit Logs';
  else if (resource.includes('tenant_settings')) page = 'Tenant Settings';
  else if (resource.includes('tenant_management')) page = 'Tenant Management';
  else if (resource === 'tenant')
    page = 'Tenant Management'; // Basic tenant:read, tenant:update
  else if (resource.includes('organization_detail'))
    page = 'Organization Details';
  else if (resource.includes('organization_setup')) page = 'Organization Setup';
  else if (resource.includes('organization')) page = 'Organizations';
  else if (resource.includes('rbac_role')) page = 'RBAC - Roles';
  else if (resource.includes('rbac_permission')) page = 'RBAC - Permissions';
  else if (resource.includes('rbac_user')) page = 'RBAC - Users';
  else if (resource.includes('rbac_template')) page = 'RBAC - Templates';
  else if (resource.includes('rbac_stats')) page = 'RBAC - Stats';
  else if (resource.includes('rbac_action')) page = 'RBAC - Actions';
  else if (resource.includes('rbac_advanced')) page = 'RBAC - Advanced';
  else if (resource.includes('rbac')) page = 'RBAC';
  else if (resource.includes('super_admin')) page = 'Super Admin';
  else if (resource.includes('profile')) page = 'Profile';
  else if (resource.includes('subscription')) page = 'Subscription';
  else if (resource === 'settings') page = 'Settings';
  else if (resource.includes('user')) page = 'User Management';
  else if (resource.includes('role') || resource.includes('permission'))
    page = 'RBAC';
  else if (resource.includes('billing')) page = 'Billing';
  else if (resource.includes('analytics')) page = 'Analytics';
  else if (resource.includes('project')) page = 'Projects';
  else if (resource.includes('team')) page = 'Teams';
  else if (resource.includes('file')) page = 'Files';
  else if (resource.includes('admin')) page = 'Admin Panel';

  // Determine UI element type
  let uiElement = 'Feature';
  let controls = description || `${action} action for ${resource}`;
  let example = '';

  if (action.includes('view_page')) {
    uiElement = 'Page Access';
    controls = `Access to ${page} page`;
    example = `Sidebar link "${page}" visibility + page content access`;
  } else if (action.includes('view_') && action.includes('_tab')) {
    const tabName = action.replace('view_', '').replace('_tab', '');
    uiElement = `${tabName.charAt(0).toUpperCase() + tabName.slice(1)} Tab`;
    controls = `View ${tabName} tab in ${page}`;
    example = `"${tabName.charAt(0).toUpperCase() + tabName.slice(1)}" tab button visibility`;
  } else if (action === 'create' || action.includes('create_')) {
    uiElement = 'Create Button';
    controls = description || `Create new ${resource}`;
    example = `"+ Create" or "+ New ${resource}" button`;
  } else if (action === 'edit' || action.includes('edit_')) {
    const field = action.replace('edit_', '');
    uiElement = field
      ? `${field.charAt(0).toUpperCase() + field.slice(1)} Edit`
      : 'Edit Button';
    controls = description || `Edit ${field || resource}`;
    example = field
      ? `${field} input field (editable vs readonly)`
      : '"Edit" button on card/row';
  } else if (action === 'update' || action.includes('update_')) {
    const field = action.replace('update_', '');
    uiElement = field
      ? `${field.charAt(0).toUpperCase() + field.slice(1)} Update`
      : 'Update Button';
    controls = description || `Update ${field || resource}`;
    example = field
      ? `Update ${field} form/button`
      : '"Update" or "Save" button';
  } else if (action === 'delete') {
    uiElement = 'Delete Button';
    controls = description || `Delete ${resource}`;
    example = '"Delete" or "Remove" button on card/row';
  } else if (action === 'save' || action.includes('save_')) {
    const section = action.replace('save_', '');
    uiElement = `Save ${section} Button`;
    controls = description || `Save ${section} changes`;
    example = `"Save Changes" button in ${section} section`;
  } else if (action === 'export' || action.includes('export_')) {
    const format = action.replace('export_', '');
    uiElement = format
      ? `Export ${format.toUpperCase()} Button`
      : 'Export Button';
    controls = description || `Export ${resource} data`;
    example = format
      ? `"Export ${format.toUpperCase()}" button`
      : '"Export" button with format options';
  } else if (action === 'search') {
    uiElement = 'Search Box';
    controls = description || `Search ${resource}`;
    example = 'Search input field at top of list/table';
  } else if (action.includes('filter')) {
    const filterType = action.replace('filter_by_', '').replace('filter_', '');
    uiElement = filterType
      ? `${filterType.charAt(0).toUpperCase() + filterType.slice(1)} Filter`
      : 'Filter Dropdown';
    controls = description || `Filter by ${filterType || 'criteria'}`;
    example = filterType
      ? `${filterType} filter dropdown`
      : 'Filter dropdown/buttons';
  } else if (action.includes('view_list') || action.includes('view_all')) {
    uiElement = 'List/Table View';
    controls = description || `View ${resource} list`;
    example = `${resource} table/grid display`;
  } else if (
    action.includes('view_details') ||
    action.includes('view_detail')
  ) {
    uiElement = 'Details View';
    controls = description || `View ${resource} details`;
    example = 'Detail modal or page with full information';
  } else if (action.includes('view')) {
    const viewWhat = action.replace('view_', '');
    uiElement = viewWhat
      ? `View ${viewWhat.replace(/_/g, ' ')}`
      : 'View Access';
    controls = description || `View ${viewWhat || resource}`;
    example = viewWhat ? `${viewWhat} display/section` : 'General view access';
  } else if (action.includes('manage')) {
    const manageWhat = action.replace('manage_', '');
    uiElement = `Manage ${manageWhat.replace(/_/g, ' ')} Button`;
    controls = description || `Full management of ${manageWhat}`;
    example = `"Manage ${manageWhat}" button/section with full controls`;
  } else if (action.includes('assign')) {
    uiElement = 'Assign Action';
    controls = description || `Assign ${resource}`;
    example = '"Assign" button or dropdown selection';
  } else if (action.includes('revoke')) {
    uiElement = 'Revoke Action';
    controls = description || `Revoke ${resource}`;
    example = '"Revoke" or "Remove" button';
  } else if (action.includes('toggle')) {
    uiElement = 'Toggle Button';
    controls = description || `Toggle ${resource} status`;
    example = 'Toggle switch or status button';
  } else if (action.includes('invite')) {
    uiElement = 'Invite Button';
    controls = description || `Invite to ${resource}`;
    example = '"+ Invite" or "Send Invitation" button';
  } else if (action.includes('clone') || action.includes('copy')) {
    uiElement = 'Clone/Copy Button';
    controls = description || `Clone ${resource}`;
    example = '"Clone" or "Duplicate" button';
  } else if (action.includes('import')) {
    uiElement = 'Import Button';
    controls = description || `Import ${resource}`;
    example = '"Import" button with file upload';
  } else if (action.includes('upload')) {
    uiElement = 'Upload Button';
    controls = description || `Upload ${resource}`;
    example = 'File upload button/dropzone';
  } else if (action.includes('download')) {
    uiElement = 'Download Button';
    controls = description || `Download ${resource}`;
    example = '"Download" button or link';
  }

  // Determine category for color coding
  let category = 'General';
  if (action.includes('view') || action.includes('read')) category = 'View';
  else if (action.includes('create') || action.includes('add'))
    category = 'Create';
  else if (action.includes('edit') || action.includes('update'))
    category = 'Edit';
  else if (action.includes('delete') || action.includes('remove'))
    category = 'Delete';
  else if (action.includes('export') || action.includes('import'))
    category = 'Data';
  else if (
    action.includes('manage') ||
    action.includes('assign') ||
    action.includes('revoke')
  )
    category = 'Manage';

  return {
    page,
    uiElement,
    controls,
    example,
    category,
  };
}

async function generate() {
  try {
    console.log('🔧 Generating Complete UI Mapping...\n');

    // Fetch all permissions
    const permissions = await prisma.permission.findMany({
      where: {
        tenantId: null,
        projectId: null,
      },
      orderBy: [{ resource: 'asc' }, { action: 'asc' }],
    });

    console.log(`📊 Found ${permissions.length} system permissions\n`);

    // Generate mapping object
    const mappings: Record<string, PermissionMapping> = {};

    for (const perm of permissions) {
      const key = `${perm.resource}:${perm.action}`;
      mappings[key] = generateMapping(
        perm.resource,
        perm.action,
        perm.description || ''
      );
    }

    // Generate TypeScript code
    const tsCode = `/**
 * Complete Permission UI Mappings
 * 
 * Auto-generated mapping of all ${permissions.length} permissions to UI elements
 * Generated: ${new Date().toISOString()}
 */

export interface PermissionUIMapping {
  page: string;
  uiElement: string;
  controls: string;
  example: string;
  category: 'View' | 'Create' | 'Edit' | 'Delete' | 'Data' | 'Manage' | 'General';
}

export const COMPLETE_PERMISSION_MAPPINGS: Record<string, PermissionUIMapping> = ${JSON.stringify(mappings, null, 2)};

// Statistics
export const MAPPING_STATS = {
  totalPermissions: ${permissions.length},
  byPage: ${JSON.stringify(
    permissions.reduce(
      (acc, p) => {
        const mapping = mappings[`${p.resource}:${p.action}`];
        acc[mapping.page] = (acc[mapping.page] || 0) + 1;
        return acc;
      },
      {} as Record<string, number>
    ),
    null,
    2
  )},
  byCategory: ${JSON.stringify(
    permissions.reduce(
      (acc, p) => {
        const mapping = mappings[`${p.resource}:${p.action}`];
        acc[mapping.category] = (acc[mapping.category] || 0) + 1;
        return acc;
      },
      {} as Record<string, number>
    ),
    null,
    2
  )},
};
`;

    // Write to file
    const outputPath = path.join(
      process.cwd(),
      'lib',
      'rbac',
      'permission-ui-mappings.ts'
    );
    fs.writeFileSync(outputPath, tsCode, 'utf-8');

    console.log(`✅ Generated complete UI mapping file:`);
    console.log(`   ${outputPath}\n`);

    // Statistics
    const byPage = permissions.reduce(
      (acc, p) => {
        const mapping = mappings[`${p.resource}:${p.action}`];
        acc[mapping.page] = (acc[mapping.page] || 0) + 1;
        return acc;
      },
      {} as Record<string, number>
    );

    console.log('📊 Permissions by Page:\n');
    Object.entries(byPage)
      .sort((a, b) => b[1] - a[1])
      .forEach(([page, count]) => {
        console.log(`   ${page}: ${count} permissions`);
      });

    console.log(`\n✅ Total: ${permissions.length} permissions mapped!\n`);
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

generate();
