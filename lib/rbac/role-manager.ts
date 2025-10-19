/**
 * RBAC Role Manager Service
 * 
 * Manages roles, assignments, and role hierarchies
 */

import { PrismaClient } from '@prisma/client';
import { audit, createAuditContextFromHeaders } from '@/lib/audit';
import { logger } from '@/lib/logger';
import React from 'react';

const prisma = new PrismaClient();

// ===== TYPES =====

export interface CreateRoleInput {
  name: string;
  description?: string;
  slug: string;
  level?: number;
  color?: string;
  icon?: string;
  isDefault?: boolean;
  tenantId?: string;
  organizationId?: string;
  projectId?: string;
  permissionIds?: string[]; // Permissions to assign
  metadata?: Record<string, any>;
  createdBy: string;
}

export interface UpdateRoleInput {
  name?: string;
  description?: string;
  level?: number;
  color?: string;
  icon?: string;
  isDefault?: boolean;
  isActive?: boolean;
  permissionIds?: string[]; // Replace all permissions
  metadata?: Record<string, any>;
  updatedBy: string;
}

export interface AssignRoleInput {
  userId: string;
  roleId: string;
  contextType?: 'tenant' | 'organization' | 'project';
  contextId?: string;
  expiresAt?: Date;
  reason?: string;
  assignedBy: string;
}

// ===== ROLE MANAGER CLASS =====

export class RoleManager {
  
  /**
   * Create a new role
   */
  static async createRole(input: CreateRoleInput): Promise<any> {
    try {
      // Check if slug already exists in same context
      const existing = await prisma.role.findFirst({
        where: {
          slug: input.slug,
          tenantId: input.tenantId,
          organizationId: input.organizationId,
          projectId: input.projectId,
        },
      });

      if (existing) {
        throw new Error('Role with this slug already exists in this context');
      }

      // Create role
      const role = await prisma.role.create({
        data: {
          name: input.name,
          description: input.description,
          slug: input.slug,
          level: input.level || 0,
          color: input.color,
          icon: input.icon,
          isDefault: input.isDefault || false,
          isSystem: false,
          isActive: true,
          tenantId: input.tenantId,
          organizationId: input.organizationId,
          projectId: input.projectId,
          metadata: input.metadata ? JSON.stringify(input.metadata) : null,
          createdBy: input.createdBy,
        },
      });

      // Assign permissions if provided
      if (input.permissionIds && input.permissionIds.length > 0) {
        await this.assignPermissionsToRole(
          role.id,
          input.permissionIds,
          input.createdBy
        );
      }

      return role;
    } catch (error) {
      logger.error('Error creating role:', error as Error);
      throw error;
    }
  }

  /**
   * Update an existing role
   */
  static async updateRole(
    roleId: string,
    input: UpdateRoleInput
  ): Promise<any> {
    try {
      // Check if role exists and is not system role
      const role = await prisma.role.findUnique({
        where: { id: roleId },
      });

      if (!role) {
        throw new Error('Role not found');
      }

      if (role.isSystem) {
        throw new Error('Cannot update system role');
      }

      // Update role
      const updated = await prisma.role.update({
        where: { id: roleId },
        data: {
          ...(input.name && { name: input.name }),
          ...(input.description !== undefined && { description: input.description }),
          ...(input.level !== undefined && { level: input.level }),
          ...(input.color && { color: input.color }),
          ...(input.icon && { icon: input.icon }),
          ...(input.isDefault !== undefined && { isDefault: input.isDefault }),
          ...(input.isActive !== undefined && { isActive: input.isActive }),
          ...(input.metadata && { metadata: JSON.stringify(input.metadata) }),
          updatedBy: input.updatedBy,
        },
      });

      // Update permissions if provided
      if (input.permissionIds) {
        await this.replaceRolePermissions(
          roleId,
          input.permissionIds,
          input.updatedBy
        );
      }

      return updated;
    } catch (error) {
      logger.error('Error updating role:', error as Error);
      throw error;
    }
  }

