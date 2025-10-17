/**
 * Seed Missing Permissions Script
 * 
 * Adds missing permissions that are referenced in roles but not in database
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Missing permissions identified from sync
const MISSING_PERMISSIONS = [
  // Project Management
  {
    resource: 'project',
    action: 'create',
    description: 'Create new projects',
    category: 'Project',
    scope: 'tenant',
  },
  {
    resource: 'project',
    action: 'read',
    description: 'View projects',
    category: 'Project',
    scope: 'tenant',
  },
  {
    resource: 'project',
    action: 'update',
    description: 'Update projects',
    category: 'Project',
    scope: 'tenant',
  },
  {
    resource: 'project',
    action: 'delete',
    description: 'Delete projects',
    category: 'Project',
    scope: 'tenant',
  },
  
  // File Management
  {
    resource: 'file',
    action: 'create',
    description: 'Upload files',
    category: 'File',
    scope: 'tenant',
  },
  {
    resource: 'file',
    action: 'read',
    description: 'View/download files',
    category: 'File',
    scope: 'tenant',
  },
  {
    resource: 'file',
    action: 'update',
    description: 'Update files',
    category: 'File',
    scope: 'tenant',
  },
  {
    resource: 'file',
    action: 'delete',
    description: 'Delete files',
    category: 'File',
    scope: 'tenant',
  },
  
  // Team Management
  {
    resource: 'team',
    action: 'create',
    description: 'Create teams',
    category: 'Team',
    scope: 'organization',
  },
  {
    resource: 'team',
    action: 'read',
    description: 'View teams',
    category: 'Team',
    scope: 'organization',
  },
  {
    resource: 'team',
    action: 'update',
    description: 'Update teams',
    category: 'Team',
    scope: 'organization',
  },
  {
    resource: 'team',
    action: 'delete',
    description: 'Delete teams',
    category: 'Team',
    scope: 'organization',
  },
  
  // Analytics
  {
    resource: 'analytics',
    action: 'read',
    description: 'View analytics dashboards',
    category: 'Analytics',
    scope: 'tenant',
  },
  
  // Settings
  {
    resource: 'settings',
    action: 'read',
    description: 'View settings',
    category: 'Settings',
    scope: 'tenant',
  },
  {
    resource: 'settings',
    action: 'update',
    description: 'Update settings',
    category: 'Settings',
    scope: 'tenant',
  },
  
  // User Management (missing ones)
  {
    resource: 'user',
    action: 'read',
    description: 'View users',
    category: 'User',
    scope: 'tenant',
  },
  {
    resource: 'user',
    action: 'create',
    description: 'Create new users',
    category: 'User',
    scope: 'tenant',
  },
  {
    resource: 'user',
    action: 'update',
    description: 'Update users',
    category: 'User',
    scope: 'tenant',
  },
  {
    resource: 'user',
    action: 'delete',
    description: 'Delete users',
    category: 'User',
    scope: 'tenant',
  },
  
  // Role Management (missing ones)
  {
    resource: 'role',
    action: 'create',
    description: 'Create roles',
    category: 'Role',
    scope: 'tenant',
  },
  {
    resource: 'role',
    action: 'read',
    description: 'View roles',
    category: 'Role',
    scope: 'tenant',
  },
  {
    resource: 'role',
    action: 'update',
    description: 'Update roles',
    category: 'Role',
    scope: 'tenant',
  },
  {
    resource: 'role',
    action: 'delete',
    description: 'Delete roles',
    category: 'Role',
    scope: 'tenant',
  },
  
  // Organization Management (missing ones)
  {
    resource: 'organization',
    action: 'create',
    description: 'Create organizations',
    category: 'Organization',
    scope: 'tenant',
  },
  {
    resource: 'organization',
    action: 'update',
    description: 'Update organizations',
    category: 'Organization',
    scope: 'tenant',
  },
  {
    resource: 'organization',
    action: 'delete',
    description: 'Delete organizations',
    category: 'Organization',
    scope: 'tenant',
  },
  
  // Billing
  {
    resource: 'billing',
    action: 'update',
    description: 'Update billing information',
    category: 'Billing',
    scope: 'tenant',
  },
  
  // Audit
  {
    resource: 'audit',
    action: 'read',
    description: 'View audit logs',
    category: 'Audit',
    scope: 'tenant',
  },
];

// Helper function to format permission name
function formatPermissionName(resource: string, action: string): string {
  const resourceName = resource
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');

  const actionName = action
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');

  return `${resourceName}: ${actionName}`;
}

async function seedMissingPermissions() {
  console.log('🌱 Starting missing permissions seed...\n');

  try {
    let created = 0;
    let skipped = 0;

    for (const permData of MISSING_PERMISSIONS) {
      const permissionKey = `${permData.resource}:${permData.action}`;
      const permissionName = formatPermissionName(
        permData.resource,
        permData.action
      );

      // Check if permission already exists
      const existing = await prisma.permission.findFirst({
        where: {
          resource: permData.resource,
          action: permData.action,
          tenantId: null,
          projectId: null,
        },
      });

      if (existing) {
        skipped++;
        continue;
      }

      // Create new permission
      await prisma.permission.create({
        data: {
          name: permissionName,
          resource: permData.resource,
          action: permData.action,
          description: permData.description,
          isSystem: true,
          tenantId: null,
          projectId: null,
        },
      });

      created++;
      console.log(`  ✓ Created: ${permissionKey}`);
    }

    console.log('\n✅ Missing permissions seed completed!');
    console.log(`   Created: ${created}`);
    console.log(`   Skipped: ${skipped}`);
    console.log(`   Total: ${MISSING_PERMISSIONS.length}\n`);
  } catch (error) {
    console.error('❌ Error seeding missing permissions:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Run the seed
seedMissingPermissions()
  .then(() => {
    console.log('✨ Done! Now run: npx tsx scripts/sync-role-permissions.ts');
    process.exit(0);
  })
  .catch((error) => {
    console.error('💥 Seed failed:', error);
    process.exit(1);
  });

