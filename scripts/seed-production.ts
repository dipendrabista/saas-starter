/**
 * Production Seed Script
 *
 * Creates demo tenants, users, and data for production-ready SaaS application.
 * This script sets up a complete multitenant environment with realistic data.
 */

import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

// Demo tenants data
const demoTenants = [
  {
    name: 'Acme Corporation',
    slug: 'acme-corp',
    subdomain: 'acme',
    domain: 'acme.yourapp.com',
    subscription: 'PRO',
    settings: {
      logo: '/logos/acme.png',
      primaryColor: '#3b82f6',
      secondaryColor: '#1e40af',
      features: {
        userManagement: true,
        fileUpload: true,
        analytics: true,
        apiAccess: true,
      },
      limits: {
        maxUsers: 50,
        maxStorage: 100, // GB
        maxApiCalls: 10000,
      },
    },
  },
  {
    name: 'TechStart Inc',
    slug: 'techstart',
    subdomain: 'techstart',
    domain: 'techstart.yourapp.com',
    subscription: 'ENTERPRISE',
    settings: {
      logo: '/logos/techstart.png',
      primaryColor: '#059669',
      secondaryColor: '#047857',
      features: {
        userManagement: true,
        fileUpload: true,
        analytics: true,
        apiAccess: true,
      },
      limits: {
        maxUsers: 200,
        maxStorage: 500, // GB
        maxApiCalls: 50000,
      },
    },
  },
  {
    name: 'Small Business Co',
    slug: 'small-business',
    subdomain: 'smallbiz',
    domain: 'smallbiz.yourapp.com',
    subscription: 'FREE',
    settings: {
      logo: '/logos/smallbiz.png',
      primaryColor: '#7c3aed',
      secondaryColor: '#5b21b6',
      features: {
        userManagement: true,
        fileUpload: false,
        analytics: false,
        apiAccess: false,
      },
      limits: {
        maxUsers: 5,
        maxStorage: 1, // GB
        maxApiCalls: 100,
      },
    },
  },
];

// Demo users data
const demoUsers = [
  // Acme Corporation users
  {
    name: 'John Smith',
    email: 'john.smith@acme.com',
    role: 'tenant_admin',
    tenantSlug: 'acme-corp',
    password: 'password123',
  },
  {
    name: 'Sarah Johnson',
    email: 'sarah.johnson@acme.com',
    role: 'organization_manager',
    tenantSlug: 'acme-corp',
    password: 'password123',
  },
  {
    name: 'Mike Wilson',
    email: 'mike.wilson@acme.com',
    role: 'member',
    tenantSlug: 'acme-corp',
    password: 'password123',
  },
  // TechStart Inc users
  {
    name: 'Alice Brown',
    email: 'alice.brown@techstart.com',
    role: 'tenant_admin',
    tenantSlug: 'techstart',
    password: 'password123',
  },
  {
    name: 'Bob Davis',
    email: 'bob.davis@techstart.com',
    role: 'organization_manager',
    tenantSlug: 'techstart',
    password: 'password123',
  },
  {
    name: 'Carol Miller',
    email: 'carol.miller@techstart.com',
    role: 'member',
    tenantSlug: 'techstart',
    password: 'password123',
  },
  // Small Business Co users
  {
    name: 'David Garcia',
    email: 'david.garcia@smallbiz.com',
    role: 'tenant_admin',
    tenantSlug: 'small-business',
    password: 'password123',
  },
  {
    name: 'Emma Rodriguez',
    email: 'emma.rodriguez@smallbiz.com',
    role: 'member',
    tenantSlug: 'small-business',
    password: 'password123',
  },
];

// Super admin user
const superAdmin = {
  name: 'Super Admin',
  email: 'admin@yourapp.com',
  role: 'super_admin',
  password: 'admin123',
};

// Demo plans
const demoPlans = [
  {
    name: 'Free',
    description: 'Perfect for getting started',
    price: 0,
    currency: 'USD',
    interval: 'month',
    features: JSON.stringify({
      maxUsers: 5,
      maxStorage: 1,
      maxApiCalls: 100,
      features: ['Basic Dashboard', 'User Management', 'Email Support'],
    }),
    maxUsers: 5,
    maxStorage: 1,
    isActive: true,
    isPopular: false,
    sortOrder: 1,
  },
  {
    name: 'Pro',
    description: 'For growing teams',
    price: 29,
    currency: 'USD',
    interval: 'month',
    features: JSON.stringify({
      maxUsers: 50,
      maxStorage: 100,
      maxApiCalls: 10000,
      features: [
        'Advanced Dashboard',
        'User Management',
        'File Upload',
        'Analytics',
        'Priority Support',
      ],
    }),
    maxUsers: 50,
    maxStorage: 100,
    isActive: true,
    isPopular: true,
    sortOrder: 2,
  },
  {
    name: 'Enterprise',
    description: 'For large organizations',
    price: 99,
    currency: 'USD',
    interval: 'month',
    features: JSON.stringify({
      maxUsers: 200,
      maxStorage: 500,
      maxApiCalls: 50000,
      features: [
        'Advanced Dashboard',
        'User Management',
        'File Upload',
        'Analytics',
        'API Access',
        'Custom Domain',
        '24/7 Support',
      ],
    }),
    maxUsers: 200,
    maxStorage: 500,
    isActive: true,
    isPopular: false,
    sortOrder: 3,
  },
];

