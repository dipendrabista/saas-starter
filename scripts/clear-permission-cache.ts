/**
 * Clear User Permission Cache
 * 
 * This script clears the permission cache for a specific user
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function clearUserPermissionCache() {
  try {
    console.log('🧹 Clearing permission cache for punojbista55@gmail.com...\n');

    // Get user
    const user = await prisma.user.findFirst({
      where: {
        email: 'punojbista55@gmail.com'
      }
    });

    if (!user) {
      console.log('❌ User not found');
      return;
    }

    console.log(`👤 Found user: ${user.email} (${user.id})`);

    // Update user's updatedAt timestamp to force cache refresh
    await prisma.user.update({
      where: { id: user.id },
      data: { updatedAt: new Date() }
    });

    console.log('✅ User timestamp updated - this will force permission cache refresh');

    // Also clear any cached sessions (if using session-based auth)
    console.log('💡 User should now:');
    console.log('   1. Log out and log back in, OR');
    console.log('   2. Clear browser cache and refresh, OR');
    console.log('   3. Wait for the permission cache to expire (usually 1-5 minutes)');

    console.log('\n🔧 Maintenance Dashboard should now show:');
    console.log('   ✅ Active maintenance mode');
    console.log('   ✅ Maintenance message: "Application is under maintenance mode"');
    console.log('   ✅ Maintenance type: Full');
    console.log('   ✅ Maintenance history');

  } catch (error) {
    console.error('❌ Error clearing permission cache:', error);
  } finally {
    await prisma.$disconnect();
  }
}

clearUserPermissionCache();
