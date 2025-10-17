/**
 * Check Dashboard Permissions
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function check() {
  try {
    console.log('🔍 Checking Dashboard Permissions...\n');

    // Get all dashboard permissions
    const permissions = await prisma.permission.findMany({
      where: {
        OR: [
          { name: { contains: 'dashboard' } },
          { resource: 'dashboard' }
        ]
      },
      orderBy: { name: 'asc' }
    });

    console.log('📋 Dashboard Permissions:');
    permissions.forEach(p => {
      console.log(`  - ${p.name} (${p.resource}:${p.action})`);
    });

    // Check Tenant Admin role
    const tenantAdminRole = await prisma.role.findFirst({
      where: { slug: 'tenant_admin' },
      include: {
        rolePermissions: {
          include: {
            permission: true
          }
        }
      }
    });

    if (tenantAdminRole) {
      console.log(`\n👤 Tenant Admin Role: ${tenantAdminRole.name}`);
      const dashboardPerms = tenantAdminRole.rolePermissions.filter(
        rp => rp.permission.resource === 'dashboard'
      );
      console.log('Dashboard Permissions Assigned:');
      if (dashboardPerms.length === 0) {
        console.log('  ❌ NO DASHBOARD PERMISSIONS!');
      } else {
        dashboardPerms.forEach(rp => {
          console.log(`  ✅ ${rp.permission.name}`);
        });
      }
    } else {
      console.log('\n❌ Tenant Admin role not found!');
    }

    // Check Admin role
    const adminRole = await prisma.role.findFirst({
      where: { slug: 'admin' },
      include: {
        rolePermissions: {
          include: {
            permission: true
          }
        }
      }
    });

    if (adminRole) {
      console.log(`\n👤 Admin Role: ${adminRole.name}`);
      const dashboardPerms = adminRole.rolePermissions.filter(
        rp => rp.permission.resource === 'dashboard'
      );
      console.log('Dashboard Permissions Assigned:');
      if (dashboardPerms.length === 0) {
        console.log('  ❌ NO DASHBOARD PERMISSIONS!');
      } else {
        dashboardPerms.forEach(rp => {
          console.log(`  ✅ ${rp.permission.name}`);
        });
      }
    }

  } catch (error) {
    console.error('Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

check();

