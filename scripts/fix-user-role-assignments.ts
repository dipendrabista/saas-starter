/**
 * Fix User Role Assignments Script
 * 
 * This script ensures users have proper role assignments for feature flags access.
 */

const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function fixUserRoleAssignments() {
  try {
    console.log('🔧 Fixing user role assignments...');

    // Get all users
    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        role: true,
        tenantId: true,
        userRoles: {
          include: {
            role: true
          }
        }
      }
    });

    console.log(`📋 Found ${users.length} users to check`);

    for (const user of users) {
      console.log(`\n👤 Processing user: ${user.email} (${user.role})`);
      
      // Get the role that matches the user's role field
      const role = await prisma.role.findFirst({
        where: {
          name: user.role === 'super_admin' ? 'Super Admin' : 
                user.role === 'tenant_admin' ? 'Tenant Administrator' :
                user.role === 'organization_manager' ? 'Organization Manager' :
                user.role === 'member' ? 'Member' :
                user.role === 'viewer' ? 'Viewer' :
                user.role === 'guest' ? 'Guest' : user.role
        }
      });

      if (!role) {
        console.log(`❌ Role not found for: ${user.role}`);
        continue;
      }

      console.log(`✅ Found role: ${role.name}`);

      // Check if user already has this role assignment
      const existingAssignment = await prisma.userRole.findFirst({
        where: {
          userId: user.id,
          roleId: role.id
        }
      });

      if (existingAssignment) {
        console.log(`⏭️  User already has role assignment: ${role.name}`);
      } else {
        // Create role assignment
        await prisma.userRole.create({
          data: {
            userId: user.id,
            roleId: role.id,
            assignedBy: 'system',
            assignedAt: new Date()
          }
        });
        console.log(`✅ Created role assignment: ${role.name}`);
      }

      // For super admin users, also assign Super Admin role if they don't have it
      if (user.role === 'super_admin') {
        const superAdminRole = await prisma.role.findFirst({
          where: { name: 'Super Admin' }
        });

        if (superAdminRole) {
          const hasSuperAdminRole = await prisma.userRole.findFirst({
            where: {
              userId: user.id,
              roleId: superAdminRole.id
            }
          });

          if (!hasSuperAdminRole) {
            await prisma.userRole.create({
              data: {
                userId: user.id,
                roleId: superAdminRole.id,
                assignedBy: 'system',
                assignedAt: new Date()
              }
            });
            console.log(`✅ Added Super Admin role assignment`);
          }
        }
      }
    }

    console.log('\n🎉 User role assignments fixed successfully!');

  } catch (error) {
    console.error('❌ Error fixing user role assignments:', error);
  } finally {
    await prisma.$disconnect();
  }
}

fixUserRoleAssignments();
