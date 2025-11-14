/**
 * Test Maintenance API Response
 * 
 * This script tests the actual API endpoints to see what they return
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function testMaintenanceAPIResponse() {
  try {
    console.log('🧪 Testing Maintenance API Response...\n');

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

    console.log(`👤 Testing API for user: ${user.email}`);
    console.log(`   Tenant ID: ${user.tenantId}`);
    console.log('');

    // Test maintenance status API
    console.log('🔧 Testing /api/maintenance/status...');
    
    // Simulate the API call by calling the service directly
    const { MaintenanceService } = await import('../lib/maintenance/maintenance-service');
    const maintenanceService = new MaintenanceService();
    
    const maintenanceInfo = await maintenanceService.getMaintenanceInfo(user.tenantId);
    
    console.log('📊 Maintenance Status Response:');
    if (maintenanceInfo) {
      console.log(`   ID: ${maintenanceInfo.id}`);
      console.log(`   Tenant ID: ${maintenanceInfo.tenantId}`);
      console.log(`   Active: ${maintenanceInfo.isActive}`);
      console.log(`   Type: ${maintenanceInfo.modeType}`);
      console.log(`   Message: ${maintenanceInfo.message}`);
      console.log(`   Start Time: ${maintenanceInfo.startTime || 'N/A'}`);
      console.log(`   End Time: ${maintenanceInfo.endTime || 'N/A'}`);
      console.log(`   Allowed IPs: ${maintenanceInfo.allowedIps.join(', ') || 'None'}`);
      console.log(`   Allowed Users: ${maintenanceInfo.allowedUsers.join(', ') || 'None'}`);
      console.log(`   Created By: ${maintenanceInfo.createdBy}`);
      console.log(`   Created At: ${maintenanceInfo.createdAt}`);
    } else {
      console.log('   ❌ No maintenance info returned');
    }

    console.log('');

    // Test maintenance history API
    console.log('📚 Testing /api/maintenance/history...');
    
    const historyResult = await maintenanceService.getMaintenanceHistoryPaginated(user.tenantId, 10, 1);
    
    console.log('📊 Maintenance History Response:');
    console.log(`   Total Records: ${historyResult.totalRecords}`);
    console.log(`   Total Pages: ${historyResult.totalPages}`);
    console.log(`   Current Page: ${historyResult.currentPage}`);
    console.log(`   History Items: ${historyResult.history.length}`);
    
    historyResult.history.forEach((item, index) => {
      console.log(`   ${index + 1}. ${item.modeType} - Active: ${item.isActive} - ${item.message.substring(0, 50)}...`);
    });

  } catch (error) {
    console.error('❌ Error testing maintenance API response:', error);
  } finally {
    await prisma.$disconnect();
  }
}

testMaintenanceAPIResponse();
