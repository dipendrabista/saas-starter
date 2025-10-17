/**
 * Check Tenant Settings Permissions
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function check() {
  try {
    console.log('🔍 Checking Tenant Settings Permissions...\n');

    // Get permission
    const permission = await prisma.permission.findFirst({
      where: {
        resource: 'tenant_management',
        action: 'update_settings'
      }
    });

    if (!permission) {
      console.log('❌ Permission tenant_management:update_settings not found!');
      return;
    }

    console.log(`✅ Permission Found: ${permission.name}\n`);

    // Check which roles have this permission
    const rolePermissions = await prisma.rolePermission.findMany({
      where: {
        permissionId: permission.id
      },
      include: {
        role: true
      }
    });

    console.log('📋 Roles with tenant settings permission:');
    if (rolePermissions.length === 0) {
      console.log('  ❌ NO ROLES HAVE THIS PERMISSION!');
    } else {
      rolePermissions.forEach(rp => {
        console.log(`  ✅ ${rp.role.name} (${rp.role.slug})`);
      });
    }

    // Check specifically for Tenant Admin
    const tenantAdminRole = await prisma.role.findFirst({
      where: { slug: 'tenant_admin' },
      include: {
        rolePermissions: {
          where: {
            permissionId: permission.id
          }
        }
      }
    });

    console.log(`\n🔎 Tenant Admin Check:`);
    if (tenantAdminRole) {
      if (tenantAdminRole.rolePermissions.length > 0) {
        console.log('  ✅ Tenant Admin HAS tenant settings permission');
      } else {
        console.log('  ❌ Tenant Admin DOES NOT have tenant settings permission');
      }
    } else {
      console.log('  ❌ Tenant Admin role not found');
    }

  } catch (error) {
    console.error('Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

check();

