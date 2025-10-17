/**
 * Seed RBAC Permissions Script
 *
 * Seeds all granular RBAC permissions into the database
 * based on ROLE_PERMISSIONS from lib/constants/roles.ts
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Helper function to format permission name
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

// All RBAC permissions with descriptions
const RBAC_PERMISSIONS = [
  // RBAC Dashboard
  {
    resource: 'rbac',
    action: 'view_dashboard',
    description: 'View RBAC management dashboard',
    category: 'RBAC',
    scope: 'tenant',
  },

  // Roles Management
  {
    resource: 'rbac',
    action: 'view_roles',
    description: 'View list of roles',
    category: 'RBAC',
    scope: 'tenant',
  },
  {
    resource: 'rbac',
    action: 'create_role',
    description: 'Create new roles',
    category: 'RBAC',
    scope: 'tenant',
  },
  {
    resource: 'rbac',
    action: 'edit_role',
    description: 'Edit existing roles',
    category: 'RBAC',
    scope: 'tenant',
  },
  {
    resource: 'rbac',
    action: 'delete_role',
    description: 'Delete roles',
    category: 'RBAC',
    scope: 'tenant',
  },
  {
    resource: 'rbac',
    action: 'clone_role',
    description: 'Clone/duplicate roles',
    category: 'RBAC',
    scope: 'tenant',
  },

  // Permissions Management
  {
    resource: 'rbac',
    action: 'view_permissions',
    description: 'View list of permissions',
    category: 'RBAC',
    scope: 'tenant',
  },
  {
    resource: 'rbac',
    action: 'create_permission',
    description: 'Create new permissions',
    category: 'RBAC',
    scope: 'tenant',
  },
  {
    resource: 'rbac',
    action: 'edit_permission',
    description: 'Edit existing permissions',
    category: 'RBAC',
    scope: 'tenant',
  },
  {
    resource: 'rbac',
    action: 'delete_permission',
    description: 'Delete permissions',
    category: 'RBAC',
    scope: 'tenant',
  },

  // Role Assignment
  {
    resource: 'rbac',
    action: 'assign_role',
    description: 'Assign roles to users',
    category: 'RBAC',
    scope: 'tenant',
  },
  {
    resource: 'rbac',
    action: 'revoke_role',
    description: 'Revoke roles from users',
    category: 'RBAC',
    scope: 'tenant',
  },

  // Permission Assignment
  {
    resource: 'rbac',
    action: 'assign_permission',
    description: 'Assign permissions to roles',
    category: 'RBAC',
    scope: 'tenant',
  },
  {
    resource: 'rbac',
    action: 'revoke_permission',
    description: 'Revoke permissions from roles',
    category: 'RBAC',
    scope: 'tenant',
  },

  // Users Management
  {
    resource: 'rbac',
    action: 'view_users',
    description: 'View users in RBAC context',
    category: 'RBAC',
    scope: 'tenant',
  },
  {
    resource: 'rbac',
    action: 'manage_users',
    description: 'Manage users and their roles',
    category: 'RBAC',
    scope: 'tenant',
  },

  // Role Templates
  {
    resource: 'rbac',
    action: 'view_templates',
    description: 'View role templates',
    category: 'RBAC',
    scope: 'tenant',
  },
  {
    resource: 'rbac',
    action: 'create_template',
    description: 'Create role templates',
    category: 'RBAC',
    scope: 'tenant',
  },
  {
    resource: 'rbac',
    action: 'edit_template',
    description: 'Edit role templates',
    category: 'RBAC',
    scope: 'tenant',
  },
  {
    resource: 'rbac',
    action: 'delete_template',
    description: 'Delete role templates',
    category: 'RBAC',
    scope: 'tenant',
  },

  // Export & Reports
  {
    resource: 'rbac',
    action: 'export_data',
    description: 'Export RBAC data (roles, permissions, assignments)',
    category: 'RBAC',
    scope: 'tenant',
  },

  // Own Role/Permissions (for all users)
  {
    resource: 'rbac',
    action: 'view_own_role',
    description: 'View own role information',
    category: 'RBAC',
    scope: 'user',
  },
  {
    resource: 'rbac',
    action: 'view_own_permissions',
    description: 'View own permissions',
    category: 'RBAC',
    scope: 'user',
  },

  // Additional RBAC permissions
  {
    resource: 'user',
    action: 'update_self',
    description: 'Update own user profile',
    category: 'User',
    scope: 'user',
  },
  {
    resource: 'user',
    action: 'invite',
    description: 'Invite new users',
    category: 'User',
    scope: 'tenant',
  },
  {
    resource: 'user',
    action: 'suspend',
    description: 'Suspend user accounts',
    category: 'User',
    scope: 'tenant',
  },
  {
    resource: 'user',
    action: 'activate',
    description: 'Activate suspended user accounts',
    category: 'User',
    scope: 'tenant',
  },

  // Audit permissions
  {
    resource: 'audit',
    action: 'export',
    description: 'Export audit logs',
    category: 'Audit',
    scope: 'tenant',
  },
  {
    resource: 'audit',
    action: 'view_reports',
    description: 'View audit reports',
    category: 'Audit',
    scope: 'tenant',
  },
  {
    resource: 'audit',
    action: 'view_analytics',
    description: 'View audit analytics',
    category: 'Audit',
    scope: 'tenant',
  },

  // Analytics permissions
  {
    resource: 'analytics',
    action: 'export',
    description: 'Export analytics data',
    category: 'Analytics',
    scope: 'tenant',
  },

  // Billing & Subscription
  {
    resource: 'subscription',
    action: 'read',
    description: 'View subscription information',
    category: 'Billing',
    scope: 'tenant',
  },
  {
    resource: 'subscription',
    action: 'update',
    description: 'Update subscription plan',
    category: 'Billing',
    scope: 'tenant',
  },
  {
    resource: 'subscription',
    action: 'cancel',
    description: 'Cancel subscription',
    category: 'Billing',
    scope: 'tenant',
  },

  // Settings
  {
    resource: 'settings',
    action: 'delete',
    description: 'Delete settings/configurations',
    category: 'Settings',
    scope: 'tenant',
  },
];

async function seedRBACPermissions() {
  console.log('🌱 Starting RBAC permissions seed...\n');

  try {
    let created = 0;
    let updated = 0;
    let skipped = 0;

    for (const permData of RBAC_PERMISSIONS) {
      const permissionKey = `${permData.resource}:${permData.action}`;
      const permissionName = formatPermissionName(
        permData.resource,
        permData.action
      );

      // Check if permission already exists
      const existing = await prisma.permission.findFirst({
        where: {
          resource: permData.resource,
          action: permData.action,
          tenantId: null,
          projectId: null,
        },
      });

      if (existing) {
        // Update if description changed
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
        // Create new permission
        await prisma.permission.create({
          data: {
            name: permissionName,
            resource: permData.resource,
            action: permData.action,
            description: permData.description,
            isSystem: true, // System-level permissions
            tenantId: null,
            projectId: null,
          },
        });
        created++;
        console.log(`  ✓ Created: ${permissionKey}`);
      }
    }

    console.log('\n✅ RBAC permissions seed completed!');
    console.log(`   Created: ${created}`);
    console.log(`   Updated: ${updated}`);
    console.log(`   Skipped: ${skipped}`);
    console.log(`   Total: ${RBAC_PERMISSIONS.length}\n`);

    // Show summary by category
    const byCategory = RBAC_PERMISSIONS.reduce(
      (acc, perm) => {
        acc[perm.category] = (acc[perm.category] || 0) + 1;
        return acc;
      },
      {} as Record<string, number>
    );

    console.log('📊 Permissions by category:');
    Object.entries(byCategory).forEach(([category, count]) => {
      console.log(`   ${category}: ${count}`);
    });
    console.log('');
  } catch (error) {
    console.error('❌ Error seeding RBAC permissions:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Run the seed
seedRBACPermissions()
  .then(() => {
    console.log('✨ Done!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('💥 Seed failed:', error);
    process.exit(1);
  });
