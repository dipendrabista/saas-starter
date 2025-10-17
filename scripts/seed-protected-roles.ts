/**
 * Seed Protected Roles Script
 * 
 * This script updates existing system roles to mark critical roles as protected.
 * Protected roles cannot be deleted and are essential for system functionality.
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Define which roles should be protected
const PROTECTED_ROLE_SLUGS = ['super-admin', 'admin', 'user'];

async function main() {
  console.log('🔒 Starting Protected Roles Seeding...\n');

  try {
    // Get all system roles
    const systemRoles = await prisma.role.findMany({
      where: {
        tenantId: null,
        isSystem: true,
      },
    });

    console.log(`📋 Found ${systemRoles.length} system roles\n`);

    // Update protected roles
    for (const roleSlug of PROTECTED_ROLE_SLUGS) {
      const role = systemRoles.find(r => r.slug === roleSlug);
      
      if (role) {
        await prisma.role.update({
          where: { id: role.id },
          data: { isProtected: true },
        });
        console.log(`✅ Marked "${role.name}" (${roleSlug}) as protected`);
      } else {
        console.warn(`⚠️  Warning: Role "${roleSlug}" not found in database`);
      }
    }

    console.log('\n📊 Summary:');
    const protectedCount = await prisma.role.count({
      where: { isProtected: true },
    });
    console.log(`   Protected Roles: ${protectedCount}`);
    console.log(`   System Roles: ${systemRoles.length}`);

    console.log('\n✅ Protected roles seeding completed successfully!');
  } catch (error) {
    console.error('\n❌ Error seeding protected roles:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

main()
  .catch((error) => {
    console.error('Fatal error:', error);
    process.exit(1);
  });

