/**
 * Seed Organization Management Permissions Script
 * 
 * Adds comprehensive organization management permissions for RBAC
 * These permissions control the /organizations page and all org features
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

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

// Comprehensive Organization Management Permissions
const ORGANIZATION_PERMISSIONS = [
  // Core Organization Management
  {
    resource: 'organization',
    action: 'view_page',
    description: 'Access organizations page',
    category: 'Organization',
  },
  {
    resource: 'organization',
    action: 'view_list',
    description: 'View list of organizations',
    category: 'Organization',
  },
  {
    resource: 'organization',
    action: 'view_details',
    description: 'View organization details',
    category: 'Organization',
  },
  {
    resource: 'organization',
    action: 'view_own',
    description: 'View only own organization',
    category: 'Organization',
  },
  
  // CRUD Operations
  {
    resource: 'organization',
    action: 'create',
    description: 'Create new organizations',
    category: 'Organization',
  },
  {
    resource: 'organization',
    action: 'update',
    description: 'Update organization details',
    category: 'Organization',
  },
  {
    resource: 'organization',
    action: 'delete',
    description: 'Delete organizations',
    category: 'Organization',
  },
  
  // Organization Members
  {
    resource: 'organization',
    action: 'view_members',
    description: 'View organization members',
    category: 'Organization Members',
  },
  {
    resource: 'organization',
    action: 'invite_members',
    description: 'Invite members to organization',
    category: 'Organization Members',
  },
  {
    resource: 'organization',
    action: 'remove_members',
    description: 'Remove members from organization',
    category: 'Organization Members',
  },
  {
    resource: 'organization',
    action: 'update_member_roles',
    description: 'Update member roles in organization',
    category: 'Organization Members',
  },
  {
    resource: 'organization',
    action: 'view_member_activity',
    description: 'View member activity within organization',
    category: 'Organization Members',
  },
  
  // Organization Settings
  {
    resource: 'organization',
    action: 'update_settings',
    description: 'Update organization settings',
    category: 'Organization Settings',
  },
  {
    resource: 'organization',
    action: 'manage_integrations',
    description: 'Manage organization integrations',
    category: 'Organization Settings',
  },
  {
    resource: 'organization',
    action: 'configure_features',
    description: 'Configure organization features',
    category: 'Organization Settings',
  },
  {
    resource: 'organization',
    action: 'update_branding',
    description: 'Update organization branding/logo',
    category: 'Organization Settings',
  },
  
  // Organization Projects
  {
    resource: 'organization',
    action: 'view_projects',
    description: 'View organization projects',
    category: 'Organization Projects',
  },
  {
    resource: 'organization',
    action: 'create_projects',
    description: 'Create projects in organization',
    category: 'Organization Projects',
  },
  {
    resource: 'organization',
    action: 'manage_projects',
    description: 'Manage organization projects',
    category: 'Organization Projects',
  },
  {
    resource: 'organization',
    action: 'delete_projects',
    description: 'Delete projects from organization',
    category: 'Organization Projects',
  },
  
  // Organization Teams
  {
    resource: 'organization',
    action: 'view_teams',
    description: 'View organization teams',
    category: 'Organization Teams',
  },
  {
    resource: 'organization',
    action: 'create_teams',
    description: 'Create teams in organization',
    category: 'Organization Teams',
  },
  {
    resource: 'organization',
    action: 'manage_teams',
    description: 'Manage organization teams',
    category: 'Organization Teams',
  },
  {
    resource: 'organization',
    action: 'delete_teams',
    description: 'Delete teams from organization',
    category: 'Organization Teams',
  },
  
  // Organization Roles & Permissions
  {
    resource: 'organization',
    action: 'view_roles',
    description: 'View organization roles',
    category: 'Organization RBAC',
  },
  {
    resource: 'organization',
    action: 'create_roles',
    description: 'Create custom organization roles',
    category: 'Organization RBAC',
  },
  {
    resource: 'organization',
    action: 'manage_roles',
    description: 'Manage organization roles',
    category: 'Organization RBAC',
  },
  {
    resource: 'organization',
    action: 'assign_permissions',
    description: 'Assign permissions in organization',
    category: 'Organization RBAC',
  },
  
  // Organization Analytics & Reports
  {
    resource: 'organization',
    action: 'view_analytics',
    description: 'View organization analytics',
    category: 'Organization Analytics',
  },
  {
    resource: 'organization',
    action: 'view_reports',
    description: 'View organization reports',
    category: 'Organization Analytics',
  },
  {
    resource: 'organization',
    action: 'export_data',
    description: 'Export organization data',
    category: 'Organization Analytics',
  },
  {
    resource: 'organization',
    action: 'view_audit_logs',
    description: 'View organization audit logs',
    category: 'Organization Analytics',
  },
  
  // Organization Switch & Navigation
  {
    resource: 'organization',
    action: 'switch',
    description: 'Switch between organizations',
    category: 'Organization Navigation',
  },
  {
    resource: 'organization',
    action: 'leave',
    description: 'Leave organization',
    category: 'Organization Navigation',
  },
  
  // Organization Invitations
  {
    resource: 'organization',
    action: 'view_invitations',
    description: 'View pending invitations',
    category: 'Organization Invitations',
  },
  {
    resource: 'organization',
    action: 'send_invitations',
    description: 'Send organization invitations',
    category: 'Organization Invitations',
  },
  {
    resource: 'organization',
    action: 'revoke_invitations',
    description: 'Revoke pending invitations',
    category: 'Organization Invitations',
  },
  {
    resource: 'organization',
    action: 'resend_invitations',
    description: 'Resend invitations',
    category: 'Organization Invitations',
  },
  
  // Organization Billing (if applicable)
  {
    resource: 'organization',
    action: 'view_billing',
    description: 'View organization billing',
    category: 'Organization Billing',
  },
  {
    resource: 'organization',
    action: 'manage_billing',
    description: 'Manage organization billing',
    category: 'Organization Billing',
  },
  
  // Organization API & Integrations
  {
    resource: 'organization',
    action: 'view_api_keys',
    description: 'View organization API keys',
    category: 'Organization API',
  },
  {
    resource: 'organization',
    action: 'manage_api_keys',
    description: 'Manage organization API keys',
    category: 'Organization API',
  },
  {
    resource: 'organization',
    action: 'view_webhooks',
    description: 'View organization webhooks',
    category: 'Organization API',
  },
  {
    resource: 'organization',
    action: 'manage_webhooks',
    description: 'Manage organization webhooks',
    category: 'Organization API',
  },
  
  // Organization Archives
  {
    resource: 'organization',
    action: 'archive',
    description: 'Archive organization',
    category: 'Organization Status',
  },
  {
    resource: 'organization',
    action: 'unarchive',
    description: 'Unarchive organization',
    category: 'Organization Status',
  },
  {
    resource: 'organization',
    action: 'view_archived',
    description: 'View archived organizations',
    category: 'Organization Status',
  },
];

async function seedOrganizationPermissions() {
  console.log('🌱 Starting Organization permissions seed...\n');

  try {
    let created = 0;
    let updated = 0;
    let skipped = 0;

    for (const permData of ORGANIZATION_PERMISSIONS) {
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
        // Update if description changed
        if (
          existing.description !== permData.description ||
          existing.name !== permissionName
        ) {
          await prisma.permission.update({
            where: { id: existing.id },
            data: {
              name: permissionName,
              description: permData.description,
            },
          });
          updated++;
          console.log(`  ✓ Updated: ${permissionKey}`);
        } else {
          skipped++;
        }
      } else {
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
    }

    console.log('\n✅ Organization permissions seed completed!');
    console.log(`   Created: ${created}`);
    console.log(`   Updated: ${updated}`);
    console.log(`   Skipped: ${skipped}`);
    console.log(`   Total: ${ORGANIZATION_PERMISSIONS.length}\n`);

    // Now assign permissions to roles
    console.log('🔄 Assigning permissions to roles...\n');

    // Super Admin - All permissions
    const superAdminRole = await prisma.role.findFirst({
      where: { slug: 'super_admin', tenantId: null, projectId: null },
    });

    // Tenant Admin - Most permissions
    const tenantAdminRole = await prisma.role.findFirst({
      where: { slug: 'tenant_admin', tenantId: null, projectId: null },
    });

    // Organization Manager - Organization-specific permissions
    const orgManagerRole = await prisma.role.findFirst({
      where: { slug: 'organization_manager', tenantId: null, projectId: null },
    });

    // Member - Limited permissions
    const memberRole = await prisma.role.findFirst({
      where: { slug: 'member', tenantId: null, projectId: null },
    });

    let assigned = 0;

    // Assign to SUPER_ADMIN (all)
    if (superAdminRole) {
      for (const permData of ORGANIZATION_PERMISSIONS) {
        const permission = await prisma.permission.findFirst({
          where: {
            resource: permData.resource,
            action: permData.action,
            tenantId: null,
            projectId: null,
          },
        });

        if (permission) {
          const existing = await prisma.rolePermission.findFirst({
            where: {
              roleId: superAdminRole.id,
              permissionId: permission.id,
            },
          });

          if (!existing) {
            await prisma.rolePermission.create({
              data: {
                roleId: superAdminRole.id,
                permissionId: permission.id,
              },
            });
            assigned++;
          }
        }
      }
      console.log(`  ✓ SUPER_ADMIN: Assigned ${assigned} permissions`);
    }

    // Assign to TENANT_ADMIN (most permissions)
    if (tenantAdminRole) {
      assigned = 0;
      const tenantAdminPermissions = ORGANIZATION_PERMISSIONS.filter(
        (p) => !['impersonate', 'view_all'].includes(p.action)
      );

      for (const permData of tenantAdminPermissions) {
        const permission = await prisma.permission.findFirst({
          where: {
            resource: permData.resource,
            action: permData.action,
            tenantId: null,
            projectId: null,
          },
        });

        if (permission) {
          const existing = await prisma.rolePermission.findFirst({
            where: {
              roleId: tenantAdminRole.id,
              permissionId: permission.id,
            },
          });

          if (!existing) {
            await prisma.rolePermission.create({
              data: {
                roleId: tenantAdminRole.id,
                permissionId: permission.id,
              },
            });
            assigned++;
          }
        }
      }
      console.log(`  ✓ TENANT_ADMIN: Assigned ${assigned} permissions`);
    }

    // Assign to ORGANIZATION_MANAGER (organization-specific)
    if (orgManagerRole) {
      assigned = 0;
      const orgManagerPermissions = [
        'view_page',
        'view_list',
        'view_details',
        'view_own',
        'update',
        'view_members',
        'invite_members',
        'update_member_roles',
        'view_member_activity',
        'update_settings',
        'view_projects',
        'create_projects',
        'manage_projects',
        'view_teams',
        'create_teams',
        'manage_teams',
        'view_analytics',
        'view_reports',
        'switch',
        'view_invitations',
        'send_invitations',
        'revoke_invitations',
      ];

      for (const action of orgManagerPermissions) {
        const permission = await prisma.permission.findFirst({
          where: {
            resource: 'organization',
            action: action,
            tenantId: null,
            projectId: null,
          },
        });

        if (permission) {
          const existing = await prisma.rolePermission.findFirst({
            where: {
              roleId: orgManagerRole.id,
              permissionId: permission.id,
            },
          });

          if (!existing) {
            await prisma.rolePermission.create({
              data: {
                roleId: orgManagerRole.id,
                permissionId: permission.id,
              },
            });
            assigned++;
          }
        }
      }
      console.log(`  ✓ ORGANIZATION_MANAGER: Assigned ${assigned} permissions`);
    }

    // Assign to MEMBER (view only)
    if (memberRole) {
      assigned = 0;
      const memberPermissions = [
        'view_page',
        'view_own',
        'view_details',
        'view_members',
        'view_projects',
        'view_teams',
        'switch',
      ];

      for (const action of memberPermissions) {
        const permission = await prisma.permission.findFirst({
          where: {
            resource: 'organization',
            action: action,
            tenantId: null,
            projectId: null,
          },
        });

        if (permission) {
          const existing = await prisma.rolePermission.findFirst({
            where: {
              roleId: memberRole.id,
              permissionId: permission.id,
            },
          });

          if (!existing) {
            await prisma.rolePermission.create({
              data: {
                roleId: memberRole.id,
                permissionId: permission.id,
              },
            });
            assigned++;
          }
        }
      }
      console.log(`  ✓ MEMBER: Assigned ${assigned} permissions`);
    }

    console.log('');

    // Show summary by category
    const byCategory = ORGANIZATION_PERMISSIONS.reduce((acc, perm) => {
      acc[perm.category] = (acc[perm.category] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    console.log('📊 Organization Permissions by Category:\n');
    Object.entries(byCategory).forEach(([category, count]) => {
      console.log(`   ${category}: ${count} permissions`);
    });
    console.log('');

  } catch (error) {
    console.error('❌ Error seeding organization permissions:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Run the seed
seedOrganizationPermissions()
  .then(() => {
    console.log('✨ Done! Organizations page now has granular permission control.');
    process.exit(0);
  })
  .catch((error) => {
    console.error('💥 Seed failed:', error);
    process.exit(1);
  });

