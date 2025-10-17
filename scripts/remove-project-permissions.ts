/**
 * Remove Project-Specific Permissions
 *
 * Removes test/duplicate project-scoped permissions
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function remove() {
  try {
    console.log('🧹 Removing Project-Specific Permissions...\n');

    // Find all project-specific permissions
    const projectPerms = await prisma.permission.findMany({
      where: {
        projectId: { not: null },
      },
      include: {
        rolePermissions: true,
      },
    });

    console.log(
      `📊 Found ${projectPerms.length} project-specific permissions\n`
    );

    if (projectPerms.length === 0) {
      console.log('✅ No project-specific permissions to remove!\n');
      return;
    }

    let removed = 0;
    let assignmentsDeleted = 0;

    for (const perm of projectPerms) {
      console.log(`   🔄 ${perm.resource}:${perm.action}`);
      console.log(`      Project: ${perm.projectId}`);
      console.log(`      Assigned to: ${perm.rolePermissions.length} roles`);

      // Delete role assignments first
      if (perm.rolePermissions.length > 0) {
        await prisma.rolePermission.deleteMany({
          where: { permissionId: perm.id },
        });
        assignmentsDeleted += perm.rolePermissions.length;
        console.log(
          `      ✓ Deleted ${perm.rolePermissions.length} role assignments`
        );
      }

      // Delete permission
      await prisma.permission.delete({
        where: { id: perm.id },
      });
      removed++;
      console.log(`      ✓ Removed permission\n`);
    }

    console.log('='.repeat(80));
    console.log('\n📊 Summary:\n');
    console.log(`   Permissions removed:        ${removed}`);
    console.log(`   Role assignments deleted:   ${assignmentsDeleted}`);

    // Final count
    const systemPerms = await prisma.permission.count({
      where: { tenantId: null, projectId: null },
    });

    const totalPerms = await prisma.permission.count();

    console.log(`\n📊 Final Stats:\n`);
    console.log(`   System Permissions:   ${systemPerms}`);
    console.log(`   Total Permissions:    ${totalPerms}`);
    console.log('');
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

remove();
