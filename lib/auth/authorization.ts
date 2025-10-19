/**
 * Authorization Service
 *
 * Comprehensive authorization service with role-based access control (RBAC).
 * Copy this file to your new project for authorization functionality.
 */

import { prisma } from '@/lib/db';
import type {
import { logger } from '@/lib/logger';
import React from 'react';
  AuthUser,
  PermissionCheck,
  PermissionResult,
  UserCreateData,
  UserUpdateData,
  RoleCreateData,
  RoleUpdateData,
  PermissionCreateData,
  PermissionUpdateData,
  UserListFilters,
  UserListResponse,
} from './types';

export class AuthorizationService {
  /**
   * Check if user has permission
   */
  async checkPermission(
    user: AuthUser,
    permission: PermissionCheck
  ): Promise<PermissionResult> {
    try {
      // Super admin has all permissions
      if (this.hasSuperAdminRole(user)) {
        return { allowed: true };
      }

      // Check direct permissions
      const directPermission = user.userPermissions?.find(
        up => up.isActive &&
        up.permission.resource === permission.resource &&
        up.permission.action === permission.action &&
        (!up.expiresAt || up.expiresAt > new Date())
      );

      if (directPermission) {
        return { allowed: true };
      }

      // Check role permissions
      const rolePermission = user.userRoles?.find(ur => {
        if (!ur.isActive || (ur.expiresAt && ur.expiresAt <= new Date())) {
          return false;
        }

        return ur.role.rolePermissions?.some(rp => 
          rp.isActive &&
          rp.permission.resource === permission.resource &&
          rp.permission.action === permission.action &&
          (!rp.expiresAt || rp.expiresAt > new Date())
        );
      });

      if (rolePermission) {
        return { allowed: true };
      }

      // Check wildcard permissions
      const wildcardPermission = user.userPermissions?.find(
        up => up.isActive &&
        up.permission.resource === '*' &&
        up.permission.action === '*' &&
        (!up.expiresAt || up.expiresAt > new Date())
      );

      if (wildcardPermission) {
        return { allowed: true };
      }

      return { 
        allowed: false, 
        reason: `User does not have ${permission.action} permission on ${permission.resource}` 
      };
    } catch (error) {
      logger.error('Permission check error:', error as Error);
      return { allowed: false, reason: 'Error checking permissions' };
    }
  }

  /**
   * Check if user has any of the specified permissions
   */
  async checkAnyPermission(
    user: AuthUser,
    permissions: PermissionCheck[]
  ): Promise<PermissionResult> {
    for (const permission of permissions) {
      const result = await this.checkPermission(user, permission);
      if (result.allowed) {
        return result;
      }
    }
    return { allowed: false, reason: 'User does not have any of the required permissions' };
  }

  /**
   * Check if user has all of the specified permissions
   */
  async checkAllPermissions(
    user: AuthUser,
    permissions: PermissionCheck[]
  ): Promise<PermissionResult> {
    for (const permission of permissions) {
      const result = await this.checkPermission(user, permission);
      if (!result.allowed) {
        return result;
      }
    }
    return { allowed: true };
  }

  /**
   * Get user's effective permissions
   */
  async getUserPermissions(user: AuthUser): Promise<string[]> {
    const permissions = new Set<string>();

    // Add direct permissions
    user.userPermissions?.forEach(up => {
      if (up.isActive && (!up.expiresAt || up.expiresAt > new Date())) {
        permissions.add(`${up.permission.resource}:${up.permission.action}`);
      }
    });

    // Add role permissions
    user.userRoles?.forEach(ur => {
      if (ur.isActive && (!ur.expiresAt || ur.expiresAt > new Date())) {
        ur.role.rolePermissions?.forEach(rp => {
          if (rp.isActive && (!rp.expiresAt || rp.expiresAt > new Date())) {
            permissions.add(`${rp.permission.resource}:${rp.permission.action}`);
          }
        });
      }
    });

    return Array.from(permissions);
  }

  /**
   * Get user's roles
   */
  async getUserRoles(user: AuthUser): Promise<string[]> {
    return user.userRoles
      ?.filter(ur => ur.isActive && (!ur.expiresAt || ur.expiresAt > new Date()))
      ?.map(ur => ur.role.slug) || [];
  }

  /**
   * Check if user has specific role
   */
  hasRole(user: AuthUser, roleSlug: string): boolean {
    return user.userRoles?.some(ur => 
      ur.isActive && 
      ur.role.slug === roleSlug &&
      (!ur.expiresAt || ur.expiresAt > new Date())
    ) || false;
  }

  /**
   * Check if user has super admin role
   */
  hasSuperAdminRole(user: AuthUser): boolean {
    return this.hasRole(user, 'super_admin');
  }

  /**
   * Check if user has admin role
   */
  hasAdminRole(user: AuthUser): boolean {
    return this.hasRole(user, 'admin') || this.hasRole(user, 'project_admin');
  }

