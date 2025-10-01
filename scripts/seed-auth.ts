/**
 * Auth Module Database Seeding Script
 *
 * Seeds the database with default roles, permissions, and project templates.
 * Copy this file to your new project for database seeding.
 */

import { PrismaClient } from '@prisma/client';
import { AUTH_CONFIG, DEFAULT_ROLES, DEFAULT_PERMISSIONS } from '../lib/auth/config';

const prisma = new PrismaClient();

async function seedAuthModule() {
  console.log('🌱 Seeding auth module...');

  try {
    // Create default project template
    const defaultProject = await prisma.project.upsert({
      where: { slug: 'default' },
      update: {},
      create: {
        name: 'Default Project',
        slug: 'default',
        description: 'Default project for the application',
        settings: {
          allowSelfRegistration: true,
          requireEmailVerification: false,
          defaultRole: 'user',
          features: ['auth', 'subscriptions', 'billing'],
          branding: {
            primaryColor: '#3b82f6',
            secondaryColor: '#1e40af'
          }
        },
        isActive: true
      }
    });

    console.log('✅ Created default project');

    // Create default permissions
    const permissions = [];
    for (const [key, permission] of Object.entries(DEFAULT_PERMISSIONS)) {
      const createdPermission = await prisma.permission.upsert({
        where: { 
          name_projectId: { 
            name: key, 
            projectId: defaultProject.id 
          } 
        },
        update: {},
        create: {
          name: key,
          resource: permission.resource,
          action: permission.action,
          description: `Default permission: ${key}`,
          isSystem: true,
          isActive: true,
          projectId: defaultProject.id
        }
      });
      permissions.push(createdPermission);
    }

    console.log(`✅ Created ${permissions.length} default permissions`);

    // Create default roles
    const roles = [];
    for (const [key, role] of Object.entries(DEFAULT_ROLES)) {
      const createdRole = await prisma.role.upsert({
        where: { 
          slug_projectId_organizationId: { 
            slug: key.toLowerCase(), 
            projectId: defaultProject.id,
            organizationId: null
          } 
        },
        update: {},
        create: {
          name: role.name,
          slug: key.toLowerCase(),
          description: role.description,
          isSystem: true,
          isActive: true,
          projectId: defaultProject.id
        }
      });

      // Assign permissions to role
      if (role.permissions.includes('*')) {
        // Admin role gets all permissions
        for (const permission of permissions) {
          await prisma.rolePermission.upsert({
            where: {
              roleId_permissionId: {
                roleId: createdRole.id,
                permissionId: permission.id
              }
            },
            update: {},
            create: {
              roleId: createdRole.id,
              permissionId: permission.id,
              isActive: true
            }
          });
        }
      } else {
        // User role gets specific permissions
        for (const permissionSlug of role.permissions) {
          const permission = permissions.find(p => p.name === permissionSlug);
          if (permission) {
            await prisma.rolePermission.upsert({
              where: {
                roleId_permissionId: {
                  roleId: createdRole.id,
                  permissionId: permission.id
                }
              },
              update: {},
              create: {
                roleId: createdRole.id,
                permissionId: permission.id,
                isActive: true
              }
            });
          }
        }
      }

      roles.push(createdRole);
    }

    console.log(`✅ Created ${roles.length} default roles`);

    // Create project templates
    const templates = [
      {
        name: 'SaaS Starter',
        description: 'Complete SaaS application with user management, subscriptions, and billing',
        category: 'SaaS',
        settings: {
          theme: 'default',
          features: ['auth', 'subscriptions', 'billing', 'analytics'],
          integrations: ['stripe', 'email'],
          security: { mfa: true, sso: false }
        },
        roles: {
          admin: { name: 'Administrator', permissions: ['*'] },
          user: { name: 'User', permissions: ['user:read:own', 'user:update:own'] }
        },
        permissions: {
          'user:read': { resource: 'user', action: 'read' },
          'user:write': { resource: 'user', action: 'write' },
          'subscription:read': { resource: 'subscription', action: 'read' },
          'subscription:write': { resource: 'subscription', action: 'write' }
        }
      },
      {
        name: 'Content Management',
        description: 'Content management system with role-based access control',
        category: 'CMS',
        settings: {
          theme: 'default',
          features: ['auth', 'content', 'media', 'seo'],
          integrations: ['storage', 'cdn'],
          security: { mfa: false, sso: true }
        },
        roles: {
          editor: { name: 'Editor', permissions: ['content:write'] },
          viewer: { name: 'Viewer', permissions: ['content:read'] }
        },
        permissions: {
          'content:read': { resource: 'content', action: 'read' },
          'content:write': { resource: 'content', action: 'write' },
          'media:upload': { resource: 'media', action: 'upload' }
        }
      }
    ];

    for (const template of templates) {
      await prisma.projectTemplate.upsert({
        where: { name: template.name },
        update: {},
        create: {
          name: template.name,
          description: template.description,
          category: template.category,
          settings: template.settings,
          roles: template.roles,
          permissions: template.permissions,
          isActive: true
        }
      });
    }

    console.log(`✅ Created ${templates.length} project templates`);

    console.log('🎉 Auth module seeding completed successfully!');

  } catch (error) {
    console.error('❌ Error seeding auth module:', error);
    throw error;
  }
}

// Run the seeding function
if (require.main === module) {
  seedAuthModule()
    .catch((error) => {
      console.error('Seeding failed:', error);
      process.exit(1);
    })
    .finally(async () => {
      await prisma.$disconnect();
    });
}

export { seedAuthModule };
