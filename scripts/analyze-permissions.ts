/**
 * Analyze Permissions Script
 * 
 * Shows detailed breakdown of all permissions in database
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function analyzePermissions() {
  console.log('🔍 Analyzing permissions database...\n');

  try {
    const totalPermissions = await prisma.permission.count();
    console.log(`📊 Total permissions: ${totalPermissions}\n`);

    // Group by resource
    console.log('📋 Permissions by Resource:\n');
    const byResource = await prisma.permission.groupBy({
      by: ['resource'],
      _count: { id: true },
      orderBy: { resource: 'asc' },
    });

    let totalShown = 0;
    byResource.forEach((group) => {
      console.log(`  ${group.resource.padEnd(20)} : ${group._count.id} permissions`);
      totalShown += group._count.id;
    });
    console.log(`  ${'TOTAL'.padEnd(20)} : ${totalShown} permissions\n`);

    // Find potential duplicates (same resource:action combination)
    console.log('🔍 Checking for potential duplicates (same resource:action):\n');
    
    const allPerms = await prisma.permission.findMany({
      select: {
        id: true,
        resource: true,
        action: true,
        name: true,
        tenantId: true,
        projectId: true,
        isSystem: true,
      },
      orderBy: [
        { resource: 'asc' },
        { action: 'asc' },
      ],
    });

    const grouped = new Map<string, any[]>();
    allPerms.forEach((perm) => {
      const key = `${perm.resource}:${perm.action}`;
      if (!grouped.has(key)) {
        grouped.set(key, []);
      }
      grouped.get(key)!.push(perm);
    });

    let duplicateCount = 0;
    grouped.forEach((perms, key) => {
      if (perms.length > 1) {
        // Check if they're truly duplicates (same tenantId and projectId)
        const systemPerms = perms.filter(p => !p.tenantId && !p.projectId);
        const tenantPerms = perms.filter(p => p.tenantId);
        const projectPerms = perms.filter(p => p.projectId);

        if (systemPerms.length > 1) {
          console.log(`  ⚠️  ${key} - ${systemPerms.length} system-level duplicates`);
          systemPerms.forEach((p, i) => {
            console.log(`     ${i + 1}. ID: ${p.id.slice(0, 10)}... Name: "${p.name}"`);
          });
          duplicateCount++;
        }

        if (tenantPerms.length > 0 || projectPerms.length > 0) {
          console.log(`  ℹ️  ${key} - ${perms.length} total (${systemPerms.length} system, ${tenantPerms.length} tenant, ${projectPerms.length} project)`);
        }
      }
    });

    if (duplicateCount === 0) {
      console.log('  ✅ No true duplicates found!\n');
    } else {
      console.log(`\n  ⚠️  Found ${duplicateCount} duplicate groups\n`);
    }

    // System vs tenant vs project permissions
    console.log('📊 Permissions by Scope:\n');
    const systemCount = await prisma.permission.count({
      where: { tenantId: null, projectId: null },
    });
    const tenantCount = await prisma.permission.count({
      where: { tenantId: { not: null } },
    });
    const projectCount = await prisma.permission.count({
      where: { projectId: { not: null } },
    });

    console.log(`  System (global):     ${systemCount}`);
    console.log(`  Tenant-specific:     ${tenantCount}`);
    console.log(`  Project-specific:    ${projectCount}`);
    console.log(`  Total:               ${systemCount + tenantCount + projectCount}\n`);

    // Show sample of each resource
    console.log('📝 Sample Permissions by Resource:\n');
    for (const group of byResource.slice(0, 10)) {
      const samples = await prisma.permission.findMany({
        where: { resource: group.resource },
        select: {
          resource: true,
          action: true,
          name: true,
          isSystem: true,
        },
        take: 5,
      });

      console.log(`  ${group.resource}:`);
      samples.forEach((s) => {
        console.log(`    - ${s.resource}:${s.action.padEnd(15)} (${s.name})`);
      });
      if (group._count.id > 5) {
        console.log(`    ... and ${group._count.id - 5} more`);
      }
      console.log('');
    }
  } catch (error) {
    console.error('❌ Error analyzing permissions:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

analyzePermissions()
  .then(() => {
    console.log('✨ Done!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('💥 Analysis failed:', error);
    process.exit(1);
  });

