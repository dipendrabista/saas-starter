/**
 * Check Role Slugs Script
 * 
 * This script checks the role slugs in the database.
 */

const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function checkRoleSlugs() {
  try {
    console.log('🔍 Checking role slugs...');

    const roles = await prisma.role.findMany({
      select: {
        id: true,
        name: true,
        slug: true,
        isSystem: true,
        isActive: true
      },
      orderBy: {
        name: 'asc'
      }
    });

    console.log(`📋 Found ${roles.length} roles:\n`);
    
    roles.forEach((role, index) => {
      console.log(`${index + 1}. ${role.name}`);
      console.log(`   Slug: ${role.slug}`);
      console.log(`   System: ${role.isSystem ? '✅' : '❌'}`);
      console.log(`   Active: ${role.isActive ? '✅' : '❌'}`);
      console.log('');
    });

  } catch (error) {
    console.error('❌ Error checking role slugs:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkRoleSlugs();