  /**
   * Delete a role
   */
  static async deleteRole(roleId: string, deletedBy: string): Promise<void> {
    try {
      // Check if role exists and is not system role
      const role = await prisma.role.findUnique({
        where: { id: roleId },
        include: {
          userRoles: {
            where: { isActive: true },
          },
        },
      });

      if (!role) {
        throw new Error('Role not found');
      }

      if (role.isSystem) {
        throw new Error('Cannot delete system role');
      }

      // Check if role is assigned to users
      if (role.userRoles.length > 0) {
        throw new Error(
          `Cannot delete role. It is assigned to ${role.userRoles.length} user(s)`
        );
      }

      // Soft delete: deactivate instead of hard delete
      await prisma.role.update({
        where: { id: roleId },
        data: {
          isActive: false,
          updatedBy: deletedBy,
        },
      });
    } catch (error) {
      logger.error('Error deleting role:', error as Error);
      throw error;
    }
  }

  /**
   * Assign role to user
   */
  static async assignRoleToUser(input: AssignRoleInput): Promise<any> {
    try {
      // Check if role exists
      const role = await prisma.role.findUnique({
        where: { id: input.roleId },
      });

      if (!role || !role.isActive) {
        throw new Error('Role not found or inactive');
      }

      // Check if user exists
      const user = await prisma.user.findUnique({
        where: { id: input.userId },
      });

      if (!user || !user.isActive) {
        throw new Error('User not found or inactive');
      }

      // Check if assignment already exists
      const existing = await prisma.userRole.findUnique({
        where: {
          userId_roleId_contextType_contextId: {
            userId: input.userId,
            roleId: input.roleId,
            contextType: input.contextType || 'tenant',
            contextId: input.contextId || null,
          },
        },
      });

      if (existing && existing.isActive) {
        throw new Error('User already has this role in this context');
      }

      // Create or update assignment
      const assignment = existing
        ? await prisma.userRole.update({
            where: { id: existing.id },
            data: {
              isActive: true,
              assignedBy: input.assignedBy,
              assignedAt: new Date(),
              expiresAt: input.expiresAt,
              reason: input.reason,
            },
          })
        : await prisma.userRole.create({
            data: {
              userId: input.userId,
              roleId: input.roleId,
              contextType: input.contextType || 'tenant',
              contextId: input.contextId,
              assignedBy: input.assignedBy,
              expiresAt: input.expiresAt,
              reason: input.reason,
              isActive: true,
            },
          });

      return assignment;
    } catch (error) {
      logger.error('Error assigning role:', error as Error);
      throw error;
    }
  }

  /**
   * Revoke role from user
   */
  static async revokeRoleFromUser(
    userId: string,
    roleId: string,
    contextType?: string,
    contextId?: string,
    revokedBy?: string
  ): Promise<void> {
    try {
      await prisma.userRole.updateMany({
        where: {
          userId,
          roleId,
          contextType: contextType || 'tenant',
          contextId: contextId || null,
        },
        data: {
          isActive: false,
          updatedAt: new Date(),
        },
      });
    } catch (error) {
      logger.error('Error revoking role:', error as Error);
      throw error;
    }
  }

  /**
   * Assign permissions to role
   */
  static async assignPermissionsToRole(
    roleId: string,
    permissionIds: string[],
    grantedBy: string
  ): Promise<void> {
    try {
      // Verify all permissions exist
      const permissions = await prisma.permission.findMany({
        where: {
          id: { in: permissionIds },
          isActive: true,
        },
      });

      if (permissions.length !== permissionIds.length) {
        throw new Error('Some permissions not found or inactive');
      }

      // Create role-permission assignments
      const assignments = permissionIds.map((permissionId) => ({
        roleId,
        permissionId,
        grantedBy,
        isActive: true,
      }));

      await prisma.rolePermission.createMany({
        data: assignments,
        skipDuplicates: true,
      });
    } catch (error) {
      logger.error('Error assigning permissions to role:', error as Error);
      throw error;
    }
  }