// Demo roles and permissions
const systemRoles = [
  {
    name: 'Super Admin',
    description: 'Full system access',
    slug: 'super-admin',
    isSystem: true,
    isActive: true,
  },
  {
    name: 'Admin',
    description: 'Tenant administrator',
    slug: 'admin',
    isSystem: true,
    isActive: true,
  },
  {
    name: 'Manager',
    description: 'Team manager',
    slug: 'manager',
    isSystem: true,
    isActive: true,
  },
  {
    name: 'User',
    description: 'Regular user',
    slug: 'user',
    isSystem: true,
    isActive: true,
  },
];

const systemPermissions = [
  // User management
  { name: 'Create User', resource: 'user', action: 'create', isSystem: true },
  { name: 'Read User', resource: 'user', action: 'read', isSystem: true },
  { name: 'Update User', resource: 'user', action: 'update', isSystem: true },
  { name: 'Delete User', resource: 'user', action: 'delete', isSystem: true },

  // Role management
  { name: 'Create Role', resource: 'role', action: 'create', isSystem: true },
  { name: 'Read Role', resource: 'role', action: 'read', isSystem: true },
  { name: 'Update Role', resource: 'role', action: 'update', isSystem: true },
  { name: 'Delete Role', resource: 'role', action: 'delete', isSystem: true },

  // Permission management
  {
    name: 'Create Permission',
    resource: 'permission',
    action: 'create',
    isSystem: true,
  },
  {
    name: 'Read Permission',
    resource: 'permission',
    action: 'read',
    isSystem: true,
  },
  {
    name: 'Update Permission',
    resource: 'permission',
    action: 'update',
    isSystem: true,
  },
  {
    name: 'Delete Permission',
    resource: 'permission',
    action: 'delete',
    isSystem: true,
  },

  // File management
  { name: 'Upload File', resource: 'file', action: 'create', isSystem: true },
  { name: 'Read File', resource: 'file', action: 'read', isSystem: true },
  { name: 'Update File', resource: 'file', action: 'update', isSystem: true },
  { name: 'Delete File', resource: 'file', action: 'delete', isSystem: true },

  // Billing management
  { name: 'Read Billing', resource: 'billing', action: 'read', isSystem: true },
  {
    name: 'Update Billing',
    resource: 'billing',
    action: 'update',
    isSystem: true,
  },

  // Analytics
  {
    name: 'Read Analytics',
    resource: 'analytics',
    action: 'read',
    isSystem: true,
  },
];

