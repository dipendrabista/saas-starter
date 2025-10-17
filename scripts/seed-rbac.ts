/**
 * Seed RBAC System
 * 
 * Creates default roles and permissions in the database
 * Compatible with current schema.prisma
 * 
 * Run: npx tsx scripts/seed-rbac.ts
 */

import { PrismaClient } from '@prisma/client';
import {
  DEFAULT_ROLES,
  DEFAULT_PERMISSIONS,
  DEFAULT_ROLE_PERMISSIONS,
} from '../lib/rbac/constants';

const prisma = new PrismaClient();

async function seedRBAC() {
  console.log('🚀 Starting RBAC Seed...\n');

  try {
    await prisma.$connect();
    console.log('✅ Database connected\n');

    // ===== SEED PERMISSIONS =====
    console.log('📝 Seeding Permissions...\n');

    const permissionMap = new Map<string, string>(); // key -> id

    for (const [key, permissionData] of Object.entries(DEFAULT_PERMISSIONS)) {
      try {
        // Check if permission exists (using current schema unique constraint)
        const existing = await prisma.permission.findFirst({
          where: {
            resource: permissionData.resource,
            action: permissionData.action,
            projectId: null,
            tenantId: null,
          },
        });

        if (existing) {
          console.log(`   ⏭️  Permission exists: ${permissionData.name}`);
          permissionMap.set(key, existing.id);
          continue;
        }

        // Create permission (only fields that exist in current schema)
        const permission = await prisma.permission.create({
          data: {
            name: permissionData.name,
            description: permissionData.description || `${permissionData.action} ${permissionData.resource}`,
            resource: permissionData.resource,
            action: permissionData.action,
            isSystem: true,
            isActive: true,
            tenantId: null, // System-level permissions
            projectId: null,
            // Note: scope, displayName, category, etc. not in current schema
            // They are in schema-rbac-enhanced.prisma
          },
        });

        permissionMap.set(key, permission.id);
        console.log(`   ✅ Created permission: ${permissionData.name}`);
      } catch (error: any) {
        console.error(
          `   ❌ Error creating permission ${permissionData.name}:`,
          error.message
        );
      }
    }

    console.log(`\n✅ Total permissions: ${permissionMap.size}\n`);

    // ===== SEED ROLES =====
    console.log('👥 Seeding Roles...\n');

    const roleMap = new Map<string, string>(); // slug -> id

    for (const [key, roleData] of Object.entries(DEFAULT_ROLES)) {
      try {
        // Check if role exists
        const existing = await prisma.role.findFirst({
          where: {
            slug: roleData.slug,
            projectId: null,
            organizationId: null,
            tenantId: null,
          },
        });

        if (existing) {
          console.log(`   ⏭️  Role exists: ${roleData.name}`);
          roleMap.set(key, existing.id);
          continue;
        }

        // Create role (only fields that exist in current schema)
        const role = await prisma.role.create({
          data: {
            name: roleData.name,
            description: roleData.description,
            slug: roleData.slug,
            isSystem: roleData.isSystem || false,
            isActive: true,
            tenantId: null, // System-level roles
            organizationId: null,
            projectId: null,
            // Note: level, color, icon, isDefault not in current schema
            // They are in schema-rbac-enhanced.prisma
          },
        });

        roleMap.set(key, role.id);
        console.log(`   ✅ Created role: ${roleData.name} (${roleData.slug})`);
      } catch (error: any) {
        console.error(
          `   ❌ Error creating role ${roleData.name}:`,
          error.message
        );
      }
    }

    console.log(`\n✅ Total roles: ${roleMap.size}\n`);

    // ===== ASSIGN PERMISSIONS TO ROLES =====
    console.log('🔗 Assigning Permissions to Roles...\n');

    for (const [roleKey, permissionKeys] of Object.entries(
      DEFAULT_ROLE_PERMISSIONS
    )) {
      const roleId = roleMap.get(roleKey);
      if (!roleId) {
        console.log(`   ⏭️  Role not found: ${roleKey}`);
        continue;
      }

      const roleName =
        DEFAULT_ROLES[roleKey as keyof typeof DEFAULT_ROLES].name;
      console.log(`   🔗 Assigning permissions to: ${roleName}`);

      let assignedCount = 0;
      let skippedCount = 0;

      for (const permKey of permissionKeys) {
        const permissionId = permissionMap.get(permKey);
        if (!permissionId) {
          console.log(`      ⚠️  Permission not found: ${permKey}`);
          continue;
        }

        try {
          // Check if already assigned
          const existing = await prisma.rolePermission.findUnique({
            where: {
              roleId_permissionId: {
                roleId,
                permissionId,
              },
            },
          });

          if (existing) {
            // Update to active if it was inactive
            if (!existing.isActive) {
              await prisma.rolePermission.update({
                where: { id: existing.id },
                data: { isActive: true },
              });
              assignedCount++;
              console.log(
                `      ✅ Reactivated: ${
                  DEFAULT_PERMISSIONS[permKey as keyof typeof DEFAULT_PERMISSIONS].name
                }`
              );
            } else {
              skippedCount++;
            }
            continue;
          }

          // Create assignment
          await prisma.rolePermission.create({
            data: {
              roleId,
              permissionId,
              isActive: true,
              grantedAt: new Date(),
            },
          });

          assignedCount++;
        } catch (error: any) {
          console.error(
            `      ❌ Error assigning permission ${permKey}:`,
            error.message
          );
        }
      }

      console.log(
        `      ✅ Assigned: ${assignedCount}, Skipped: ${skippedCount}\n`
      );
    }

    // ===== SUMMARY =====
    console.log('\n📊 Seed Summary:\n');

    const totalPermissions = await prisma.permission.count({
      where: { isActive: true, isSystem: true },
    });
    const totalRoles = await prisma.role.count({
      where: { isActive: true, isSystem: true },
    });
    const totalRolePermissions = await prisma.rolePermission.count({
      where: { isActive: true },
    });

    console.log(`   Total System Permissions: ${totalPermissions}`);
    console.log(`   Total System Roles: ${totalRoles}`);
    console.log(`   Total Role-Permission Assignments: ${totalRolePermissions}\n`);

    // Role breakdown
    console.log('📋 Role Breakdown:\n');
    
    for (const [key, roleData] of Object.entries(DEFAULT_ROLES)) {
      const roleId = roleMap.get(key);
      if (!roleId) continue;

      const permCount = await prisma.rolePermission.count({
        where: {
          roleId,
          isActive: true,
        },
      });

      console.log(
        `   ${roleData.icon || '👤'} ${roleData.name}: ${permCount} permissions`
      );
    }

    console.log('\n✨ RBAC Seed Complete!\n');
    console.log('💡 Note: Enhanced schema fields (level, color, etc.) not seeded');
    console.log('   To use enhanced features, migrate to schema-rbac-enhanced.prisma\n');
  } catch (error) {
    console.error('❌ Seed failed:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
    console.log('👋 Database disconnected\n');
  }
}

// Run seed
seedRBAC()
  .then(() => {
    console.log('✅ Seed script completed successfully');
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ Seed script failed:', error);
    process.exit(1);
  });
