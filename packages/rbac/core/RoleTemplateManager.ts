/**
 * Role Template Manager
 *
 * Pre-configured role templates for common use cases
 */

import { RoleTemplate } from '../types';
import React from 'react';

export class RoleTemplateManager {
  private templates: Map<string, RoleTemplate> = new Map();

  /**
   * Initialize with templates
   */
  initialize(templates: RoleTemplate[]) {
    templates.forEach((t) => {
      this.templates.set(t.id, t);
    });
  }

  /**
   * Get all templates
   */
  getAllTemplates(): RoleTemplate[] {
    return Array.from(this.templates.values());
  }

  /**
   * Get templates by category
   */
  getTemplatesByCategory(category: RoleTemplate['category']): RoleTemplate[] {
    return Array.from(this.templates.values()).filter(
      (t) => t.category === category
    );
  }

  /**
   * Get template by ID
   */
  getTemplate(id: string): RoleTemplate | undefined {
    return this.templates.get(id);
  }

  /**
   * Add custom template
   */
  addTemplate(template: RoleTemplate): void {
    this.templates.set(template.id, template);
  }

  /**
   * Create role from template
   */
  async createRoleFromTemplate(
    templateId: string,
    options: {
      roleName?: string;
      roleSlug?: string;
      tenantId?: string;
      prisma: unknown; // PrismaClient
      userId: string;
    }
  ): Promise<any> {
    const template = this.getTemplate(templateId);
    if (!template) {
      throw new Error(`Template ${templateId} not found`);
    }

    const { prisma, userId, tenantId } = options;
    const roleName = options.roleName || template.name;
    const roleSlug =
      options.roleSlug || template.name.toLowerCase().replace(/\s+/g, '_');

    // Create role
    const role = await prisma.role.create({
      data: {
        name: roleName,
        slug: roleSlug,
        description: template.description,
        isSystem: false,
        isActive: true,
        tenantId,
      },
    });

    // Get permissions by slug
    const permissions = await prisma.permission.findMany({
      where: {
        slug: { in: template.permissions },
        isActive: true,
      },
    });

    // Assign permissions to role
    if (permissions.length > 0) {
      await prisma.rolePermission.createMany({
        data: permissions.map((p) => ({
          roleId: role.id,
          permissionId: p.id,
          isActive: true,
          grantedBy: userId,
        })),
      });
    }

    return role;
  }
}

// Default role templates
export const DEFAULT_ROLE_TEMPLATES: RoleTemplate[] = [
  {
    id: 'template_sales_rep',
    name: 'Sales Representative',
    description: 'Can manage leads, deals, and customer interactions',
    category: 'sales',
    isPublic: true,
    permissions: [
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
    ],
  },
  {
    id: 'template_sales_manager',
    name: 'Sales Manager',
    description: 'Full sales team management with reporting',
    category: 'sales',
    isPublic: true,
    permissions: [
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
    ],
  },
  {
    id: 'template_support_agent',
    name: 'Support Agent',
    description: 'Can handle customer tickets and inquiries',
    category: 'support',
    isPublic: true,
    permissions: [
      'ticket:read',
      'ticket:create',
      'ticket:update',
      'customer:read',
      'knowledge_base:read',
      'chat:read',
      'chat:respond',
    ],
  },
  {
    id: 'template_support_manager',
    name: 'Support Manager',
    description: 'Full support team management',
    category: 'support',
    isPublic: true,
    permissions: [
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
    ],
  },
  {
    id: 'template_accountant',
    name: 'Accountant',
    description: 'Can manage invoices and financial records',
    category: 'finance',
    isPublic: true,
    permissions: [
      'invoice:read',
      'invoice:create',
      'invoice:update',
      'payment:read',
      'payment:process',
      'expense:read',
      'expense:create',
      'report:read',
      'analytics:read',
    ],
  },
  {
    id: 'template_finance_manager',
    name: 'Finance Manager',
    description: 'Full financial management and reporting',
    category: 'finance',
    isPublic: true,
    permissions: [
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
    ],
  },
  {
    id: 'template_project_manager',
    name: 'Project Manager',
    description: 'Can manage projects, tasks, and team members',
    category: 'operations',
    isPublic: true,
    permissions: [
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
    ],
  },
  {
    id: 'template_operations_manager',
    name: 'Operations Manager',
    description: 'Full operations and team management',
    category: 'operations',
    isPublic: true,
    permissions: [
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
    ],
  },
  {
    id: 'template_content_creator',
    name: 'Content Creator',
    description: 'Can create and manage content',
    category: 'custom',
    isPublic: true,
    permissions: [
      'content:read',
      'content:create',
      'content:update',
      'media:read',
      'media:upload',
      'category:read',
      'tag:read',
      'draft:manage',
    ],
  },
  {
    id: 'template_content_manager',
    name: 'Content Manager',
    description: 'Full content management and publishing',
    category: 'custom',
    isPublic: true,
    permissions: [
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
    ],
  },
];

// Singleton instance
let instance: RoleTemplateManager | null = null;

export function getRoleTemplateManager(): RoleTemplateManager {
  if (!instance) {
    instance = new RoleTemplateManager();
    // Don't auto-initialize with hardcoded data
    // Use loadFromDatabase() method to load templates dynamically
  }
  return instance;
}

/**
 * Load templates from database (to be called from API or components)
 * @param prisma PrismaClient instance
 * @param tenantId Optional tenant ID for filtering
 */
export async function loadTemplatesFromDatabase(
  prisma: unknown,
  tenantId?: string
): Promise<RoleTemplate[]> {
  const where: React.FormEvent = {
    isActive: true,
    OR: [{ isPublic: true }, { tenantId: tenantId || null }],
  };

  const dbTemplates = await prisma.roleTemplate.findMany({
    where,
    orderBy: [{ category: 'asc' }, { name: 'asc' }],
  });

  // Parse permissions JSON
  return dbTemplates.map((t: any) => ({
    ...t,
    permissions: JSON.parse(t.permissions),
  }));
}
