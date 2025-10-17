/**
 * Find Unmapped Permissions
 *
 * Identifies which permissions are not in the generated mapping file
 */

import { PrismaClient } from '@prisma/client';
import { COMPLETE_PERMISSION_MAPPINGS } from '../lib/rbac/permission-ui-mappings';

const prisma = new PrismaClient();

async function find() {
  try {
    console.log('🔍 Finding Unmapped Permissions...\n');

    // Fetch all permissions
    const permissions = await prisma.permission.findMany({
      where: {
        tenantId: null,
        projectId: null,
      },
      orderBy: [{ resource: 'asc' }, { action: 'asc' }],
    });

    console.log(`📊 Total Permissions: ${permissions.length}`);
    console.log(
      `📊 Mapped Permissions: ${Object.keys(COMPLETE_PERMISSION_MAPPINGS).length}\n`
    );

    // Find unmapped
    const unmapped = permissions.filter(
      (p) => !COMPLETE_PERMISSION_MAPPINGS[`${p.resource}:${p.action}`]
    );

    if (unmapped.length === 0) {
      console.log('✅ All permissions are mapped!\n');
      return;
    }

    console.log(`❌ Unmapped Permissions (${unmapped.length}):\n`);

    // Group by resource
    const byResource = unmapped.reduce(
      (acc, p) => {
        if (!acc[p.resource]) acc[p.resource] = [];
        acc[p.resource].push(p);
        return acc;
      },
      {} as Record<string, typeof unmapped>
    );

    Object.entries(byResource).forEach(([resource, perms]) => {
      console.log(`\n  📦 ${resource}:`);
      perms.forEach((p) => {
        console.log(`     • ${p.resource}:${p.action}`);
        console.log(`       ${p.description || 'No description'}`);
      });
    });

    console.log('\n' + '='.repeat(80));
    console.log(`\n💡 Run: npx tsx scripts/generate-complete-ui-mapping.ts`);
    console.log('   To regenerate mappings with latest permissions\n');
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

find();
