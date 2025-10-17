/**
 * Check Audit Permissions in Database
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function checkAuditPermissions() {
  console.log('🔍 Checking Audit Permissions in Database...\n');

  try {
    // Get all audit permissions
    const auditPermissions = await prisma.permission.findMany({
      where: {
        resource: 'audit',
      },
      orderBy: {
        action: 'asc',
      },
    });

    console.log(`📊 Found ${auditPermissions.length} audit permissions:\n`);

    auditPermissions.forEach((perm) => {
      console.log(`  ✓ ${perm.resource}:${perm.action}`);
      console.log(`    Name: ${perm.name}`);
      console.log(`    Description: ${perm.description}`);
      console.log(`    System: ${perm.isSystem}`);
      console.log('');
    });

    // Check which roles have audit permissions
    console.log('📋 Roles with Audit Permissions:\n');

    const roles = await prisma.role.findMany({
      where: {
        tenantId: null,
        projectId: null,
      },
      include: {
        rolePermissions: {
          where: {
            permission: {
              resource: 'audit',
            },
          },
          include: {
            permission: true,
          },
        },
      },
    });

    roles.forEach((role) => {
      if (role.rolePermissions.length > 0) {
        console.log(`  ${role.name} (${role.slug}):`);
        role.rolePermissions.forEach((rp) => {
          console.log(
            `    - ${rp.permission.resource}:${rp.permission.action}`
          );
        });
        console.log('');
      }
    });

    // Test permission check for a specific user
    console.log('🧪 Testing Permission Service:\n');

    // Find a tenant admin
    const tenantAdmin = await prisma.user.findFirst({
      where: {
        role: {
          in: ['tenant_admin', 'tenant_admin', 'tenant_admin', 'admin'],
        },
      },
    });

    if (tenantAdmin) {
      console.log(`  Testing with user: ${tenantAdmin.name} (${tenantAdmin.role})`);
      
      // Import permission service
      const { getUserPermissions } = await import('../lib/rbac/permission-service');
      const userPerms = await getUserPermissions(tenantAdmin.id);

      const auditPerms = userPerms.permissions.filter((p) =>
        p.startsWith('audit:')
      );
      console.log(`  Audit permissions: ${auditPerms.length}`);
      auditPerms.forEach((perm) => {
        console.log(`    ✓ ${perm}`);
      });
    } else {
      console.log('  ⚠️  No tenant admin found for testing');
    }
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkAuditPermissions()
  .then(() => {
    console.log('\n✨ Done!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('💥 Failed:', error);
    process.exit(1);
  });

