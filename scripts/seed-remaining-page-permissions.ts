/**
 * Seed Remaining Page Permissions
 *
 * Adds permissions for pages that don't have them yet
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

const REMAINING_PERMISSIONS = [
  // Profile
  {
    resource: 'profile',
    action: 'view_page',
    description: 'Access user profile page',
    category: 'Profile',
  },
  {
    resource: 'profile',
    action: 'edit_basic_info',
    description: 'Edit basic profile information',
    category: 'Profile',
  },
  {
    resource: 'profile',
    action: 'change_password',
    description: 'Change account password',
    category: 'Profile',
  },
  {
    resource: 'profile',
    action: 'upload_avatar',
    description: 'Upload profile picture',
    category: 'Profile',
  },
  {
    resource: 'profile',
    action: 'delete_account',
    description: 'Delete user account',
    category: 'Profile',
  },

  // Subscription
  {
    resource: 'subscription',
    action: 'view_page',
    description: 'Access subscription management page',
    category: 'Subscription',
  },
  {
    resource: 'subscription',
    action: 'view_plans',
    description: 'View available subscription plans',
    category: 'Subscription',
  },
  {
    resource: 'subscription',
    action: 'change_plan',
    description: 'Change subscription plan',
    category: 'Subscription',
  },
  {
    resource: 'subscription',
    action: 'view_billing_history',
    description: 'View billing history and invoices',
    category: 'Subscription',
  },
  {
    resource: 'subscription',
    action: 'update_payment_method',
    description: 'Update payment method',
    category: 'Subscription',
  },

  // Super Admin - Tenant Management
  {
    resource: 'super_admin',
    action: 'view_dashboard',
    description: 'Access super admin dashboard',
    category: 'Super Admin',
  },
  {
    resource: 'super_admin',
    action: 'view_tenants',
    description: 'View all tenants in system',
    category: 'Super Admin',
  },
  {
    resource: 'super_admin',
    action: 'view_tenant_details',
    description: 'View specific tenant details',
    category: 'Super Admin',
  },
  {
    resource: 'super_admin',
    action: 'edit_tenant',
    description: 'Edit tenant settings',
    category: 'Super Admin',
  },
  {
    resource: 'super_admin',
    action: 'view_tenant_users',
    description: 'View users in any tenant',
    category: 'Super Admin',
  },
  {
    resource: 'super_admin',
    action: 'manage_tenant_status',
    description: 'Activate/deactivate tenants',
    category: 'Super Admin',
  },

  // Organization Detail Pages
  {
    resource: 'organization_detail',
    action: 'view_page',
    description: 'View organization detail page',
    category: 'Organization Details',
  },
  {
    resource: 'organization_detail',
    action: 'view_dashboard',
    description: 'View organization dashboard',
    category: 'Organization Details',
  },
  {
    resource: 'organization_detail',
    action: 'view_team_page',
    description: 'View organization team page',
    category: 'Organization Details',
  },
  {
    resource: 'organization_detail',
    action: 'manage_team_members',
    description: 'Add/remove team members',
    category: 'Organization Details',
  },

  // Organization Setup
  {
    resource: 'organization_setup',
    action: 'view_page',
    description: 'Access organization setup wizard',
    category: 'Organization Setup',
  },
  {
    resource: 'organization_setup',
    action: 'create_first_org',
    description: 'Create first organization during setup',
    category: 'Organization Setup',
  },

  // Settings (General)
  {
    resource: 'settings',
    action: 'view_page',
    description: 'Access general settings page',
    category: 'Settings',
  },
  {
    resource: 'settings',
    action: 'update_preferences',
    description: 'Update user preferences',
    category: 'Settings',
  },
  {
    resource: 'settings',
    action: 'manage_notifications',
    description: 'Manage notification settings',
    category: 'Settings',
  },

  // Debug/Dev Tools
  {
    resource: 'debug',
    action: 'view_user_info',
    description: 'View debug user information',
    category: 'Debug',
  },
];

async function seed() {
  console.log('🌱 Seeding Remaining Page Permissions...\n');

  try {
    let created = 0;
    let updated = 0;
    let skipped = 0;

    for (const permData of REMAINING_PERMISSIONS) {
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

    console.log('\n✅ Remaining page permissions seed completed!');
    console.log(`   Created: ${created}`);
    console.log(`   Updated: ${updated}`);
    console.log(`   Skipped: ${skipped}`);
    console.log(`   Total: ${REMAINING_PERMISSIONS.length}\n`);

    // Assign to roles
    console.log('🔄 Assigning permissions to roles...\n');

    const superAdminRole = await prisma.role.findFirst({
      where: { slug: 'super_admin', tenantId: null },
    });

    const tenantAdminRole = await prisma.role.findFirst({
      where: { slug: 'tenant_admin', tenantId: null },
    });

    const orgManagerRole = await prisma.role.findFirst({
      where: { slug: 'organization_manager', tenantId: null },
    });

    const memberRole = await prisma.role.findFirst({
      where: { slug: 'member', tenantId: null },
    });

    let assigned = 0;

    // Super Admin - All
    if (superAdminRole) {
      const count = await assignPermissionsToRole(
        superAdminRole.id,
        REMAINING_PERMISSIONS
      );
      assigned += count;
      console.log(`  ✓ SUPER_ADMIN: Assigned ${count} permissions`);
    }

    // Tenant Admin - All except super admin features
    if (tenantAdminRole) {
      const perms = REMAINING_PERMISSIONS.filter(
        (p) => p.category !== 'Super Admin' && p.category !== 'Debug'
      );
      const count = await assignPermissionsToRole(tenantAdminRole.id, perms);
      assigned += count;
      console.log(`  ✓ TENANT_ADMIN: Assigned ${count} permissions`);
    }

    // Organization Manager - Organization features only
    if (orgManagerRole) {
      const perms = REMAINING_PERMISSIONS.filter(
        (p) =>
          p.category.includes('Organization') ||
          p.category === 'Profile' ||
          p.category === 'Settings'
      );
      const count = await assignPermissionsToRole(orgManagerRole.id, perms);
      assigned += count;
      console.log(`  ✓ ORGANIZATION_MANAGER: Assigned ${count} permissions`);
    }

    // Member - Basic features
    if (memberRole) {
      const perms = REMAINING_PERMISSIONS.filter(
        (p) =>
          p.category === 'Profile' ||
          (p.category === 'Settings' && p.action.includes('view'))
      );
      const count = await assignPermissionsToRole(memberRole.id, perms);
      assigned += count;
      console.log(`  ✓ MEMBER: Assigned ${count} permissions`);
    }

    console.log(`\n✅ Total permissions assigned: ${assigned}\n`);

    // Summary
    const byCategory = REMAINING_PERMISSIONS.reduce(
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
  permissions: typeof REMAINING_PERMISSIONS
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
