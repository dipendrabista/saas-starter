/**
 * Seed RBAC Data - Role Templates & Permission Dependencies
 * 
 * This script populates the database with:
 * - Role Templates for quick role creation
 * - Permission Dependencies for auto-selection
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const ROLE_TEMPLATES = [
  {
    id: 'template_sales_rep',
    name: 'Sales Representative',
    description: 'Can manage leads, deals, and customer interactions',
    category: 'sales',
    permissions: JSON.stringify([
      'lead:read',
      'lead:create',
      'lead:update',
      'deal:read',
      'deal:create',
      'deal:update',
      'customer:read',
      'customer:update',
      'activity:create',
      'report:read',
    ]),
    isPublic: true,
    isActive: true,
  },
  {
    id: 'template_sales_manager',
    name: 'Sales Manager',
    description: 'Full sales team management with reporting',
    category: 'sales',
    permissions: JSON.stringify([
      'lead:read',
      'lead:create',
      'lead:update',
      'lead:delete',
      'deal:read',
      'deal:create',
      'deal:update',
      'deal:delete',
      'customer:read',
      'customer:create',
      'customer:update',
      'customer:delete',
      'team:read',
      'team:manage',
      'report:read',
      'report:create',
      'analytics:read',
    ]),
    isPublic: true,
    isActive: true,
  },
  {
    id: 'template_support_agent',
    name: 'Support Agent',
    description: 'Can handle customer tickets and inquiries',
    category: 'support',
    permissions: JSON.stringify([
      'ticket:read',
      'ticket:create',
      'ticket:update',
      'customer:read',
      'knowledge_base:read',
      'chat:read',
      'chat:respond',
    ]),
    isPublic: true,
    isActive: true,
  },
  {
    id: 'template_support_manager',
    name: 'Support Manager',
    description: 'Full support team management',
    category: 'support',
    permissions: JSON.stringify([
      'ticket:read',
      'ticket:create',
      'ticket:update',
      'ticket:delete',
      'ticket:assign',
      'customer:read',
      'customer:update',
      'knowledge_base:read',
      'knowledge_base:create',
      'knowledge_base:update',
      'team:read',
      'team:manage',
      'report:read',
      'sla:manage',
    ]),
    isPublic: true,
    isActive: true,
  },
  {
    id: 'template_accountant',
    name: 'Accountant',
    description: 'Can manage invoices and financial records',
    category: 'finance',
    permissions: JSON.stringify([
      'invoice:read',
      'invoice:create',
      'invoice:update',
      'payment:read',
      'payment:process',
      'expense:read',
      'expense:create',
      'report:read',
      'analytics:read',
    ]),
    isPublic: true,
    isActive: true,
  },
  {
    id: 'template_finance_manager',
    name: 'Finance Manager',
    description: 'Full financial management and reporting',
    category: 'finance',
    permissions: JSON.stringify([
      'invoice:read',
      'invoice:create',
      'invoice:update',
      'invoice:delete',
      'payment:read',
      'payment:process',
      'payment:refund',
      'expense:read',
      'expense:create',
      'expense:update',
      'expense:approve',
      'budget:read',
      'budget:manage',
      'report:read',
      'report:create',
      'analytics:read',
      'audit:read',
    ]),
    isPublic: true,
    isActive: true,
  },
  {
    id: 'template_project_manager',
    name: 'Project Manager',
    description: 'Can manage projects, tasks, and team members',
    category: 'operations',
    permissions: JSON.stringify([
      'project:read',
      'project:create',
      'project:update',
      'task:read',
      'task:create',
      'task:update',
      'task:assign',
      'team:read',
      'team:manage',
      'file:read',
      'file:upload',
      'report:read',
      'timeline:manage',
    ]),
    isPublic: true,
    isActive: true,
  },
  {
    id: 'template_operations_manager',
    name: 'Operations Manager',
    description: 'Full operations and team management',
    category: 'operations',
    permissions: JSON.stringify([
      'project:read',
      'project:create',
      'project:update',
      'project:delete',
      'task:read',
      'task:create',
      'task:update',
      'task:delete',
      'task:assign',
      'team:read',
      'team:manage',
      'user:read',
      'user:invite',
      'resource:manage',
      'workflow:manage',
      'report:read',
      'report:create',
      'analytics:read',
    ]),
    isPublic: true,
    isActive: true,
  },
  {
    id: 'template_content_creator',
    name: 'Content Creator',
    description: 'Can create and manage content',
    category: 'custom',
    permissions: JSON.stringify([
      'content:read',
      'content:create',
      'content:update',
      'media:read',
      'media:upload',
      'category:read',
      'tag:read',
      'draft:manage',
    ]),
    isPublic: true,
    isActive: true,
  },
  {
    id: 'template_content_manager',
    name: 'Content Manager',
    description: 'Full content management and publishing',
    category: 'custom',
    permissions: JSON.stringify([
      'content:read',
      'content:create',
      'content:update',
      'content:delete',
      'content:publish',
      'media:read',
      'media:upload',
      'media:delete',
      'category:read',
      'category:manage',
      'tag:read',
      'tag:manage',
      'workflow:manage',
      'team:read',
      'analytics:read',
    ]),
    isPublic: true,
    isActive: true,
  },
];

const PERMISSION_DEPENDENCIES = [
  // User management dependencies
  {
    permissionId: 'user:create',
    dependsOnId: 'user:read',
    isRequired: true,
    description: 'Must be able to read users before creating them',
  },
  {
    permissionId: 'user:update',
    dependsOnId: 'user:read',
    isRequired: true,
    description: 'Must be able to read users before updating them',
  },
  {
    permissionId: 'user:delete',
    dependsOnId: 'user:read',
    isRequired: true,
    description: 'Must be able to read users before deleting them',
  },
  
  // Role management dependencies
  {
    permissionId: 'role:create',
    dependsOnId: 'role:read',
    isRequired: true,
    description: 'Must be able to read roles before creating them',
  },
  {
    permissionId: 'role:update',
    dependsOnId: 'role:read',
    isRequired: true,
    description: 'Must be able to read roles before updating them',
  },
  {
    permissionId: 'role:delete',
    dependsOnId: 'role:read',
    isRequired: true,
    description: 'Must be able to read roles before deleting them',
  },
  {
    permissionId: 'role:assign',
    dependsOnId: 'role:read',
    isRequired: true,
    description: 'Must be able to read roles before assigning them',
  },
  {
    permissionId: 'role:assign',
    dependsOnId: 'user:read',
    isRequired: true,
    description: 'Must be able to read users to assign roles to them',
  },
  
  // Permission management dependencies
  {
    permissionId: 'permission:create',
    dependsOnId: 'permission:read',
    isRequired: true,
    description: 'Must be able to read permissions before creating them',
  },
  {
    permissionId: 'permission:update',
    dependsOnId: 'permission:read',
    isRequired: true,
    description: 'Must be able to read permissions before updating them',
  },
  {
    permissionId: 'permission:delete',
    dependsOnId: 'permission:read',
    isRequired: true,
    description: 'Must be able to read permissions before deleting them',
  },
  {
    permissionId: 'permission:assign',
    dependsOnId: 'permission:read',
    isRequired: true,
    description: 'Must be able to read permissions before assigning them',
  },
  {
    permissionId: 'permission:assign',
    dependsOnId: 'role:read',
    isRequired: true,
    description: 'Must be able to read roles to assign permissions to them',
  },
];

async function main() {
  console.log('🚀 Starting RBAC data seeding...\n');

  try {
    // Seed Role Templates
    console.log('📋 Seeding Role Templates...');
    for (const template of ROLE_TEMPLATES) {
      await prisma.roleTemplate.upsert({
        where: { id: template.id },
        update: template,
        create: template,
      });
      console.log(`  ✅ ${template.name}`);
    }
    console.log(`✅ Created ${ROLE_TEMPLATES.length} role templates\n`);

    // Seed Permission Dependencies
    console.log('🔗 Seeding Permission Dependencies...');
    for (const dep of PERMISSION_DEPENDENCIES) {
      const uniqueKey = `${dep.permissionId}_${dep.dependsOnId}`;
      await prisma.permissionDependency.upsert({
        where: {
          permissionId_dependsOnId: {
            permissionId: dep.permissionId,
            dependsOnId: dep.dependsOnId,
          },
        },
        update: {
          isRequired: dep.isRequired,
          description: dep.description,
        },
        create: dep,
      });
      console.log(`  ✅ ${dep.permissionId} → ${dep.dependsOnId}`);
    }
    console.log(`✅ Created ${PERMISSION_DEPENDENCIES.length} permission dependencies\n`);

    console.log('🎉 RBAC data seeding completed successfully!');
  } catch (error: any) {
    console.error('❌ Error seeding RBAC data:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });

