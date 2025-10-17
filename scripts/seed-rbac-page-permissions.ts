/**
 * Seed RBAC Page Granular Permissions
 *
 * Creates detailed permissions for every feature in /admin/rbac page
 * Allows UI-based control of buttons, tabs, actions, etc.
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

function formatPermissionName(resource: string, action: string): string {
  const resourceName = resource
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');

  const actionName = action
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');

  return `${resourceName}: ${actionName}`;
}

// Comprehensive RBAC page permissions
const RBAC_PAGE_PERMISSIONS = [
  // ========== Page Access ==========
  {
    resource: 'rbac',
    action: 'view_page',
    description: 'Access RBAC management page',
    category: 'RBAC - Page Access',
  },

  // ========== Tabs ==========
  {
    resource: 'rbac',
    action: 'view_roles_tab',
    description: 'View Roles tab',
    category: 'RBAC - Tabs',
  },
  {
    resource: 'rbac',
    action: 'view_permissions_tab',
    description: 'View Permissions tab',
    category: 'RBAC - Tabs',
  },
  {
    resource: 'rbac',
    action: 'view_users_tab',
    description: 'View Users tab',
    category: 'RBAC - Tabs',
  },
  {
    resource: 'rbac',
    action: 'view_templates_tab',
    description: 'View Templates tab',
    category: 'RBAC - Tabs',
  },

  // ========== Roles Management ==========
  {
    resource: 'rbac_role',
    action: 'view_list',
    description: 'View roles list',
    category: 'RBAC - Roles',
  },
  {
    resource: 'rbac_role',
    action: 'view_details',
    description: 'View role details',
    category: 'RBAC - Roles',
  },
  {
    resource: 'rbac_role',
    action: 'create',
    description: 'Create new role',
    category: 'RBAC - Roles',
  },
  {
    resource: 'rbac_role',
    action: 'create_system_role',
    description: 'Create system-level role (super admin only)',
    category: 'RBAC - Roles',
  },
  {
    resource: 'rbac_role',
    action: 'edit',
    description: 'Edit role details',
    category: 'RBAC - Roles',
  },
  {
    resource: 'rbac_role',
    action: 'delete',
    description: 'Delete role',
    category: 'RBAC - Roles',
  },
  {
    resource: 'rbac_role',
    action: 'clone',
    description: 'Clone existing role',
    category: 'RBAC - Roles',
  },
  {
    resource: 'rbac_role',
    action: 'manage_permissions',
    description: 'Manage role permissions',
    category: 'RBAC - Roles',
  },
  {
    resource: 'rbac_role',
    action: 'view_users',
    description: 'View users assigned to role',
    category: 'RBAC - Roles',
  },
  {
    resource: 'rbac_role',
    action: 'export',
    description: 'Export role data',
    category: 'RBAC - Roles',
  },

  // ========== Permissions Management ==========
  {
    resource: 'rbac_permission',
    action: 'view_list',
    description: 'View permissions list',
    category: 'RBAC - Permissions',
  },
  {
    resource: 'rbac_permission',
    action: 'view_details',
    description: 'View permission details',
    category: 'RBAC - Permissions',
  },
  {
    resource: 'rbac_permission',
    action: 'create',
    description: 'Create new permission',
    category: 'RBAC - Permissions',
  },
  {
    resource: 'rbac_permission',
    action: 'edit',
    description: 'Edit permission details',
    category: 'RBAC - Permissions',
  },
  {
    resource: 'rbac_permission',
    action: 'delete',
    description: 'Delete permission',
    category: 'RBAC - Permissions',
  },
  {
    resource: 'rbac_permission',
    action: 'assign_to_role',
    description: 'Assign permission to role',
    category: 'RBAC - Permissions',
  },
  {
    resource: 'rbac_permission',
    action: 'revoke_from_role',
    description: 'Revoke permission from role',
    category: 'RBAC - Permissions',
  },
  {
    resource: 'rbac_permission',
    action: 'search',
    description: 'Search permissions',
    category: 'RBAC - Permissions',
  },
  {
    resource: 'rbac_permission',
    action: 'filter_by_resource',
    description: 'Filter permissions by resource',
    category: 'RBAC - Permissions',
  },

  // ========== Users Management ==========
  {
    resource: 'rbac_user',
    action: 'view_list',
    description: 'View users list',
    category: 'RBAC - Users',
  },
  {
    resource: 'rbac_user',
    action: 'view_details',
    description: 'View user details and permissions',
    category: 'RBAC - Users',
  },
  {
    resource: 'rbac_user',
    action: 'assign_role',
    description: 'Assign role to user',
    category: 'RBAC - Users',
  },
  {
    resource: 'rbac_user',
    action: 'revoke_role',
    description: 'Revoke role from user',
    category: 'RBAC - Users',
  },
  {
    resource: 'rbac_user',
    action: 'toggle_status',
    description: 'Activate/deactivate user',
    category: 'RBAC - Users',
  },
  {
    resource: 'rbac_user',
    action: 'view_permissions',
    description: 'View user permissions',
    category: 'RBAC - Users',
  },
  {
    resource: 'rbac_user',
    action: 'search',
    description: 'Search users',
    category: 'RBAC - Users',
  },
  {
    resource: 'rbac_user',
    action: 'filter_by_role',
    description: 'Filter users by role',
    category: 'RBAC - Users',
  },
  {
    resource: 'rbac_user',
    action: 'filter_by_status',
    description: 'Filter users by status',
    category: 'RBAC - Users',
  },

  // ========== Templates ==========
  {
    resource: 'rbac_template',
    action: 'view_list',
    description: 'View role templates',
    category: 'RBAC - Templates',
  },
  {
    resource: 'rbac_template',
    action: 'create',
    description: 'Create role template',
    category: 'RBAC - Templates',
  },
  {
    resource: 'rbac_template',
    action: 'edit',
    description: 'Edit role template',
    category: 'RBAC - Templates',
  },
  {
    resource: 'rbac_template',
    action: 'delete',
    description: 'Delete role template',
    category: 'RBAC - Templates',
  },
  {
    resource: 'rbac_template',
    action: 'apply',
    description: 'Apply template to create role',
    category: 'RBAC - Templates',
  },

  // ========== Stats & Analytics ==========
  {
    resource: 'rbac_stats',
    action: 'view_overview',
    description: 'View RBAC statistics overview',
    category: 'RBAC - Stats',
  },
  {
    resource: 'rbac_stats',
    action: 'view_role_distribution',
    description: 'View role distribution chart',
    category: 'RBAC - Stats',
  },
  {
    resource: 'rbac_stats',
    action: 'view_permission_usage',
    description: 'View permission usage stats',
    category: 'RBAC - Stats',
  },

  // ========== Actions ==========
  {
    resource: 'rbac_action',
    action: 'bulk_assign_roles',
    description: 'Bulk assign roles to multiple users',
    category: 'RBAC - Actions',
  },
  {
    resource: 'rbac_action',
    action: 'bulk_revoke_roles',
    description: 'Bulk revoke roles from users',
    category: 'RBAC - Actions',
  },
  {
    resource: 'rbac_action',
    action: 'export_data',
    description: 'Export RBAC data (roles, permissions, assignments)',
    category: 'RBAC - Actions',
  },
  {
    resource: 'rbac_action',
    action: 'import_data',
    description: 'Import RBAC data',
    category: 'RBAC - Actions',
  },
  {
    resource: 'rbac_action',
    action: 'clear_cache',
    description: 'Clear role hierarchy cache',
    category: 'RBAC - Actions',
  },
  {
    resource: 'rbac_action',
    action: 'view_cache_status',
    description: 'View cache status',
    category: 'RBAC - Actions',
  },

  // ========== Advanced Features ==========
  {
    resource: 'rbac_advanced',
    action: 'create_custom_permission',
    description: 'Create custom permissions',
    category: 'RBAC - Advanced',
  },
  {
    resource: 'rbac_advanced',
    action: 'manage_system_roles',
    description: 'Manage system-level roles (super admin only)',
    category: 'RBAC - Advanced',
  },
  {
    resource: 'rbac_advanced',
    action: 'view_permission_dependencies',
    description: 'View permission dependencies',
    category: 'RBAC - Advanced',
  },
  {
    resource: 'rbac_advanced',
    action: 'manage_role_hierarchy',
    description: 'Manage role hierarchy levels',
    category: 'RBAC - Advanced',
  },
];

async function seed() {
  console.log('🌱 Seeding RBAC Page Permissions...\n');

  try {
    let created = 0;
    let updated = 0;
    let skipped = 0;

    for (const permData of RBAC_PAGE_PERMISSIONS) {
      const permissionKey = `${permData.resource}:${permData.action}`;
      const permissionName = formatPermissionName(
        permData.resource,
        permData.action
      );

      const existing = await prisma.permission.findFirst({
        where: {
          resource: permData.resource,
          action: permData.action,
          tenantId: null,
          projectId: null,
        },
      });

      if (existing) {
        if (
          existing.description !== permData.description ||
          existing.name !== permissionName
        ) {
          await prisma.permission.update({
            where: { id: existing.id },
            data: {
              name: permissionName,
              description: permData.description,
            },
          });
          updated++;
          console.log(`  ✓ Updated: ${permissionKey}`);
        } else {
          skipped++;
        }
      } else {
        await prisma.permission.create({
          data: {
            name: permissionName,
            resource: permData.resource,
            action: permData.action,
            description: permData.description,
            isSystem: true,
            tenantId: null,
            projectId: null,
          },
        });
        created++;
        console.log(`  ✓ Created: ${permissionKey}`);
      }
    }

    console.log('\n✅ RBAC page permissions seed completed!');
    console.log(`   Created: ${created}`);
    console.log(`   Updated: ${updated}`);
    console.log(`   Skipped: ${skipped}`);
    console.log(`   Total: ${RBAC_PAGE_PERMISSIONS.length}\n`);

    // Assign permissions to roles
    console.log('🔄 Assigning permissions to roles...\n');

    const superAdminRole = await prisma.role.findFirst({
      where: { slug: 'super_admin', tenantId: null, projectId: null },
    });

    const tenantAdminRole = await prisma.role.findFirst({
      where: { slug: 'tenant_admin', tenantId: null, projectId: null },
    });

    const orgManagerRole = await prisma.role.findFirst({
      where: { slug: 'organization_manager', tenantId: null, projectId: null },
    });

    let assigned = 0;

    // Super Admin - All RBAC permissions
    if (superAdminRole) {
      const count = await assignPermissionsToRole(
        superAdminRole.id,
        RBAC_PAGE_PERMISSIONS
      );
      assigned += count;
      console.log(`  ✓ SUPER_ADMIN: Assigned ${count} permissions`);
    }

    // Tenant Admin - All except system role management
    if (tenantAdminRole) {
      const tenantAdminPerms = RBAC_PAGE_PERMISSIONS.filter(
        (p) => !['create_system_role', 'manage_system_roles'].includes(p.action)
      );
      const count = await assignPermissionsToRole(
        tenantAdminRole.id,
        tenantAdminPerms
      );
      assigned += count;
      console.log(`  ✓ TENANT_ADMIN: Assigned ${count} permissions`);
    }

    // Organization Manager - View only + assign roles to team
    if (orgManagerRole) {
      const orgManagerPerms = RBAC_PAGE_PERMISSIONS.filter(
        (p) =>
          p.action.startsWith('view') ||
          ['assign_role', 'search', 'filter_by_role'].includes(p.action)
      );
      const count = await assignPermissionsToRole(
        orgManagerRole.id,
        orgManagerPerms
      );
      assigned += count;
      console.log(`  ✓ ORGANIZATION_MANAGER: Assigned ${count} permissions`);
    }

    console.log(`\n✅ Total permissions assigned: ${assigned}\n`);

    // Summary by category
    const byCategory = RBAC_PAGE_PERMISSIONS.reduce(
      (acc, perm) => {
        acc[perm.category] = (acc[perm.category] || 0) + 1;
        return acc;
      },
      {} as Record<string, number>
    );

    console.log('📊 Permissions by Category:\n');
    Object.entries(byCategory).forEach(([category, count]) => {
      console.log(`   ${category}: ${count} permissions`);
    });
    console.log('');
  } catch (error) {
    console.error('❌ Error:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

async function assignPermissionsToRole(
  roleId: string,
  permissions: typeof RBAC_PAGE_PERMISSIONS
): Promise<number> {
  let count = 0;

  for (const permData of permissions) {
    const permission = await prisma.permission.findFirst({
      where: {
        resource: permData.resource,
        action: permData.action,
        tenantId: null,
        projectId: null,
      },
    });

    if (permission) {
      const existing = await prisma.rolePermission.findFirst({
        where: {
          roleId: roleId,
          permissionId: permission.id,
        },
      });

      if (!existing) {
        await prisma.rolePermission.create({
          data: {
            roleId: roleId,
            permissionId: permission.id,
          },
        });
        count++;
      }
    }
  }

  return count;
}

seed();
