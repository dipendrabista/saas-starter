/**
 * Add Tenant Settings Permission
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function add() {
  try {
    console.log('🔧 Adding Tenant Settings Permission...\n');

    // Check if permission already exists
    let permission = await prisma.permission.findFirst({
      where: {
        resource: 'tenant_management',
        action: 'update_settings',
      },
    });

    if (!permission) {
      // Create the permission
      permission = await prisma.permission.create({
        data: {
          name: 'Update Tenant Settings',
          resource: 'tenant_management',
          action: 'update_settings',
          description: 'Manage tenant settings, branding, and configuration',
          isActive: true,
        },
      });
      console.log(`✅ Created permission: ${permission.name}`);
    } else {
      console.log(`ℹ️  Permission already exists: ${permission.name}`);
    }

    // Assign to roles
    const rolesToAssign = [
      'super_admin',
      'tenant_admin',
      'organization_manager',
    ];

    for (const slug of rolesToAssign) {
      const role = await prisma.role.findFirst({
        where: { slug },
      });

      if (!role) {
        console.log(`⚠️  Role ${slug} not found, skipping...`);
        continue;
      }

      // Check if already assigned
      const existing = await prisma.rolePermission.findFirst({
        where: {
          roleId: role.id,
          permissionId: permission.id,
        },
      });

      if (existing) {
        console.log(`  ℹ️  ${role.name} already has this permission`);
        continue;
      }

      // Assign permission
      await prisma.rolePermission.create({
        data: {
          roleId: role.id,
          permissionId: permission.id,
        },
      });
      console.log(`  ✅ Assigned to ${role.name}`);
    }

    console.log('\n✨ Done! Tenant settings permission configured');
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

add();
