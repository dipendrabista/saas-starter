/**
 * Test Maintenance API Script
 * 
 * This script tests the maintenance API endpoints to see what data they return
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function testMaintenanceAPI() {
  try {
    console.log('🧪 Testing Maintenance API endpoints...\n');

    // Get punojbista55 user
    const user = await prisma.user.findFirst({
      where: {
        email: 'punojbista55@gmail.com'
      },
      include: {
        tenant: true
      }
    });

    if (!user) {
      console.log('❌ punojbista55@gmail.com user not found');
      return;
    }

    console.log(`👤 Found user: ${user.email}`);
    console.log(`   ID: ${user.id}`);
    console.log(`   Role: ${user.role}`);
    console.log(`   Tenant: ${user.tenant?.name} (${user.tenant?.subdomain})`);
    console.log(`   Tenant ID: ${user.tenantId}`);
    console.log('');

    // Check user permissions
    const userPermissions = await prisma.userPermission.findMany({
      where: { userId: user.id },
      include: { permission: true }
    });

    const rolePermissions = await prisma.rolePermission.findMany({
      where: {
        role: {
          slug: user.role.toLowerCase()
        }
      },
      include: { permission: true }
    });

    console.log('🔐 User Permissions:');
    [...userPermissions, ...rolePermissions].forEach(perm => {
      console.log(`   ${perm.permission.resource}:${perm.permission.action}`);
    });
    console.log('');

    // Check maintenance data for this tenant
    const maintenanceData = await prisma.maintenanceMode.findFirst({
      where: {
        tenantId: user.tenantId,
        isActive: true
      }
    });

    console.log('🔧 Active Maintenance for this tenant:');
    if (maintenanceData) {
      console.log(`   ID: ${maintenanceData.id}`);
      console.log(`   Type: ${maintenanceData.modeType}`);
      console.log(`   Message: ${maintenanceData.message}`);
      console.log(`   Active: ${maintenanceData.isActive}`);
      console.log(`   Created: ${maintenanceData.createdAt}`);
    } else {
      console.log('   ❌ No active maintenance found');
    }

    // Check all maintenance history for this tenant
    const maintenanceHistory = await prisma.maintenanceMode.findMany({
      where: {
        tenantId: user.tenantId
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    console.log(`\n📚 Maintenance History (${maintenanceHistory.length} records):`);
    maintenanceHistory.forEach((record, index) => {
      console.log(`   ${index + 1}. ${record.modeType} - Active: ${record.isActive} - ${record.message.substring(0, 50)}...`);
    });

  } catch (error) {
    console.error('❌ Error testing maintenance API:', error);
  } finally {
    await prisma.$disconnect();
  }
}

testMaintenanceAPI();