  /**
   * Create a new user with roles and permissions
   */
  async createUser(data: UserCreateData, createdBy: string): Promise<AuthUser | null> {
    try {
      // Create user
      const user = await prisma.user.create({
        data: {
          name: data.name,
          email: data.email,
          password: data.password,
          projectId: data.projectId,
          organizationId: data.organizationId,
          isActive: data.isActive ?? true,
        },
        include: {
          project: true,
          organization: true,
          userRoles: {
            include: { role: true },
          },
          userPermissions: {
            include: { permission: true },
          },
        },
      });

      // Assign roles
      if (data.roles && data.roles.length > 0) {
        await this.assignRolesToUser(user.id, data.roles, createdBy);
      }

      // Assign permissions
      if (data.permissions && data.permissions.length > 0) {
        await this.assignPermissionsToUser(user.id, data.permissions, createdBy);
      }

      // Refresh user data
      return await this.getUserById(user.id);
    } catch (error) {
      logger.error('Create user error:', error as Error);
      return null;
    }
  }

  /**
   * Update user with roles and permissions
   */
  async updateUser(userId: string, data: UserUpdateData, updatedBy: string): Promise<AuthUser | null> {
    try {
      // Update user
      const user = await prisma.user.update({
        where: { id: userId },
        data: {
          name: data.name,
          email: data.email,
          isActive: data.isActive,
        },
      });

      // Update roles if provided
      if (data.roles !== undefined) {
        await this.updateUserRoles(userId, data.roles, updatedBy);
      }

      // Update permissions if provided
      if (data.permissions !== undefined) {
        await this.updateUserPermissions(userId, data.permissions, updatedBy);
      }

      return await this.getUserById(userId);
    } catch (error) {
      logger.error('Update user error:', error as Error);
      return null;
    }
  }

  /**
   * Assign roles to user
   */
  async assignRolesToUser(userId: string, roleSlugs: string[], assignedBy: string): Promise<void> {
    const roles = await prisma.role.findMany({
      where: {
        slug: { in: roleSlugs },
        isActive: true,
      },
    });

    for (const role of roles) {
      await prisma.userRole.upsert({
        where: {
          userId_roleId: {
            userId,
            roleId: role.id,
          },
        },
        update: {
          isActive: true,
          assignedBy,
        },
        create: {
          userId,
          roleId: role.id,
          assignedBy,
          isActive: true,
        },
      });
    }
  }

  /**
   * Assign permissions to user
   */
  async assignPermissionsToUser(userId: string, permissionSlugs: string[], assignedBy: string): Promise<void> {
    const permissions = await prisma.permission.findMany({
      where: {
        OR: permissionSlugs.map(slug => {
          const [resource, action] = slug.split(':');
          return { resource, action };
        }),
        isActive: true,
      },
    });

    for (const permission of permissions) {
      await prisma.userPermission.upsert({
        where: {
          userId_permissionId: {
            userId,
            permissionId: permission.id,
          },
        },
        update: {
          isActive: true,
          grantedBy: assignedBy,
        },
        create: {
          userId,
          permissionId: permission.id,
          grantedBy: assignedBy,
          isActive: true,
        },
      });
    }
  }

  /**
   * Update user roles
   */
  async updateUserRoles(userId: string, roleSlugs: string[], updatedBy: string): Promise<void> {
    // Deactivate all current roles
    await prisma.userRole.updateMany({
      where: { userId },
      data: { isActive: false },
    });

    // Assign new roles
    if (roleSlugs.length > 0) {
      await this.assignRolesToUser(userId, roleSlugs, updatedBy);
    }
  }

  /**
   * Update user permissions
   */
  async updateUserPermissions(userId: string, permissionSlugs: string[], updatedBy: string): Promise<void> {
    // Deactivate all current permissions
    await prisma.userPermission.updateMany({
      where: { userId },
      data: { isActive: false },
    });

    // Assign new permissions
    if (permissionSlugs.length > 0) {
      await this.assignPermissionsToUser(userId, permissionSlugs, updatedBy);
    }
  }

  /**
   * Get user by ID with full context
   */
  async getUserById(userId: string): Promise<AuthUser | null> {
    try {
      const user = await prisma.user.findUnique({
        where: { id: userId },
        include: {
          project: true,
          organization: true,
          userRoles: {
            include: { role: true },
          },
          userPermissions: {
            include: { permission: true },
          },
        },
      });

      return user as AuthUser;
    } catch (error) {
      logger.error('Get user error:', error as Error);
      return null;
    }
  }

