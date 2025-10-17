/**
 * Find Duplicate and Unnecessary Permissions
 *
 * Identifies:
 * 1. Duplicate permissions (same resource:action)
 * 2. Conflicting permissions (similar purpose)
 * 3. Unused permissions (not assigned to any role)
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function findDuplicates() {
  try {
    console.log('🔍 Finding Duplicate & Unnecessary Permissions...\n');
    console.log('='.repeat(80));

    // Get all permissions
    const permissions = await prisma.permission.findMany({
      include: {
        rolePermissions: {
          include: {
            role: true,
          },
        },
      },
      orderBy: [{ resource: 'asc' }, { action: 'asc' }],
    });

    console.log(`\n📊 Total Permissions: ${permissions.length}\n`);

    // 1. Find exact duplicates (same resource:action)
    const permissionKeys = new Map<string, typeof permissions>();
    const duplicates: typeof permissions = [];

    permissions.forEach((perm) => {
      const key = `${perm.resource}:${perm.action}:${perm.tenantId || 'system'}:${perm.projectId || 'system'}`;
      if (permissionKeys.has(key)) {
        duplicates.push(perm);
      } else {
        permissionKeys.set(key, [perm]);
      }
    });

    if (duplicates.length > 0) {
      console.log(`❌ EXACT DUPLICATES FOUND (${duplicates.length}):\n`);
      duplicates.forEach((dup) => {
        console.log(`   • ${dup.resource}:${dup.action} (ID: ${dup.id})`);
        console.log(`     Created: ${dup.createdAt}`);
        console.log(`     Assigned to: ${dup.rolePermissions.length} roles`);
      });
      console.log('');
    } else {
      console.log('✅ No exact duplicates found!\n');
    }

    // 2. Find similar/conflicting permissions
    console.log('🔍 Checking for Similar/Conflicting Permissions...\n');

    const conflicts: Array<{ perm1: string; perm2: string; reason: string }> =
      [];

    // Check for similar meanings
    const similarPairs = [
      {
        p1: 'audit_log:read',
        p2: 'audit:read',
        reason: 'Both allow reading audit logs',
      },
      {
        p1: 'audit_analytics:read',
        p2: 'audit:view_analytics',
        reason: 'Both for audit analytics',
      },
      {
        p1: 'audit_stats:read',
        p2: 'audit:view_stats',
        reason: 'Both for audit stats',
      },
      {
        p1: 'user:update',
        p2: 'user:edit',
        reason: 'Update and edit are same action',
      },
      {
        p1: 'organization:update',
        p2: 'organization:edit',
        reason: 'Update and edit are same',
      },
    ];

    similarPairs.forEach(({ p1, p2, reason }) => {
      const perm1 = permissions.find((p) => `${p.resource}:${p.action}` === p1);
      const perm2 = permissions.find((p) => `${p.resource}:${p.action}` === p2);

      if (perm1 && perm2) {
        conflicts.push({ perm1: p1, perm2: p2, reason });
      }
    });

    if (conflicts.length > 0) {
      console.log(
        `⚠️  SIMILAR/CONFLICTING PERMISSIONS (${conflicts.length}):\n`
      );
      conflicts.forEach((c) => {
        console.log(`   • ${c.perm1} vs ${c.perm2}`);
        console.log(`     Reason: ${c.reason}\n`);
      });
    } else {
      console.log('✅ No conflicts found!\n');
    }

    // 3. Find unused permissions (not assigned to any role)
    const unused = permissions.filter((p) => p.rolePermissions.length === 0);

    if (unused.length > 0) {
      console.log(`📦 UNUSED PERMISSIONS (${unused.length}):\n`);
      console.log('   (Not assigned to any role)\n');

      const byResource = unused.reduce(
        (acc, p) => {
          if (!acc[p.resource]) acc[p.resource] = [];
          acc[p.resource].push(p);
          return acc;
        },
        {} as Record<string, typeof unused>
      );

      Object.entries(byResource).forEach(([resource, perms]) => {
        console.log(`   📦 ${resource}:`);
        perms.forEach((p) => {
          console.log(
            `      • ${p.action} - ${p.description || 'No description'}`
          );
        });
        console.log('');
      });
    } else {
      console.log('✅ All permissions are assigned to at least one role!\n');
    }

    // 4. Find tenant/project specific permissions (might be duplicates of system)
    const tenantSpecific = await prisma.permission.findMany({
      where: {
        OR: [{ tenantId: { not: null } }, { projectId: { not: null } }],
      },
    });

    if (tenantSpecific.length > 0) {
      console.log(
        `🏢 TENANT/PROJECT SPECIFIC PERMISSIONS (${tenantSpecific.length}):\n`
      );
      console.log('   (These might duplicate system permissions)\n');

      tenantSpecific.slice(0, 10).forEach((p) => {
        console.log(`   • ${p.resource}:${p.action}`);
        console.log(
          `     Tenant: ${p.tenantId || 'N/A'}, Project: ${p.projectId || 'N/A'}`
        );
      });

      if (tenantSpecific.length > 10) {
        console.log(`\n   ... and ${tenantSpecific.length - 10} more`);
      }
      console.log('');
    }

    // Summary
    console.log('='.repeat(80));
    console.log('\n📈 SUMMARY:\n');
    console.log(`   Total Permissions:          ${permissions.length}`);
    console.log(
      `   System Permissions:         ${permissions.filter((p) => !p.tenantId && !p.projectId).length}`
    );
    console.log(`   Exact Duplicates:           ${duplicates.length}`);
    console.log(`   Similar/Conflicting:        ${conflicts.length}`);
    console.log(`   Unused (Unassigned):        ${unused.length}`);
    console.log(`   Tenant/Project Specific:    ${tenantSpecific.length}`);

    console.log('\n💡 RECOMMENDATIONS:\n');

    if (duplicates.length > 0) {
      console.log('   ❌ Remove exact duplicates (keep oldest/most used)');
    }

    if (conflicts.length > 0) {
      console.log('   ⚠️  Resolve conflicts (choose one naming convention)');
      console.log('      Example: Use "update" everywhere, remove "edit"');
    }

    if (unused.length > 0) {
      console.log(`   📦 ${unused.length} permissions are unused`);
      console.log('      - Assign to roles OR delete if not needed');
    }

    if (
      conflicts.length === 0 &&
      duplicates.length === 0 &&
      unused.length === 0
    ) {
      console.log('   ✅ Database is clean! No issues found.');
    }

    console.log('');
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

findDuplicates();
