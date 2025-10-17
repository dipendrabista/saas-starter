/**
 * Fix Tenant Admin Permissions
 *
 * Remove dashboard:view_super_admin from Tenant Admin
 * Tenant Admin should NOT redirect to super-admin dashboard
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function fix() {
  try {
    console.log('🔧 Fixing Tenant Admin Permissions...\n');

    // Get Tenant Admin role
    const tenantAdminRole = await prisma.role.findFirst({
      where: { slug: 'tenant_admin' },
    });

    if (!tenantAdminRole) {
      console.log('❌ Tenant Admin role not found!');
      return;
    }

    // Get dashboard:view_super_admin permission
    const superAdminDashboardPerm = await prisma.permission.findFirst({
      where: {
        resource: 'dashboard',
        action: 'view_super_admin',
      },
    });

    if (!superAdminDashboardPerm) {
      console.log('⚠️  dashboard:view_super_admin permission not found');
      return;
    }

    // Remove this permission from Tenant Admin
    const deleted = await prisma.rolePermission.deleteMany({
      where: {
        roleId: tenantAdminRole.id,
        permissionId: superAdminDashboardPerm.id,
      },
    });

    if (deleted.count > 0) {
      console.log('✅ Removed dashboard:view_super_admin from Tenant Admin');
    } else {
      console.log('ℹ️  Permission was not assigned');
    }

    // Verify current permissions
    const currentPerms = await prisma.rolePermission.findMany({
      where: {
        roleId: tenantAdminRole.id,
        permission: {
          resource: 'dashboard',
        },
      },
      include: {
        permission: true,
      },
    });

    console.log('\n📋 Current Tenant Admin Dashboard Permissions:');
    currentPerms.forEach((rp) => {
      console.log(
        `  ✅ ${rp.permission.name} (${rp.permission.resource}:${rp.permission.action})`
      );
    });

    console.log('\n✨ Done! Tenant Admin will now see Admin Dashboard');
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

fix();