  /**
   * Remove permission from role
   */
  static async removePermissionFromRole(
    roleId: string,
    permissionId: string
  ): Promise<void> {
    try {
      await prisma.rolePermission.updateMany({
        where: {
          roleId,
          permissionId,
        },
        data: {
          isActive: false,
        },
      });
    } catch (error) {
      logger.error('Error removing permission from role:', error as Error);
      throw error;
    }
  }

  /**
   * Replace all permissions for a role
   */
  static async replaceRolePermissions(
    roleId: string,
    permissionIds: string[],
    updatedBy: string
  ): Promise<void> {
    try {
      // Deactivate all current permissions
      await prisma.rolePermission.updateMany({
        where: { roleId },
        data: { isActive: false },
      });

      // Assign new permissions
      if (permissionIds.length > 0) {
        await this.assignPermissionsToRole(roleId, permissionIds, updatedBy);
      }
    } catch (error) {
      logger.error('Error replacing role permissions:', error as Error);
      throw error;
    }
  }

  /**
   * Get role with permissions
   */
  static async getRoleWithPermissions(roleId: string): Promise<any> {
    try {
      const role = await prisma.role.findUnique({
        where: { id: roleId },
        include: {
          rolePermissions: {
            where: {
              isActive: true,
              OR: [
                { expiresAt: null },
                { expiresAt: { gt: new Date() } },
              ],
            },
            include: {
              permission: {
                select: {
                  id: true,
                  name: true,
                  displayName: true,
                  description: true,
                  resource: true,
                  action: true,
                  category: true,
                  icon: true,
                  isDangerous: true,
                },
              },
            },
          },
          userRoles: {
            where: { isActive: true },
            select: {
              userId: true,
            },
          },
        },
      });

      if (!role) return null;

      return {
        ...role,
        permissions: role.rolePermissions.map((rp) => rp.permission),
        userCount: role.userRoles.length,
      };
    } catch (error) {
      logger.error('Error getting role with permissions:', error as Error);
      throw error;
    }
  }

  /**
   * Get all roles in a context
   */
  static async getRoles(options?: {
    tenantId?: string;
    organizationId?: string;
    projectId?: string;
    includeInactive?: boolean;
    includeSystem?: boolean;
  }): Promise<any[]> {
    try {
      const where: React.FormEvent = {};

      if (options?.tenantId) where.tenantId = options.tenantId;
      if (options?.organizationId) where.organizationId = options.organizationId;
      if (options?.projectId) where.projectId = options.projectId;
      if (!options?.includeInactive) where.isActive = true;
      if (!options?.includeSystem) where.isSystem = false;

      const roles = await prisma.role.findMany({
        where,
        include: {
          rolePermissions: {
            where: {
              isActive: true,
            },
            include: {
              permission: true,
            },
          },
          userRoles: {
            where: { isActive: true },
            select: {
              userId: true,
            },
          },
        },
        orderBy: [
          { level: 'desc' },
          { name: 'asc' },
        ],
      });

      return roles.map((role) => ({
        ...role,
        permissionCount: role.rolePermissions.length,
        userCount: role.userRoles.length,
        permissions: role.rolePermissions.map((rp) => rp.permission),
      }));
    } catch (error) {
      logger.error('Error getting roles:', error as Error);
      throw error;
    }
  }

