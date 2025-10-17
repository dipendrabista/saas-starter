/**
 * Debug Tenant Admin Access
 * Check why tenant admin is being redirected
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function debug() {
  try {
    console.log('🔍 Debugging Tenant Admin Access...\n');

    // 1. Find a tenant admin user
    const tenantAdminUsers = await prisma.user.findMany({
      where: {
        userRoles: {
          some: {
            role: {
              slug: 'tenant_admin'
            }
          }
        }
      },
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
      },
      take: 1
    });

    if (tenantAdminUsers.length === 0) {
      console.log('❌ No tenant admin users found in database!');
      return;
    }

    const user = tenantAdminUsers[0];
    console.log(`👤 Found Tenant Admin User:`);
    console.log(`   Email: ${user.email}`);
    console.log(`   Name: ${user.fullName}`);
    console.log(`   ID: ${user.id}`);

    // 2. Check assigned roles
    console.log('\n📋 Assigned Roles:');
    user.userRoles.forEach(ur => {
      console.log(`   ✅ ${ur.role.name} (${ur.role.slug})`);
    });

    // 3. Check all permissions from roles
    console.log('\n🔑 Permissions from Roles:');
    const allPermissions = new Set<string>();
    user.userRoles.forEach(ur => {
      ur.role.rolePermissions.forEach(rp => {
        const permName = `${rp.permission.resource}:${rp.permission.action}`;
        allPermissions.add(permName);
      });
    });

    // Filter for relevant permissions
    const relevantPerms = Array.from(allPermissions).filter(p => 
      p.includes('dashboard') || p.includes('tenant_management')
    );

    console.log('   Dashboard & Tenant Management permissions:');
    relevantPerms.forEach(perm => {
      console.log(`   ✅ ${perm}`);
    });

    // 4. Specifically check for the required permission
    console.log('\n🎯 Required Permission Check:');
    const hasTenantSettings = Array.from(allPermissions).includes('tenant_management:update_settings');
    if (hasTenantSettings) {
      console.log('   ✅ HAS tenant_management:update_settings');
    } else {
      console.log('   ❌ MISSING tenant_management:update_settings');
    }

    const hasDashboardViewAdmin = Array.from(allPermissions).includes('dashboard:view_admin');
    if (hasDashboardViewAdmin) {
      console.log('   ✅ HAS dashboard:view_admin');
    } else {
      console.log('   ❌ MISSING dashboard:view_admin');
    }

    const hasSuperAdminDashboard = Array.from(allPermissions).includes('dashboard:view_super_admin');
    if (hasSuperAdminDashboard) {
      console.log('   ⚠️  HAS dashboard:view_super_admin (should NOT have this!)');
    } else {
      console.log('   ✅ Does NOT have dashboard:view_super_admin (correct)');
    }

    // 5. Check role directly
    console.log('\n🔍 Direct Role Permission Check:');
    const tenantAdminRole = await prisma.role.findFirst({
      where: { slug: 'tenant_admin' },
      include: {
        rolePermissions: {
          where: {
            permission: {
              OR: [
                { resource: 'tenant_management', action: 'update_settings' },
                { resource: 'dashboard', action: 'view_admin' },
                { resource: 'dashboard', action: 'view_super_admin' }
              ]
            }
          },
          include: {
            permission: true
          }
        }
      }
    });

    if (tenantAdminRole) {
      console.log('   Role: Tenant Administrator');
      tenantAdminRole.rolePermissions.forEach(rp => {
        const icon = rp.permission.resource === 'dashboard' && rp.permission.action === 'view_super_admin' ? '⚠️ ' : '✅';
        console.log(`   ${icon} ${rp.permission.resource}:${rp.permission.action}`);
      });
    }

    // 6. Summary
    console.log('\n' + '='.repeat(60));
    console.log('\n📊 SUMMARY:\n');
    
    if (hasTenantSettings && hasDashboardViewAdmin && !hasSuperAdminDashboard) {
      console.log('✅ Database permissions are CORRECT!');
      console.log('\n💡 If still redirecting, try:');
      console.log('   1. Clear browser cache & localStorage');
      console.log('   2. Logout completely');
      console.log('   3. Close all browser tabs');
      console.log('   4. Login again');
      console.log('   5. Check browser console for errors');
    } else {
      console.log('❌ Database permissions are INCORRECT!');
      if (!hasTenantSettings) {
        console.log('   ❌ Missing: tenant_management:update_settings');
      }
      if (!hasDashboardViewAdmin) {
        console.log('   ❌ Missing: dashboard:view_admin');
      }
      if (hasSuperAdminDashboard) {
        console.log('   ⚠️  Should NOT have: dashboard:view_super_admin');
      }
      console.log('\n💡 Run: npx tsx scripts/fix-all-dashboard-permissions.ts');
    }

  } catch (error) {
    console.error('Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

debug();

