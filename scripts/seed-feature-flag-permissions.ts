/**
 * Seed Feature Flag Permissions
 * 
 * This script creates the necessary permissions for feature flag management
 * and assigns them to appropriate roles.
 */

const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const featureFlagPermissions = [
  {
    resource: 'admin',
    action: 'feature_flags_view',
    description: 'View feature flags and their configurations',
  },
  {
    resource: 'admin',
    action: 'feature_flags_create',
    description: 'Create new feature flags',
  },
  {
    resource: 'admin',
    action: 'feature_flags_update',
    description: 'Update existing feature flags',
  },
  {
    resource: 'admin',
    action: 'feature_flags_delete',
    description: 'Delete feature flags',
  },
  {
    resource: 'admin',
    action: 'feature_flags_tenant',
    description: 'Manage tenant-specific feature flag overrides',
  },
  {
    resource: 'admin',
    action: 'feature_flags_user',
    description: 'Manage user-specific feature flag overrides',
  },
  {
    resource: 'admin',
    action: 'feature_flags_analytics',
    description: 'View feature flag analytics and usage statistics',
  },
];

async function seedFeatureFlagPermissions() {
  try {
    console.log('🌱 Seeding feature flag permissions...');

    // Create permissions
    for (const permission of featureFlagPermissions) {
      const existingPermission = await prisma.permission.findFirst({
        where: { 
          resource: permission.resource,
          action: permission.action,
        },
      });

      if (!existingPermission) {
        await prisma.permission.create({
          data: {
            ...permission,
            name: `${permission.resource}:${permission.action}`,
            isSystem: true,
          },
        });
        console.log(`✅ Created permission: ${permission.resource}:${permission.action}`);
      } else {
        console.log(`⏭️  Permission already exists: ${permission.resource}:${permission.action}`);
      }
    }

    // Get the super admin role
    const superAdminRole = await prisma.role.findFirst({
      where: { name: 'Super Admin' },
    });

    if (!superAdminRole) {
      console.error('❌ Super admin role not found');
      return;
    }

    // Assign all feature flag permissions to super admin
    for (const permission of featureFlagPermissions) {
      const permissionRecord = await prisma.permission.findFirst({
        where: { 
          resource: permission.resource,
          action: permission.action,
        },
      });

      if (permissionRecord) {
        const existingRolePermission = await prisma.rolePermission.findUnique({
          where: {
            roleId_permissionId: {
              roleId: superAdminRole.id,
              permissionId: permissionRecord.id,
            },
          },
        });

        if (!existingRolePermission) {
          await prisma.rolePermission.create({
            data: {
              roleId: superAdminRole.id,
              permissionId: permissionRecord.id,
              grantedBy: 'system',
            },
          });
          console.log(`✅ Assigned ${permission.resource}:${permission.action} to super_admin role`);
        } else {
          console.log(`⏭️  ${permission.resource}:${permission.action} already assigned to super_admin role`);
        }
      }
    }

    // Get the tenant admin role
    const tenantAdminRole = await prisma.role.findFirst({
      where: { name: 'Tenant Administrator' },
    });

    if (tenantAdminRole) {
      // Assign limited feature flag permissions to tenant admin
      const tenantAdminPermissions = [
        { resource: 'admin', action: 'feature_flags_view' },
        { resource: 'admin', action: 'feature_flags_tenant' },
        { resource: 'admin', action: 'feature_flags_analytics' },
      ];

      for (const permission of tenantAdminPermissions) {
        const permissionRecord = await prisma.permission.findFirst({
          where: { 
            resource: permission.resource,
            action: permission.action,
          },
        });

        if (permissionRecord) {
          const existingRolePermission = await prisma.rolePermission.findUnique({
            where: {
              roleId_permissionId: {
                roleId: tenantAdminRole.id,
                permissionId: permissionRecord.id,
              },
            },
          });

          if (!existingRolePermission) {
            await prisma.rolePermission.create({
              data: {
                roleId: tenantAdminRole.id,
                permissionId: permissionRecord.id,
                grantedBy: 'system',
              },
            });
            console.log(`✅ Assigned ${permission.resource}:${permission.action} to tenant_admin role`);
          } else {
            console.log(`⏭️  ${permission.resource}:${permission.action} already assigned to tenant_admin role`);
          }
        }
      }
    }

    console.log('🎉 Feature flag permissions seeded successfully!');
  } catch (error) {
    console.error('❌ Error seeding feature flag permissions:', error);
  } finally {
    await prisma.$disconnect();
  }
}

// Run the seeding function
seedFeatureFlagPermissions();