async function main() {
  console.log('🌱 Starting production seed...');

  try {
    // Clean existing data (optional - comment out if you want to keep existing data)
    console.log('🧹 Cleaning existing data...');
    await prisma.userInvitation.deleteMany();
    await prisma.userPermission.deleteMany();
    await prisma.rolePermission.deleteMany();
    await prisma.userRole.deleteMany();
    await prisma.permission.deleteMany();
    await prisma.role.deleteMany();
    await prisma.subscription.deleteMany();
    await prisma.user.deleteMany();
    await prisma.tenant.deleteMany();
    await prisma.plan.deleteMany();

    // Create demo plans
    console.log('📋 Creating demo plans...');
    for (const plan of demoPlans) {
      await prisma.plan.create({ data: plan });
    }

    // Create system roles
    console.log('👥 Creating system roles...');
    const createdRoles = [];
    for (const role of systemRoles) {
      const createdRole = await prisma.role.create({ data: role });
      createdRoles.push(createdRole);
    }

    // Create system permissions
    console.log('🔐 Creating system permissions...');
    const createdPermissions = [];
    for (const permission of systemPermissions) {
      const createdPermission = await prisma.permission.create({
        data: permission,
      });
      createdPermissions.push(createdPermission);
    }

    // Create demo tenants
    console.log('🏢 Creating demo tenants...');
    const createdTenants = [];
    for (const tenantData of demoTenants) {
      const { settings, ...tenantInfo } = tenantData;
      const tenant = await prisma.tenant.create({
        data: {
          ...tenantInfo,
          settings: JSON.stringify(settings),
        },
      });
      createdTenants.push(tenant);
    }

    // Create super admin user
    console.log('👑 Creating super admin...');
    const hashedSuperAdminPassword = await bcrypt.hash(superAdmin.password, 12);
    const superAdminUser = await prisma.user.create({
      data: {
        name: superAdmin.name,
        email: superAdmin.email,
        password: hashedSuperAdminPassword,
        role: superAdmin.role,
        isActive: true,
        emailVerified: new Date(),
      },
    });

    // Assign super admin role
    const superAdminRole = createdRoles.find((r) => r.slug === 'super-admin');
    if (superAdminRole) {
      await prisma.userRole.create({
        data: {
          userId: superAdminUser.id,
          roleId: superAdminRole.id,
          assignedBy: superAdminUser.id,
        },
      });
    }

    // Create demo users
    console.log('👤 Creating demo users...');
    for (const userData of demoUsers) {
      const tenant = createdTenants.find((t) => t.slug === userData.tenantSlug);
      if (!tenant) continue;

      const hashedPassword = await bcrypt.hash(userData.password, 12);
      const user = await prisma.user.create({
        data: {
          name: userData.name,
          email: userData.email,
          password: hashedPassword,
          role: userData.role,
          tenantId: tenant.id,
          isActive: true,
          emailVerified: new Date(),
        },
      });

      // Assign appropriate role
      const role = createdRoles.find(
        (r) => r.slug === userData.role.toLowerCase()
      );
      if (role) {
        await prisma.userRole.create({
          data: {
            userId: user.id,
            roleId: role.id,
            assignedBy: superAdminUser.id,
          },
        });
      }

      // Create subscription for tenant
      const plan = await prisma.plan.findFirst({
        where: { name: tenant.subscription },
      });

      if (plan) {
        await prisma.subscription.create({
          data: {
            userId: user.id,
            tenantId: tenant.id,
            planId: plan.id,
            plan: plan.name,
            status: 'ACTIVE',
          },
        });
      }
    }

    // Create some demo files
    console.log('📁 Creating demo files...');
    for (const tenant of createdTenants) {
      const tenantUsers = await prisma.user.findMany({
        where: { tenantId: tenant.id },
        take: 2,
      });

      for (const user of tenantUsers) {
        await prisma.file.create({
          data: {
            name: `demo-file-${user.id}.pdf`,
            originalName: `Demo Document ${user.name}.pdf`,
            mimeType: 'application/pdf',
            size: 1024000, // 1MB
            url: `/files/demo-${user.id}.pdf`,
            userId: user.id,
            tenantId: tenant.id,
            isPublic: false,
          },
        });
      }
    }

    // Create some demo audit logs
    console.log('📊 Creating demo audit logs...');
    for (const tenant of createdTenants) {
      const tenantUsers = await prisma.user.findMany({
        where: { tenantId: tenant.id },
        take: 3,
      });

      for (const user of tenantUsers) {
        await prisma.auditLog.create({
          data: {
            userId: user.id,
            tenantId: tenant.id,
            action: 'LOGIN',
            resource: 'User',
            resourceId: user.id,
            details: JSON.stringify({ loginTime: new Date().toISOString() }),
            ipAddress: '127.0.0.1',
            userAgent: 'Mozilla/5.0 (Demo Browser)',
          },
        });
      }
    }

    // Create some demo notifications
    console.log('🔔 Creating demo notifications...');
    for (const tenant of createdTenants) {
      const tenantUsers = await prisma.user.findMany({
        where: { tenantId: tenant.id },
        take: 2,
      });

      for (const user of tenantUsers) {
        await prisma.notification.create({
          data: {
            userId: user.id,
            tenantId: tenant.id,
            title: 'Welcome to your new workspace!',
            message: `Welcome to ${tenant.name}! We're excited to have you on board.`,
            type: 'INFO',
            isRead: false,
          },
        });
      }
    }

    console.log('✅ Production seed completed successfully!');
    console.log('\n📋 Summary:');
    console.log(`- Created ${demoTenants.length} demo tenants`);
    console.log(
      `- Created ${demoUsers.length + 1} users (including super admin)`
    );
    console.log(`- Created ${demoPlans.length} subscription plans`);
    console.log(`- Created ${systemRoles.length} system roles`);
    console.log(`- Created ${systemPermissions.length} system permissions`);
    console.log('\n🔑 Login Credentials:');
    console.log('Super Admin: admin@yourapp.com / admin123');
    console.log('Demo Users: [email] / password123');
    console.log('\n🌐 Demo Tenants:');
    demoTenants.forEach((tenant) => {
      console.log(`- ${tenant.name}: ${tenant.subdomain}.yourapp.com`);
    });
  } catch (error) {
    console.error('❌ Error during seeding:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Run the seed function
main().catch((e) => {
  console.error(e);
  process.exit(1);
});
