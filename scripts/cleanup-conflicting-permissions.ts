/**
 * Cleanup Conflicting and Duplicate Permissions
 *
 * Resolves:
 * 1. audit_log:read vs audit:read (keep audit:read)
 * 2. audit_analytics:read vs audit:view_analytics (keep audit:view_analytics)
 * 3. audit_stats:read vs audit:view_stats (keep audit:view_stats)
 * 4. Project-specific duplicates (remove if not needed)
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function cleanup() {
  try {
    console.log('🧹 Cleaning Up Conflicting Permissions...\n');
    console.log('='.repeat(80));

    // Define conflicts (keep the better-named one)
    const conflicts = [
      {
        remove: 'audit_log:read',
        keep: 'audit:read',
        reason: 'audit:read is the standard naming',
      },
      {
        remove: 'audit_analytics:read',
        keep: 'audit:view_analytics',
        reason: 'Consistent with view_* pattern',
      },
      {
        remove: 'audit_stats:read',
        keep: 'audit:view_stats',
        reason: 'Consistent with view_* pattern',
      },
    ];

    let removed = 0;
    let migrated = 0;

    console.log('\n🔄 Resolving Conflicts:\n');

    for (const conflict of conflicts) {
      const [removeResource, removeAction] = conflict.remove.split(':');
      const [keepResource, keepAction] = conflict.keep.split(':');

      // Find both permissions
      const toRemove = await prisma.permission.findFirst({
        where: {
          resource: removeResource,
          action: removeAction,
          tenantId: null,
          projectId: null,
        },
        include: {
          rolePermissions: {
            include: { role: true },
          },
        },
      });

      const toKeep = await prisma.permission.findFirst({
        where: {
          resource: keepResource,
          action: keepAction,
          tenantId: null,
          projectId: null,
        },
      });

      if (toRemove && toKeep) {
        console.log(`\n  🔄 ${conflict.remove} → ${conflict.keep}`);
        console.log(`     Reason: ${conflict.reason}`);

        // Migrate role assignments
        for (const rp of toRemove.rolePermissions) {
          // Check if role already has the 'keep' permission
          const existing = await prisma.rolePermission.findFirst({
            where: {
              roleId: rp.roleId,
              permissionId: toKeep.id,
            },
          });

          if (!existing) {
            // Assign the 'keep' permission to this role
            await prisma.rolePermission.create({
              data: {
                roleId: rp.roleId,
                permissionId: toKeep.id,
              },
            });
            console.log(`     ✓ Migrated to role: ${rp.role.name}`);
            migrated++;
          }
        }

        // Delete all role assignments for old permission
        await prisma.rolePermission.deleteMany({
          where: { permissionId: toRemove.id },
        });

        // Delete the old permission
        await prisma.permission.delete({
          where: { id: toRemove.id },
        });

        removed++;
        console.log(`     ✓ Removed: ${conflict.remove}`);
      } else if (toRemove && !toKeep) {
        console.log(
          `\n  ⚠️  ${conflict.remove} exists but ${conflict.keep} doesn't`
        );
        console.log(`     Skipping (keep the existing one)`);
      }
    }

    console.log('\n' + '='.repeat(80));
    console.log('\n📊 Conflict Resolution:\n');
    console.log(`   Permissions removed:        ${removed}`);
    console.log(`   Role assignments migrated:  ${migrated}`);

    // Clean up project-specific duplicates
    console.log('\n🧹 Cleaning Project-Specific Duplicates...\n');

    const projectPerms = await prisma.permission.findMany({
      where: {
        projectId: { not: null },
      },
    });

    if (projectPerms.length > 0) {
      console.log(
        `   Found ${projectPerms.length} project-specific permissions`
      );
      console.log('   These are likely test data or unused.\n');

      // Check if any are assigned
      const assigned = projectPerms.filter((p) =>
        prisma.rolePermission.count({ where: { permissionId: p.id } })
      );

      console.log(
        `   📊 Project permissions assigned to roles: ${assigned.length}`
      );
      console.log(
        `   📦 Project permissions unused: ${projectPerms.length - assigned.length}`
      );

      if (projectPerms.length - assigned.length > 0) {
        console.log('\n   💡 To remove unused project permissions:');
        console.log(
          '      DELETE FROM Permission WHERE projectId IS NOT NULL AND id NOT IN'
        );
        console.log(
          '      (SELECT DISTINCT permissionId FROM RolePermission);'
        );
      }
    }

    console.log('\n' + '='.repeat(80));
    console.log('\n✅ Cleanup Complete!\n');

    // Final count
    const finalCount = await prisma.permission.count({
      where: { tenantId: null, projectId: null },
    });

    console.log(`📊 Final System Permissions: ${finalCount}\n`);
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

cleanup();
