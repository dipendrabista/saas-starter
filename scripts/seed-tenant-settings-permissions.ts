/**
 * Seed Tenant Settings Page Permissions
 *
 * Creates granular permissions for all features in /tenant/settings
 * Allows UI-based control of which features are visible/editable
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

// All tenant settings features as granular permissions
const TENANT_SETTINGS_PERMISSIONS = [
  // Page Access
  {
    resource: 'tenant_settings',
    action: 'view_page',
    description: 'Access tenant settings page',
    category: 'Tenant Settings',
  },

  // Basic Information Tab
  {
    resource: 'tenant_settings',
    action: 'edit_name',
    description: 'Edit tenant name',
    category: 'Tenant Settings - Basic',
  },
  {
    resource: 'tenant_settings',
    action: 'edit_logo',
    description: 'Upload and change tenant logo',
    category: 'Tenant Settings - Basic',
  },
  {
    resource: 'tenant_settings',
    action: 'view_basic_info',
    description: 'View basic tenant information',
    category: 'Tenant Settings - Basic',
  },

  // Branding Tab
  {
    resource: 'tenant_settings',
    action: 'edit_primary_color',
    description: 'Change primary brand color',
    category: 'Tenant Settings - Branding',
  },
  {
    resource: 'tenant_settings',
    action: 'edit_secondary_color',
    description: 'Change secondary brand color',
    category: 'Tenant Settings - Branding',
  },
  {
    resource: 'tenant_settings',
    action: 'edit_accent_color',
    description: 'Change accent brand color',
    category: 'Tenant Settings - Branding',
  },
  {
    resource: 'tenant_settings',
    action: 'edit_typography',
    description: 'Change font family and typography',
    category: 'Tenant Settings - Branding',
  },
  {
    resource: 'tenant_settings',
    action: 'view_branding',
    description: 'View branding settings',
    category: 'Tenant Settings - Branding',
  },

  // Domains Tab
  {
    resource: 'tenant_settings',
    action: 'edit_subdomain',
    description: 'Change tenant subdomain',
    category: 'Tenant Settings - Domains',
  },
  {
    resource: 'tenant_settings',
    action: 'edit_custom_domain',
    description: 'Configure custom domain',
    category: 'Tenant Settings - Domains',
  },
  {
    resource: 'tenant_settings',
    action: 'view_domains',
    description: 'View domain settings',
    category: 'Tenant Settings - Domains',
  },
  {
    resource: 'tenant_settings',
    action: 'copy_subdomain_url',
    description: 'Copy subdomain URL to clipboard',
    category: 'Tenant Settings - Domains',
  },

  // Status & Subscription (Read-only for Tenant Admin)
  {
    resource: 'tenant_settings',
    action: 'view_status',
    description: 'View tenant status (active/inactive)',
    category: 'Tenant Settings - Status',
  },
  {
    resource: 'tenant_settings',
    action: 'view_subscription',
    description: 'View subscription plan',
    category: 'Tenant Settings - Status',
  },
  {
    resource: 'tenant_settings',
    action: 'view_trial_info',
    description: 'View trial end date',
    category: 'Tenant Settings - Status',
  },
  {
    resource: 'tenant_settings',
    action: 'view_tenant_id',
    description: 'View organization ID',
    category: 'Tenant Settings - Status',
  },

  // Save Actions
  {
    resource: 'tenant_settings',
    action: 'save_basic',
    description: 'Save basic information changes',
    category: 'Tenant Settings - Actions',
  },
  {
    resource: 'tenant_settings',
    action: 'save_branding',
    description: 'Save branding changes',
    category: 'Tenant Settings - Actions',
  },
  {
    resource: 'tenant_settings',
    action: 'save_domains',
    description: 'Save domain settings',
    category: 'Tenant Settings - Actions',
  },

  // Advanced Features (Future)
  {
    resource: 'tenant_settings',
    action: 'export_settings',
    description: 'Export tenant settings as JSON',
    category: 'Tenant Settings - Advanced',
  },
  {
    resource: 'tenant_settings',
    action: 'import_settings',
    description: 'Import tenant settings from JSON',
    category: 'Tenant Settings - Advanced',
  },
  {
    resource: 'tenant_settings',
    action: 'reset_to_defaults',
    description: 'Reset settings to default values',
    category: 'Tenant Settings - Advanced',
  },
];

async function seed() {
  console.log('🌱 Seeding Tenant Settings Permissions...\n');

  try {
    let created = 0;
    let updated = 0;
    let skipped = 0;

    for (const permData of TENANT_SETTINGS_PERMISSIONS) {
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

    console.log('\n✅ Tenant Settings permissions seed completed!');
    console.log(`   Created: ${created}`);
    console.log(`   Updated: ${updated}`);
    console.log(`   Skipped: ${skipped}`);
    console.log(`   Total: ${TENANT_SETTINGS_PERMISSIONS.length}\n`);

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

    // Super Admin - All permissions
    if (superAdminRole) {
      const count = await assignPermissionsToRole(
        superAdminRole.id,
        TENANT_SETTINGS_PERMISSIONS
      );
      assigned += count;
      console.log(`  ✓ SUPER_ADMIN: Assigned ${count} permissions`);
    }

    // Tenant Admin - All except advanced features
    if (tenantAdminRole) {
      const tenantAdminPerms = TENANT_SETTINGS_PERMISSIONS.filter(
        (p) =>
          !['export_settings', 'import_settings', 'reset_to_defaults'].includes(
            p.action
          )
      );
      const count = await assignPermissionsToRole(
        tenantAdminRole.id,
        tenantAdminPerms
      );
      assigned += count;
      console.log(`  ✓ TENANT_ADMIN: Assigned ${count} permissions`);
    }

    // Organization Manager - View only
    if (orgManagerRole) {
      const orgManagerPerms = TENANT_SETTINGS_PERMISSIONS.filter((p) =>
        p.action.startsWith('view')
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
    const byCategory = TENANT_SETTINGS_PERMISSIONS.reduce(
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
  permissions: typeof TENANT_SETTINGS_PERMISSIONS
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
