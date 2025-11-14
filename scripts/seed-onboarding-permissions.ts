/**
 * Seed Onboarding Permissions
 * 
 * Adds onboarding-specific permissions to the RBAC system
 */

import { prisma } from '@/lib/db';
import { logger } from '@/lib/logger';

const onboardingPermissions = [
  // Basic onboarding permissions
  { resource: 'onboarding', action: 'view', description: 'View onboarding dashboard' },
  { resource: 'onboarding', action: 'complete', description: 'Complete onboarding steps' },
  { resource: 'onboarding', action: 'skip', description: 'Skip onboarding steps' },
  
  // Analytics permissions
  { resource: 'onboarding:analytics', action: 'view', description: 'View onboarding analytics' },
  { resource: 'onboarding:analytics', action: 'export', description: 'Export onboarding analytics' },
  
  // Monitoring permissions
  { resource: 'onboarding:monitoring', action: 'view', description: 'View onboarding monitoring' },
  { resource: 'onboarding:monitoring', action: 'manage', description: 'Manage onboarding monitoring' },
  
  // Checklist permissions
  { resource: 'onboarding:checklist', action: 'view', description: 'View interactive checklist' },
  { resource: 'onboarding:checklist', action: 'complete', description: 'Complete checklist items' },
  { resource: 'onboarding:checklist', action: 'manage', description: 'Manage checklist items' },
  
  // A/B Testing permissions
  { resource: 'onboarding:ab-testing', action: 'view', description: 'View A/B testing dashboard' },
  { resource: 'onboarding:ab-testing', action: 'create', description: 'Create A/B tests' },
  { resource: 'onboarding:ab-testing', action: 'manage', description: 'Manage A/B tests' },
  
  // Predictive Analytics permissions
  { resource: 'onboarding:predictive', action: 'view', description: 'View predictive analytics' },
  { resource: 'onboarding:predictive', action: 'manage', description: 'Manage predictive models' },
  
  // Smart Flow permissions
  { resource: 'onboarding:smart-flow', action: 'view', description: 'View smart onboarding flow' },
  { resource: 'onboarding:smart-flow', action: 'customize', description: 'Customize smart flow' },
  
  // Advanced Tour permissions
  { resource: 'onboarding:tours', action: 'view', description: 'View advanced tours' },
  { resource: 'onboarding:tours', action: 'create', description: 'Create advanced tours' },
  { resource: 'onboarding:tours', action: 'manage', description: 'Manage advanced tours' },
  
  // Performance permissions
  { resource: 'onboarding:performance', action: 'view', description: 'View performance metrics' },
  { resource: 'onboarding:performance', action: 'optimize', description: 'Optimize performance' },
  
  // Mobile permissions
  { resource: 'onboarding:mobile', action: 'view', description: 'View mobile optimization' },
  { resource: 'onboarding:mobile', action: 'configure', description: 'Configure mobile settings' },
];

const rolePermissions = {
  super_admin: [
    'onboarding:*',
    'onboarding:analytics:*',
    'onboarding:monitoring:*',
    'onboarding:checklist:*',
    'onboarding:ab-testing:*',
    'onboarding:predictive:*',
    'onboarding:smart-flow:*',
    'onboarding:tours:*',
    'onboarding:performance:*',
    'onboarding:mobile:*'
  ],
  tenant_admin: [
    'onboarding:view',
    'onboarding:analytics:view',
    'onboarding:monitoring:view',
    'onboarding:checklist:view',
    'onboarding:checklist:complete',
    'onboarding:ab-testing:view',
    'onboarding:predictive:view',
    'onboarding:smart-flow:view',
    'onboarding:tours:view',
    'onboarding:performance:view',
    'onboarding:mobile:view'
  ],
  organization_manager: [
    'onboarding:view',
    'onboarding:complete',
    'onboarding:skip',
    'onboarding:analytics:view',
    'onboarding:checklist:view',
    'onboarding:checklist:complete',
    'onboarding:smart-flow:view',
    'onboarding:tours:view'
  ],
  member: [
    'onboarding:view',
    'onboarding:complete',
    'onboarding:skip',
    'onboarding:checklist:view',
    'onboarding:checklist:complete',
    'onboarding:smart-flow:view',
    'onboarding:tours:view'
  ],
  viewer: [
    'onboarding:view',
    'onboarding:checklist:view',
    'onboarding:tours:view'
  ],
  guest: [
    'onboarding:view'
  ]
};

async function seedOnboardingPermissions() {
  try {
    logger.info('Starting onboarding permissions seeding...');

    // Create permissions
    for (const perm of onboardingPermissions) {
      try {
        await prisma.permission.create({
          data: {
            name: `${perm.resource}:${perm.action}`,
            resource: perm.resource,
            action: perm.action,
            description: perm.description,
            isActive: true,
            isSystem: true
          }
        });
      } catch (error) {
        // Permission might already exist, skip
        logger.info(`Permission ${perm.resource}:${perm.action} already exists, skipping`);
      }
    }

    logger.info(`Created ${onboardingPermissions.length} onboarding permissions`);

    // Assign permissions to roles
    for (const [roleSlug, permissions] of Object.entries(rolePermissions)) {
      const role = await prisma.role.findFirst({
        where: { slug: roleSlug }
      });

      if (role) {
        for (const permission of permissions) {
          const [resource, action] = permission.split(':');
          
          const perm = await prisma.permission.findFirst({
            where: {
              resource: resource,
              action: action || '*'
            }
          });

          if (perm) {
            await prisma.rolePermission.upsert({
              where: {
                roleId_permissionId: {
                  roleId: role.id,
                  permissionId: perm.id
                }
              },
              update: {},
              create: {
                roleId: role.id,
                permissionId: perm.id
              }
            });
          }
        }
      }
    }

    logger.info('Onboarding permissions seeding completed successfully!');
  } catch (error) {
    logger.error('Failed to seed onboarding permissions', error);
    throw error;
  }
}

// Run if called directly
if (require.main === module) {
  seedOnboardingPermissions()
    .then(() => {
      logger.info('Onboarding permissions seeding completed');
      process.exit(0);
    })
    .catch((error) => {
      logger.error('Onboarding permissions seeding failed', error);
      process.exit(1);
    });
}

export { seedOnboardingPermissions };
