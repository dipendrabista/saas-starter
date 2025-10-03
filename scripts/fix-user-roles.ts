/**
 * Quick fix script to add user roles and permissions
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  try {
    console.log('🔧 Fixing user roles and permissions...');

    // Get the default tenant
    const defaultTenant = await prisma.tenant.findFirst({
      where: { slug: 'demo-tenant' },
    });

    if (!defaultTenant) {
      console.error('❌ Default tenant not found');
      return;
    }

    // Get users
    const users = await prisma.user.findMany({
      where: { tenantId: defaultTenant.id },
    });

    // Get roles
    const roles = await prisma.role.findMany({
      where: { tenantId: defaultTenant.id },
    });

    const adminRole = roles.find((r) => r.slug === 'admin');
    const userRole = roles.find((r) => r.slug === 'user');

    if (!adminRole || !userRole) {
      console.error('❌ Required roles not found');
      return;
    }

    // Get permissions
    const permissions = await prisma.permission.findMany({
      where: { tenantId: defaultTenant.id },
    });

    console.log(
      `Found ${users.length} users, ${roles.length} roles, ${permissions.length} permissions`
    );

    // Assign roles to users
    for (const user of users) {
      let roleToAssign = userRole;

      // Assign admin role to admin users
      if (
        user.role === 'ADMIN' ||
        user.role === 'SUPER_ADMIN' ||
        user.email === 'punojbista55@gmail.com'
      ) {
        roleToAssign = adminRole;
      }

      // Create UserRole relationship
      await prisma.userRole.upsert({
        where: {
          userId_roleId: {
            userId: user.id,
            roleId: roleToAssign.id,
          },
        },
        update: {},
        create: {
          userId: user.id,
          roleId: roleToAssign.id,
          isActive: true,
        },
      });

      console.log(`✅ Assigned ${roleToAssign.name} role to ${user.email}`);
    }

    // Assign permissions to admin role
    for (const permission of permissions) {
      await prisma.rolePermission.upsert({
        where: {
          roleId_permissionId: {
            roleId: adminRole.id,
            permissionId: permission.id,
          },
        },
        update: {},
        create: {
          roleId: adminRole.id,
          permissionId: permission.id,
          isActive: true,
        },
      });
    }

    // Assign limited permissions to user role
    const readPermissions = permissions.filter(
      (p) => p.action === 'read' || p.resource === 'profile'
    );
    for (const permission of readPermissions) {
      await prisma.rolePermission.upsert({
        where: {
          roleId_permissionId: {
            roleId: userRole.id,
            permissionId: permission.id,
          },
        },
        update: {},
        create: {
          roleId: userRole.id,
          permissionId: permission.id,
          isActive: true,
        },
      });
    }

    console.log('✅ Fixed user roles and permissions!');
    console.log(`✅ Admin role has ${permissions.length} permissions`);
    console.log(`✅ User role has ${readPermissions.length} permissions`);
  } catch (error) {
    console.error('❌ Error fixing user roles:', error);
  } finally {
    await prisma.$disconnect();
  }
}

main();
