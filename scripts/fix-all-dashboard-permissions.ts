/**
 * Fix All Dashboard Permissions
 * 
 * Ensure each role has ONLY the correct dashboard permission:
 * - Super Admin: dashboard:view_super_admin (+ others for flexibility)
 * - Tenant Admin: dashboard:view_admin (+ basic)
 * - Org Manager: dashboard:view_admin (+ basic)
 * - Member: dashboard:view_member (+ basic)
 * - User: dashboard:view_member (+ basic)
 * - Viewer: dashboard:view (basic only)
 * - Guest: None
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function fix() {
  try {
    console.log('🔧 Fixing All Dashboard Permissions...\n');

    // Get all dashboard permissions
    const dashboardPerms = await prisma.permission.findMany({
      where: { resource: 'dashboard' }
    });

    const permMap: any = {};
    dashboardPerms.forEach(p => {
      permMap[p.action] = p.id;
    });

    console.log('📋 Dashboard Permissions Found:');
    Object.keys(permMap).forEach(action => {
      console.log(`  - dashboard:${action}`);
    });
    console.log('');

    // Define correct permissions for each role
    const rolePermissions: any = {
      'super_admin': ['view_super_admin', 'view_admin', 'view_member', 'view', 'view_stats'],
      'tenant_admin': ['view_admin', 'view_member', 'view', 'view_stats'],
      'organization_manager': ['view_admin', 'view_member', 'view', 'view_stats'],
      'member': ['view_member', 'view'],
      'user': ['view_member', 'view'],
      'viewer': ['view'],
      'guest': [] // No dashboard access
    };

    for (const [slug, actions] of Object.entries(rolePermissions)) {
      const role = await prisma.role.findFirst({
        where: { slug }
      });

      if (!role) {
        console.log(`⚠️  Role '${slug}' not found, skipping...`);
        continue;
      }

      console.log(`\n🔧 Fixing ${role.name}:`);

      // Remove ALL dashboard permissions first
      const deleted = await prisma.rolePermission.deleteMany({
        where: {
          roleId: role.id,
          permissionId: {
            in: Object.values(permMap)
          }
        }
      });

      console.log(`  ✅ Removed ${deleted.count} old permissions`);

      // Add only the correct permissions
      if (actions.length === 0) {
        console.log(`  ℹ️  No dashboard permissions (Guest role)`);
        continue;
      }

      let added = 0;
      for (const action of actions) {
        const permId = permMap[action];
        if (!permId) {
          console.log(`  ⚠️  Permission dashboard:${action} not found`);
          continue;
        }

        await prisma.rolePermission.create({
          data: {
            roleId: role.id,
            permissionId: permId
          }
        });
        added++;
      }

      console.log(`  ✅ Added ${added} correct permissions`);
    }

    console.log('\n\n📊 Verification:');
    
    const roles = await prisma.role.findMany({
      where: {
        slug: {
          in: Object.keys(rolePermissions)
        }
      },
      include: {
        rolePermissions: {
          where: {
            permission: {
              resource: 'dashboard'
            }
          },
          include: {
            permission: true
          }
        }
      },
      orderBy: { name: 'asc' }
    });

    roles.forEach(role => {
      console.log(`\n👤 ${role.name}:`);
      if (role.rolePermissions.length === 0) {
        console.log('  - No dashboard permissions');
      } else {
        role.rolePermissions.forEach(rp => {
          console.log(`  ✅ ${rp.permission.action}`);
        });
      }
    });

    console.log('\n✨ Done! All dashboard permissions fixed');

  } catch (error) {
    console.error('Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

fix();

