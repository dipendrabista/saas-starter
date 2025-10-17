/**
 * Seed Tenant Management Permissions Script
 *
 * Adds comprehensive tenant management permissions for RBAC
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

// Comprehensive Tenant Management Permissions
const TENANT_MANAGEMENT_PERMISSIONS = [
  // Core Tenant Management
  {
    resource: 'tenant_management',
    action: 'view_dashboard',
    description: 'View tenant management dashboard',
    category: 'Tenant Management',
  },
  {
    resource: 'tenant_management',
    action: 'view_all_tenants',
    description: 'View all tenants in the system',
    category: 'Tenant Management',
  },
  {
    resource: 'tenant_management',
    action: 'view_tenant_details',
    description: 'View detailed tenant information',
    category: 'Tenant Management',
  },
  {
    resource: 'tenant_management',
    action: 'create_tenant',
    description: 'Create new tenants',
    category: 'Tenant Management',
  },
  {
    resource: 'tenant_management',
    action: 'update_tenant',
    description: 'Update tenant information',
    category: 'Tenant Management',
  },
  {
    resource: 'tenant_management',
    action: 'delete_tenant',
    description: 'Delete tenants (soft delete)',
    category: 'Tenant Management',
  },
  {
    resource: 'tenant_management',
    action: 'suspend_tenant',
    description: 'Suspend/deactivate tenants',
    category: 'Tenant Management',
  },
  {
    resource: 'tenant_management',
    action: 'activate_tenant',
    description: 'Activate/reactivate tenants',
    category: 'Tenant Management',
  },

  // Tenant Users Management
  {
    resource: 'tenant_management',
    action: 'view_tenant_users',
    description: 'View users within a tenant',
    category: 'Tenant Management',
  },
  {
    resource: 'tenant_management',
    action: 'manage_tenant_users',
    description: 'Add/remove users from tenant',
    category: 'Tenant Management',
  },
  {
    resource: 'tenant_management',
    action: 'view_tenant_stats',
    description: 'View tenant statistics and metrics',
    category: 'Tenant Management',
  },

  // Tenant Subscription Management
  {
    resource: 'tenant_management',
    action: 'view_tenant_subscription',
    description: 'View tenant subscription details',
    category: 'Tenant Management',
  },
  {
    resource: 'tenant_management',
    action: 'change_tenant_plan',
    description: 'Change tenant subscription plan',
    category: 'Tenant Management',
  },
  {
    resource: 'tenant_management',
    action: 'cancel_tenant_subscription',
    description: 'Cancel tenant subscription',
    category: 'Tenant Management',
  },
  {
    resource: 'tenant_management',
    action: 'view_tenant_billing',
    description: 'View tenant billing information',
    category: 'Tenant Management',
  },

  // Tenant Settings
  {
    resource: 'tenant_management',
    action: 'update_tenant_settings',
    description: 'Update tenant settings and configuration',
    category: 'Tenant Management',
  },
  {
    resource: 'tenant_management',
    action: 'manage_tenant_features',
    description: 'Enable/disable features for tenant',
    category: 'Tenant Management',
  },
  {
    resource: 'tenant_management',
    action: 'manage_tenant_limits',
    description: 'Set usage limits for tenant',
    category: 'Tenant Management',
  },

  // Tenant Search & Filter
  {
    resource: 'tenant_management',
    action: 'search_tenants',
    description: 'Search tenants by name, subdomain, email',
    category: 'Tenant Management',
  },
  {
    resource: 'tenant_management',
    action: 'filter_tenants',
    description: 'Filter tenants by plan, status, date',
    category: 'Tenant Management',
  },

  // Tenant Export & Reports
  {
    resource: 'tenant_management',
    action: 'export_tenant_list',
    description: 'Export tenant list (CSV, Excel)',
    category: 'Tenant Management',
  },
  {
    resource: 'tenant_management',
    action: 'view_tenant_analytics',
    description: 'View tenant analytics and insights',
    category: 'Tenant Management',
  },
  {
    resource: 'tenant_management',
    action: 'generate_tenant_reports',
    description: 'Generate tenant reports',
    category: 'Tenant Management',
  },

  // Tenant Organizations
  {
    resource: 'tenant_management',
    action: 'view_tenant_organizations',
    description: 'View organizations within tenant',
    category: 'Tenant Management',
  },
  {
    resource: 'tenant_management',
    action: 'manage_tenant_organizations',
    description: 'Manage tenant organizations',
    category: 'Tenant Management',
  },

  // Advanced Actions
  {
    resource: 'tenant_management',
    action: 'impersonate_tenant',
    description: 'Login as tenant admin (super admin only)',
    category: 'Tenant Management',
  },
  {
    resource: 'tenant_management',
    action: 'view_tenant_audit_logs',
    description: 'View tenant-specific audit logs',
    category: 'Tenant Management',
  },
  {
    resource: 'tenant_management',
    action: 'manage_tenant_api_keys',
    description: 'Manage tenant API keys',
    category: 'Tenant Management',
  },
  {
    resource: 'tenant_management',
    action: 'configure_tenant_domain',
    description: 'Configure custom domain for tenant',
    category: 'Tenant Management',
  },
];

async function seedTenantManagementPermissions() {
  console.log('🌱 Starting Tenant Management permissions seed...\n');

  try {
    let created = 0;
    let updated = 0;
    let skipped = 0;

    for (const permData of TENANT_MANAGEMENT_PERMISSIONS) {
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

    console.log('\n✅ Tenant Management permissions seed completed!');
    console.log(`   Created: ${created}`);
    console.log(`   Updated: ${updated}`);
    console.log(`   Skipped: ${skipped}`);
    console.log(`   Total: ${TENANT_MANAGEMENT_PERMISSIONS.length}\n`);

    // Now assign to SUPER_ADMIN role
    console.log('🔄 Assigning permissions to SUPER_ADMIN role...\n');

    const superAdminRole = await prisma.role.findFirst({
      where: {
        slug: 'super_admin',
        tenantId: null,
        projectId: null,
      },
    });

    if (!superAdminRole) {
      console.log(
        '⚠️  Super Admin role not found. Skipping role assignment.\n'
      );
    } else {
      let assigned = 0;
      let alreadyAssigned = 0;

      for (const permData of TENANT_MANAGEMENT_PERMISSIONS) {
        const permission = await prisma.permission.findFirst({
          where: {
            resource: permData.resource,
            action: permData.action,
            tenantId: null,
            projectId: null,
          },
        });

        if (!permission) continue;

        const existing = await prisma.rolePermission.findFirst({
          where: {
            roleId: superAdminRole.id,
            permissionId: permission.id,
          },
        });

        if (existing) {
          alreadyAssigned++;
        } else {
          await prisma.rolePermission.create({
            data: {
              roleId: superAdminRole.id,
              permissionId: permission.id,
            },
          });
          assigned++;
          console.log(`  ✓ Assigned: ${permData.resource}:${permData.action}`);
        }
      }

      console.log('\n✅ Role permission assignment completed!');
      console.log(`   Assigned: ${assigned}`);
      console.log(`   Already assigned: ${alreadyAssigned}\n`);
    }

    // Show summary
    console.log('📊 Tenant Management Permissions Summary:\n');
    const categories = TENANT_MANAGEMENT_PERMISSIONS.reduce(
      (acc, perm) => {
        const key = perm.category;
        acc[key] = (acc[key] || 0) + 1;
        return acc;
      },
      {} as Record<string, number>
    );

    Object.entries(categories).forEach(([category, count]) => {
      console.log(`   ${category}: ${count} permissions`);
    });
    console.log('');
  } catch (error) {
    console.error('❌ Error seeding tenant management permissions:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Run the seed
seedTenantManagementPermissions()
  .then(() => {
    console.log(
      '✨ Done! Now Super Admin can manage tenants with granular permissions.'
    );
    process.exit(0);
  })
  .catch((error) => {
    console.error('💥 Seed failed:', error);
    process.exit(1);
  });
