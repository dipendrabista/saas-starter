/**
 * Database Seed Script
 *
 * Populates the database with initial data for development and testing.
 * Run with: npm run seed
 */

import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...');

  try {
    // Create default tenant
    const defaultTenant = await prisma.tenant.upsert({
      where: { slug: 'demo-tenant' },
      update: {},
      create: {
        name: 'Demo Tenant',
        slug: 'demo-tenant',
        subdomain: 'demo',
        domain: null,
        logo: null,
        subscription: 'PRO',
        isActive: true,
        trialEndsAt: null,
      },
    });

    console.log('✅ Created default tenant:', defaultTenant.name);

    // Create super admin tenant
    const superTenant = await prisma.tenant.upsert({
      where: { slug: 'super-admin' },
      update: {},
      create: {
        name: 'Super Admin Tenant',
        slug: 'super-admin',
        subdomain: 'super',
        domain: null,
        logo: null,
        subscription: 'ENTERPRISE',
        isActive: true,
        trialEndsAt: null,
      },
    });

    console.log('✅ Created super admin tenant:', superTenant.name);

    // Create tenant settings for default tenant
    const defaultTenantSettings = [
      {
        tenantId: defaultTenant.id,
        key: 'theme',
        value: 'light',
        type: 'STRING',
        category: 'UI',
      },
      {
        tenantId: defaultTenant.id,
        key: 'maxUsers',
        value: '100',
        type: 'NUMBER',
        category: 'LIMITS',
      },
      {
        tenantId: defaultTenant.id,
        key: 'maxStorage',
        value: '10',
        type: 'NUMBER',
        category: 'LIMITS',
      },
      {
        tenantId: defaultTenant.id,
        key: 'features',
        value: JSON.stringify(['user-management', 'billing']),
        type: 'JSON',
        category: 'FEATURES',
      },
    ];

    for (const setting of defaultTenantSettings) {
      await prisma.tenantSetting.upsert({
        where: {
          tenantId_key: {
            tenantId: setting.tenantId,
            key: setting.key,
          },
        },
        update: {
          value: setting.value,
          type: setting.type,
          category: setting.category,
        },
        create: setting,
      });
    }

    // Create tenant settings for super admin tenant
    const superTenantSettings = [
      {
        tenantId: superTenant.id,
        key: 'theme',
        value: 'light',
        type: 'STRING',
        category: 'UI',
      },
      {
        tenantId: superTenant.id,
        key: 'maxUsers',
        value: '1000',
        type: 'NUMBER',
        category: 'LIMITS',
      },
      {
        tenantId: superTenant.id,
        key: 'maxStorage',
        value: '100',
        type: 'NUMBER',
        category: 'LIMITS',
      },
      {
        tenantId: superTenant.id,
        key: 'features',
        value: JSON.stringify(['user-management', 'billing', 'super-admin']),
        type: 'JSON',
        category: 'FEATURES',
      },
    ];

    for (const setting of superTenantSettings) {
      await prisma.tenantSetting.upsert({
        where: {
          tenantId_key: {
            tenantId: setting.tenantId,
            key: setting.key,
          },
        },
        update: {
          value: setting.value,
          type: setting.type,
          category: setting.category,
        },
        create: setting,
      });
    }

    console.log('✅ Created tenant settings');

    // Create default project for the tenant
    const defaultProject = await prisma.project.upsert({
      where: { slug: 'default-project' },
      update: {},
      create: {
        name: 'Default Project',
        description: 'Default project for the tenant',
        slug: 'default-project',
        isActive: true,
        tenantId: defaultTenant.id,
      },
    });

    console.log('✅ Created default project:', defaultProject.name);

    // Create default organization for the tenant
    const defaultOrganization = await prisma.organization.upsert({
      where: { slug: 'default-organization' },
      update: {},
      create: {
        name: 'Default Organization',
        description: 'Default organization for the tenant',
        slug: 'default-organization',
        isActive: true,
        projectId: defaultProject.id,
        tenantId: defaultTenant.id,
      },
    });

    console.log('✅ Created default organization:', defaultOrganization.name);

    // Hash passwords
    const hashedPassword = await bcrypt.hash('password123', 12);
    const hashedDipenPassword = await bcrypt.hash('Dipen@455', 12);

    // Create test users
    const testUser = await prisma.user.upsert({
      where: { email: 'test@example.com' },
      update: {},
      create: {
        name: 'Test User',
        email: 'test@example.com',
        password: hashedPassword,
        role: 'member',
        isActive: true,
        emailVerified: new Date(),
        tenantId: defaultTenant.id,
      },
    });

    console.log('✅ Created test user:', testUser.email);

    const adminUser = await prisma.user.upsert({
      where: { email: 'admin@example.com' },
      update: {},
      create: {
        name: 'Admin User',
        email: 'admin@example.com',
        password: hashedPassword,
        role: 'tenant_admin',
        isActive: true,
        emailVerified: new Date(),
        tenantId: defaultTenant.id,
      },
    });

    console.log('✅ Created admin user:', adminUser.email);

    const dipenUser = await prisma.user.upsert({
      where: { email: 'punojbista55@gmail.com' },
      update: {},
      create: {
        name: 'Dipendra Bista',
        email: 'punojbista55@gmail.com',
        password: hashedDipenPassword,
        role: 'member',
        isActive: true,
        emailVerified: new Date(),
        tenantId: defaultTenant.id,
      },
    });

    console.log('✅ Created Dipendra user:', dipenUser.email);

    const superAdminUser = await prisma.user.upsert({
      where: { email: 'superadmin@example.com' },
      update: {},
      create: {
        name: 'Super Admin',
        email: 'superadmin@example.com',
        password: hashedPassword,
        role: 'super_admin',
        isActive: true,
        emailVerified: new Date(),
        tenantId: superTenant.id,
      },
    });

    console.log('✅ Created super admin user:', superAdminUser.email);

    // Create inactive user for testing
    const inactiveUser = await prisma.user.upsert({
      where: { email: 'inactive@example.com' },
      update: {},
      create: {
        name: 'Inactive User',
        email: 'inactive@example.com',
        password: hashedPassword,
        role: 'member',
        isActive: false,
        emailVerified: new Date(),
        tenantId: defaultTenant.id,
      },
    });

    console.log('✅ Created inactive user:', inactiveUser.email);

    // Create default roles
    const adminRole = await prisma.role.upsert({
      where: {
        slug_projectId_organizationId_tenantId: {
          slug: 'admin',
          projectId: defaultProject.id,
          organizationId: defaultOrganization.id,
          tenantId: defaultTenant.id,
        },
      },
      update: {},
      create: {
        name: 'Administrator',
        description: 'Full access to all features and settings',
        slug: 'admin',
        isSystem: true,
        isActive: true,
        projectId: defaultProject.id,
        organizationId: defaultOrganization.id,
        tenantId: defaultTenant.id,
      },
    });

    console.log('✅ Created admin role:', adminRole.name);

    const userRole = await prisma.role.upsert({
      where: {
        slug_projectId_organizationId_tenantId: {
          slug: 'user',
          projectId: defaultProject.id,
          organizationId: defaultOrganization.id,
          tenantId: defaultTenant.id,
        },
      },
      update: {},
      create: {
        name: 'User',
        description: 'Standard user with basic access',
        slug: 'user',
        isSystem: true,
        isActive: true,
        projectId: defaultProject.id,
        organizationId: defaultOrganization.id,
        tenantId: defaultTenant.id,
      },
    });

    console.log('✅ Created user role:', userRole.name);

    const moderatorRole = await prisma.role.upsert({
      where: {
        slug_projectId_organizationId_tenantId: {
          slug: 'moderator',
          projectId: defaultProject.id,
          organizationId: defaultOrganization.id,
          tenantId: defaultTenant.id,
        },
      },
      update: {},
      create: {
        name: 'Moderator',
        description: 'Limited administrative access',
        slug: 'moderator',
        isSystem: false,
        isActive: true,
        projectId: defaultProject.id,
        organizationId: defaultOrganization.id,
        tenantId: defaultTenant.id,
      },
    });

    console.log('✅ Created moderator role:', moderatorRole.name);

    // Create default permissions
    const permissions = [
      {
        name: 'user.create',
        description: 'Create new users',
        resource: 'user',
        action: 'create',
      },
      {
        name: 'user.read',
        description: 'View user information',
        resource: 'user',
        action: 'read',
      },
      {
        name: 'user.update',
        description: 'Update user information',
        resource: 'user',
        action: 'update',
      },
      {
        name: 'user.delete',
        description: 'Delete users',
        resource: 'user',
        action: 'delete',
      },
      {
        name: 'role.create',
        description: 'Create new roles',
        resource: 'role',
        action: 'create',
      },
      {
        name: 'role.read',
        description: 'View role information',
        resource: 'role',
        action: 'read',
      },
      {
        name: 'role.update',
        description: 'Update role information',
        resource: 'role',
        action: 'update',
      },
      {
        name: 'role.delete',
        description: 'Delete roles',
        resource: 'role',
        action: 'delete',
      },
      {
        name: 'tenant.read',
        description: 'View tenant information',
        resource: 'tenant',
        action: 'read',
      },
      {
        name: 'tenant.update',
        description: 'Update tenant settings',
        resource: 'tenant',
        action: 'update',
      },
      {
        name: 'billing.read',
        description: 'View billing information',
        resource: 'billing',
        action: 'read',
      },
      {
        name: 'billing.update',
        description: 'Update billing settings',
        resource: 'billing',
        action: 'update',
      },
    ];

    for (const perm of permissions) {
      await prisma.permission.upsert({
        where: {
          resource_action_projectId_tenantId: {
            resource: perm.resource,
            action: perm.action,
            projectId: defaultProject.id,
            tenantId: defaultTenant.id,
          },
        },
        update: {},
        create: {
          name: perm.name,
          description: perm.description,
          resource: perm.resource,
          action: perm.action,
          isActive: true,
          projectId: defaultProject.id,
          tenantId: defaultTenant.id,
        },
      });
    }

    console.log('✅ Created permissions');

    // Create UserRole relationships
    await prisma.userRole.upsert({
      where: {
        userId_roleId: {
          userId: adminUser.id,
          roleId: adminRole.id,
        },
      },
      update: {},
      create: {
        userId: adminUser.id,
        roleId: adminRole.id,
        isActive: true,
      },
    });

    await prisma.userRole.upsert({
      where: {
        userId_roleId: {
          userId: testUser.id,
          roleId: userRole.id,
        },
      },
      update: {},
      create: {
        userId: testUser.id,
        roleId: userRole.id,
        isActive: true,
      },
    });

    await prisma.userRole.upsert({
      where: {
        userId_roleId: {
          userId: dipenUser.id,
          roleId: adminRole.id,
        },
      },
      update: {},
      create: {
        userId: dipenUser.id,
        roleId: adminRole.id,
        isActive: true,
      },
    });

    await prisma.userRole.upsert({
      where: {
        userId_roleId: {
          userId: superAdminUser.id,
          roleId: adminRole.id,
        },
      },
      update: {},
      create: {
        userId: superAdminUser.id,
        roleId: adminRole.id,
        isActive: true,
      },
    });

    await prisma.userRole.upsert({
      where: {
        userId_roleId: {
          userId: inactiveUser.id,
          roleId: userRole.id,
        },
      },
      update: {},
      create: {
        userId: inactiveUser.id,
        roleId: userRole.id,
        isActive: true,
      },
    });

    console.log('✅ Created user role relationships');

    // Create RolePermission relationships for admin role
    const adminPermissions = await prisma.permission.findMany({
      where: {
        tenantId: defaultTenant.id,
        projectId: defaultProject.id,
      },
    });

    for (const permission of adminPermissions) {
      await prisma.rolePermission.upsert({
        where: {
          roleId_permissionId: {
            roleId: adminRole.id,
            permissionId: permission.id,
          },
        },
        update: {},
        create: {
          roleId: adminRole.id,
          permissionId: permission.id,
          isActive: true,
        },
      });
    }

    // Create RolePermission relationships for user role (limited permissions)
    const userPermissions = await prisma.permission.findMany({
      where: {
        tenantId: defaultTenant.id,
        projectId: defaultProject.id,
        OR: [{ action: 'read' }, { resource: 'profile' }],
      },
    });

    for (const permission of userPermissions) {
      await prisma.rolePermission.upsert({
        where: {
          roleId_permissionId: {
            roleId: userRole.id,
            permissionId: permission.id,
          },
        },
        update: {},
        create: {
          roleId: userRole.id,
          permissionId: permission.id,
          isActive: true,
        },
      });
    }

    console.log('✅ Created role permission relationships');

    // Create subscription for admin user (tenant-level subscription)
    await prisma.subscription.upsert({
      where: { userId: adminUser.id },
      update: {},
      create: {
        userId: adminUser.id,
        tenantId: defaultTenant.id,
        plan: 'PRO',
        status: 'ACTIVE',
        stripeCurrentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
        cancelAtPeriodEnd: false,
        trialEndsAt: null,
      },
    });

    console.log('✅ Created subscription for default tenant');

    console.log('🎉 Database seed completed successfully!');
    console.log('\n📋 Test Credentials:');
    console.log('Regular User: test@example.com / password123');
    console.log('Admin User: admin@example.com / password123');
    console.log('Dipendra: punojbista55@gmail.com / Dipen@455');
    console.log('Super Admin: superadmin@example.com / password123');
    console.log('Inactive User: inactive@example.com / password123');
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    throw error;
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
