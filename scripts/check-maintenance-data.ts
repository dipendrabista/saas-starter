/**
 * Check Maintenance Data Script
 * 
 * This script checks what maintenance data exists in the database
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function checkMaintenanceData() {
  try {
    console.log('🔍 Checking maintenance data in database...\n');

    // Check all maintenance modes
    const maintenanceModes = await prisma.maintenanceMode.findMany({
      include: {
        tenant: {
          select: {
            id: true,
            name: true,
            slug: true,
            subdomain: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    console.log(`📊 Found ${maintenanceModes.length} maintenance records:\n`);

    if (maintenanceModes.length === 0) {
      console.log('❌ No maintenance data found in database');
      console.log('💡 This explains why the dashboard shows no data');
      return;
    }

    maintenanceModes.forEach((mode, index) => {
      console.log(`${index + 1}. Maintenance Mode:`);
      console.log(`   ID: ${mode.id}`);
      console.log(`   Tenant: ${mode.tenant?.name} (${mode.tenant?.subdomain})`);
      console.log(`   Active: ${mode.isActive}`);
      console.log(`   Type: ${mode.modeType}`);
      console.log(`   Message: ${mode.message}`);
      console.log(`   Start: ${mode.startTime || 'N/A'}`);
      console.log(`   End: ${mode.endTime || 'N/A'}`);
      console.log(`   Created: ${mode.createdAt}`);
      console.log(`   Created By: ${mode.createdBy}`);
      console.log('');
    });

    // Check for punojbista55 tenant specifically
    const punojbistaTenant = await prisma.tenant.findFirst({
      where: {
        OR: [
          { slug: 'punojbista55' },
          { subdomain: 'punojbista55' },
          { name: { contains: 'punojbista55' } }
        ]
      }
    });

    if (punojbistaTenant) {
      console.log(`🎯 Found punojbista55 tenant:`);
      console.log(`   ID: ${punojbistaTenant.id}`);
      console.log(`   Name: ${punojbistaTenant.name}`);
      console.log(`   Slug: ${punojbistaTenant.slug}`);
      console.log(`   Subdomain: ${punojbistaTenant.subdomain}`);
      console.log('');

      // Check maintenance for this tenant
      const tenantMaintenance = await prisma.maintenanceMode.findMany({
        where: {
          tenantId: punojbistaTenant.id
        },
        orderBy: {
          createdAt: 'desc'
        }
      });

      console.log(`🔧 Maintenance records for punojbista55: ${tenantMaintenance.length}`);
      tenantMaintenance.forEach((mode, index) => {
        console.log(`   ${index + 1}. ${mode.modeType} - Active: ${mode.isActive} - ${mode.message}`);
      });
    } else {
      console.log('❌ punojbista55 tenant not found in database');
    }

  } catch (error) {
    console.error('❌ Error checking maintenance data:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkMaintenanceData();
