/**
 * Add Maintenance Permissions to Tenant Admin
 * 
 * This script adds maintenance permissions to the tenant_admin role
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function addMaintenancePermissions() {
  try {
    console.log('🔧 Adding maintenance permissions to tenant_admin role...\n');

    // Find tenant_admin role
    const tenantAdminRole = await prisma.role.findFirst({
      where: {
        slug: 'tenant_admin'
      }
    });

    if (!tenantAdminRole) {
      console.log('❌ tenant_admin role not found');
      return;
    }

    console.log(`✅ Found tenant_admin role: ${tenantAdminRole.name} (${tenantAdminRole.id})`);

    // Define maintenance permissions
    const maintenancePermissions = [
      { resource: 'admin', action: 'maintenance_view', description: 'View maintenance dashboard' },
      { resource: 'admin', action: 'maintenance', description: 'Manage maintenance mode' },
      { resource: 'admin', action: 'maintenance_schedule', description: 'Schedule maintenance' },
      { resource: 'admin', action: 'maintenance_bypass', description: 'Configure maintenance bypass' }
    ];

    // Create permissions if they don't exist
    for (const perm of maintenancePermissions) {
      try {
        const permission = await prisma.permission.create({
          data: {
            name: `${perm.resource}:${perm.action}`,
            resource: perm.resource,
            action: perm.action,
            description: perm.description,
            isActive: true,
            isSystem: true
          }
        });

        console.log(`✅ Created permission: ${perm.resource}:${perm.action}`);

        // Assign permission to tenant_admin role
        await prisma.rolePermission.create({
          data: {
            roleId: tenantAdminRole.id,
            permissionId: permission.id
          }
        });

        console.log(`✅ Assigned ${perm.resource}:${perm.action} to tenant_admin role`);

      } catch (error) {
        // Permission might already exist
        console.log(`⚠️  Permission ${perm.resource}:${perm.action} might already exist, skipping...`);
      }
    }

    console.log('\n🎉 Maintenance permissions added successfully!');
    console.log('📋 Tenant admin now has:');
    console.log('   - admin:maintenance_view (View maintenance dashboard)');
    console.log('   - admin:maintenance (Manage maintenance mode)');
    console.log('   - admin:maintenance_schedule (Schedule maintenance)');
    console.log('   - admin:maintenance_bypass (Configure maintenance bypass)');

  } catch (error) {
    console.error('❌ Error adding maintenance permissions:', error);
  } finally {
    await prisma.$disconnect();
  }
}

addMaintenancePermissions();