  /**
   * Get users with a specific role
   */
  static async getUsersWithRole(
    roleId: string,
    options?: {
      contextType?: string;
      contextId?: string;
      includeInactive?: boolean;
    }
  ): Promise<any[]> {
    try {
      const where: React.FormEvent = {
        roleId,
      };

      if (options?.contextType) where.contextType = options.contextType;
      if (options?.contextId) where.contextId = options.contextId;
      if (!options?.includeInactive) where.isActive = true;

      const userRoles = await prisma.userRole.findMany({
        where,
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              image: true,
              isActive: true,
            },
          },
        },
        orderBy: {
          assignedAt: 'desc',
        },
      });

      return userRoles.map((ur) => ({
        ...ur.user,
        assignedAt: ur.assignedAt,
        expiresAt: ur.expiresAt,
        assignedBy: ur.assignedBy,
        reason: ur.reason,
      }));
    } catch (error) {
      logger.error('Error getting users with role:', error as Error);
      throw error;
    }
  }

  /**
   * Grant direct permission to user (bypass roles)
   */
  static async grantDirectPermission(
    userId: string,
    permissionId: string,
    options?: {
      contextType?: string;
      contextId?: string;
      expiresAt?: Date;
      reason?: string;
      grantedBy?: string;
    }
  ): Promise<any> {
    try {
      // Check if user exists
      const user = await prisma.user.findUnique({
        where: { id: userId },
      });

      if (!user || !user.isActive) {
        throw new Error('User not found or inactive');
      }

      // Check if permission exists
      const permission = await prisma.permission.findUnique({
        where: { id: permissionId },
      });

      if (!permission || !permission.isActive) {
        throw new Error('Permission not found or inactive');
      }

      // Check if already granted
      const existing = await prisma.userPermission.findUnique({
        where: {
          userId_permissionId_contextType_contextId: {
            userId,
            permissionId,
            contextType: options?.contextType || 'tenant',
            contextId: options?.contextId || null,
          },
        },
      });

      if (existing && existing.isActive) {
        throw new Error('User already has this permission');
      }

      // Grant permission
      const grant = existing
        ? await prisma.userPermission.update({
            where: { id: existing.id },
            data: {
              isActive: true,
              isDeny: false,
              grantedAt: new Date(),
              grantedBy: options?.grantedBy,
              expiresAt: options?.expiresAt,
              reason: options?.reason,
            },
          })
        : await prisma.userPermission.create({
            data: {
              userId,
              permissionId,
              contextType: options?.contextType || 'tenant',
              contextId: options?.contextId,
              grantedBy: options?.grantedBy,
              expiresAt: options?.expiresAt,
              reason: options?.reason,
              isDeny: false,
              isActive: true,
            },
          });

      return grant;
    } catch (error) {
      logger.error('Error granting direct permission:', error as Error);
      throw error;
    }
  }

  /**
   * Deny direct permission to user (explicit deny overrides role grants)
   */
  static async denyDirectPermission(
    userId: string,
    permissionId: string,
    options?: {
      contextType?: string;
      contextId?: string;
      reason?: string;
      grantedBy?: string;
    }
  ): Promise<any> {
    try {
      // Check existing
      const existing = await prisma.userPermission.findUnique({
        where: {
          userId_permissionId_contextType_contextId: {
            userId,
            permissionId,
            contextType: options?.contextType || 'tenant',
            contextId: options?.contextId || null,
          },
        },
      });

      // Create or update as deny
      const deny = existing
        ? await prisma.userPermission.update({
            where: { id: existing.id },
            data: {
              isActive: true,
              isDeny: true,
              grantedAt: new Date(),
              grantedBy: options?.grantedBy,
              reason: options?.reason,
            },
          })
        : await prisma.userPermission.create({
            data: {
              userId,
              permissionId,
              contextType: options?.contextType || 'tenant',
              contextId: options?.contextId,
              grantedBy: options?.grantedBy,
              reason: options?.reason,
              isDeny: true,
              isActive: true,
            },
          });

      return deny;
    } catch (error) {
      logger.error('Error denying direct permission:', error as Error);
      throw error;
    }
  }

  /**
   * Revoke direct permission from user
   */
  static async revokeDirectPermission(
    userId: string,
    permissionId: string,
    contextType?: string,
    contextId?: string
  ): Promise<void> {
    try {
      await prisma.userPermission.updateMany({
        where: {
          userId,
          permissionId,
          contextType: contextType || 'tenant',
          contextId: contextId || null,
        },
        data: {
          isActive: false,
        },
      });
    } catch (error) {
      logger.error('Error revoking direct permission:', error as Error);
      throw error;
    }
  }
}