  /**
   * List users with filters
   */
  async listUsers(filters: UserListFilters): Promise<UserListResponse> {
    try {
      const where: React.FormEvent = {};

      if (filters.projectId) {
        where.projectId = filters.projectId;
      }

      if (filters.organizationId) {
        where.organizationId = filters.organizationId;
      }

      if (filters.isActive !== undefined) {
        where.isActive = filters.isActive;
      }

      if (filters.search) {
        where.OR = [
          { name: { contains: filters.search, mode: 'insensitive' } },
          { email: { contains: filters.search, mode: 'insensitive' } },
        ];
      }

      if (filters.role) {
        where.userRoles = {
          some: {
            role: { slug: filters.role },
            isActive: true,
          },
        };
      }

      const page = filters.page || 1;
      const limit = filters.limit || 10;
      const skip = (page - 1) * limit;

      const [users, total] = await Promise.all([
        prisma.user.findMany({
          where,
          include: {
            project: true,
            organization: true,
            userRoles: {
              include: { role: true },
            },
            userPermissions: {
              include: { permission: true },
            },
          },
          skip,
          take: limit,
          orderBy: { createdAt: 'desc' },
        }),
        prisma.user.count({ where }),
      ]);

      return {
        users: users as AuthUser[],
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      };
    } catch (error) {
      logger.error('List users error:', error as Error);
      return {
        users: [],
        total: 0,
        page: 1,
        limit: 10,
        totalPages: 0,
      };
    }
  }

  /**
   * Create a new role
   */
  async createRole(data: RoleCreateData, createdBy: string): Promise<any> {
    try {
      const role = await prisma.role.create({
        data: {
          name: data.name,
          slug: data.slug,
          description: data.description,
          projectId: data.projectId,
          organizationId: data.organizationId,
          isSystem: data.isSystem || false,
        },
      });

      // Assign permissions to role
      if (data.permissions && data.permissions.length > 0) {
        await this.assignPermissionsToRole(role.id, data.permissions, createdBy);
      }

      return role;
    } catch (error) {
      logger.error('Create role error:', error as Error);
      throw error;
    }
  }

  /**
   * Update role
   */
  async updateRole(roleId: string, data: RoleUpdateData, updatedBy: string): Promise<any> {
    try {
      const role = await prisma.role.update({
        where: { id: roleId },
        data: {
          name: data.name,
          description: data.description,
          isActive: data.isActive,
        },
      });

      // Update permissions if provided
      if (data.permissions !== undefined) {
        await this.updateRolePermissions(roleId, data.permissions, updatedBy);
      }

      return role;
    } catch (error) {
      logger.error('Update role error:', error as Error);
      throw error;
    }
  }

  /**
   * Assign permissions to role
   */
  async assignPermissionsToRole(roleId: string, permissionSlugs: string[], assignedBy: string): Promise<void> {
    const permissions = await prisma.permission.findMany({
      where: {
        OR: permissionSlugs.map(slug => {
          const [resource, action] = slug.split(':');
          return { resource, action };
        }),
        isActive: true,
      },
    });

    for (const permission of permissions) {
      await prisma.rolePermission.upsert({
        where: {
          roleId_permissionId: {
            roleId,
            permissionId: permission.id,
          },
        },
        update: {
          isActive: true,
          grantedBy: assignedBy,
        },
        create: {
          roleId,
          permissionId: permission.id,
          grantedBy: assignedBy,
          isActive: true,
        },
      });
    }
  }

  /**
   * Update role permissions
   */
  async updateRolePermissions(roleId: string, permissionSlugs: string[], updatedBy: string): Promise<void> {
    // Deactivate all current permissions
    await prisma.rolePermission.updateMany({
      where: { roleId },
      data: { isActive: false },
    });

    // Assign new permissions
    if (permissionSlugs.length > 0) {
      await this.assignPermissionsToRole(roleId, permissionSlugs, updatedBy);
    }
  }

  /**
   * Create a new permission
   */
  async createPermission(data: PermissionCreateData, createdBy: string): Promise<any> {
    try {
      return await prisma.permission.create({
        data: {
          name: data.name,
          resource: data.resource,
          action: data.action,
          description: data.description,
          projectId: data.projectId,
          conditions: data.conditions ? JSON.stringify(data.conditions) : null,
          isSystem: data.isSystem || false,
        },
      });
    } catch (error) {
      logger.error('Create permission error:', error as Error);
      throw error;
    }
  }

  /**
   * Update permission
   */
  async updatePermission(permissionId: string, data: PermissionUpdateData, updatedBy: string): Promise<any> {
    try {
      return await prisma.permission.update({
        where: { id: permissionId },
        data: {
          name: data.name,
          description: data.description,
          conditions: data.conditions ? JSON.stringify(data.conditions) : null,
          isActive: data.isActive,
        },
      });
    } catch (error) {
      logger.error('Update permission error:', error as Error);
      throw error;
    }
  }

  /**
   * Get project roles
   */
  async getProjectRoles(projectId: string): Promise<any[]> {
    try {
      return await prisma.role.findMany({
        where: { projectId, isActive: true },
        include: {
          rolePermissions: {
            include: { permission: true },
          },
        },
        orderBy: { name: 'asc' },
      });
    } catch (error) {
      logger.error('Get project roles error:', error as Error);
      return [];
    }
  }

  /**
   * Get project permissions
   */
  async getProjectPermissions(projectId: string): Promise<any[]> {
    try {
      return await prisma.permission.findMany({
        where: { projectId, isActive: true },
        orderBy: [{ resource: 'asc' }, { action: 'asc' }],
      });
    } catch (error) {
      logger.error('Get project permissions error:', error as Error);
      return [];
    }
  }
}

// Export singleton instance
export const authorizationService = new AuthorizationService();
