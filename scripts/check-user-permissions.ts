/**
 * Check User Permissions Script
 * 
 * This script checks what permissions a specific user has.
 */

const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function checkUserPermissions(userEmail) {
  try {
    console.log(`🔍 Checking permissions for user: ${userEmail}`);

    // Find the user
    const user = await prisma.user.findUnique({
      where: { email: userEmail },
      include: {
        userRoles: {
          include: {
            role: {
              include: {
                rolePermissions: {
                  include: {
                    permission: true
                  }
                }
              }
            }
          }
        }
      }
    });

    if (!user) {
      console.log('❌ User not found');
      return;
    }

    console.log(`✅ User found: ${user.name} (${user.email})`);
    console.log(`📧 Role: ${user.role}`);
    console.log(`🏢 Tenant ID: ${user.tenantId}`);

    // Check role assignments
    if (user.userRoles.length === 0) {
      console.log('⚠️  No role assignments found');
    } else {
      console.log(`\n📋 Role Assignments (${user.userRoles.length}):`);
      for (const assignment of user.userRoles) {
        console.log(`  - ${assignment.role.name} (${assignment.role.isSystem ? 'System' : 'Custom'})`);
        
        // Check feature flag permissions
        const featureFlagPermissions = assignment.role.rolePermissions
          .filter(rp => rp.permission.name.includes('feature_flags'))
          .map(rp => rp.permission.name);
        
        if (featureFlagPermissions.length > 0) {
          console.log(`    🎛️  Feature Flag Permissions:`);
          featureFlagPermissions.forEach(perm => {
            console.log(`      - ${perm}`);
          });
        } else {
          console.log(`    ❌ No feature flag permissions`);
        }
      }
    }

    // Check if user has the specific permission we're looking for
    const hasFeatureFlagsView = user.userRoles.some(assignment =>
      assignment.role.rolePermissions.some(rp => 
        rp.permission.name === 'admin:feature_flags_view'
      )
    );

    console.log(`\n🎯 Has admin:feature_flags_view permission: ${hasFeatureFlagsView ? '✅ YES' : '❌ NO'}`);

  } catch (error) {
    console.error('❌ Error checking user permissions:', error);
  } finally {
    await prisma.$disconnect();
  }
}

// Get email from command line argument or use default
const userEmail = process.argv[2] || 'super@localhost.com';

checkUserPermissions(userEmail);
