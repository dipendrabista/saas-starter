/**
 * Role Cloning Manager
 * 
 * Clone roles with their permissions
 */

import { RoleCloneOptions, Role } from '../types';
import { logger } from '@/lib/logger';
import React from 'react';

export class RoleCloningManager {
  /**
   * Clone a role with all its permissions
   */
  async cloneRole(
    options: RoleCloneOptions & {
      prisma: unknown; // PrismaClient
      userId: string;
    }
  ): Promise<Role> {
    const { prisma, userId, sourceRoleId, newRoleName, newRoleSlug, includePermissions, tenantId } = options;

    // Get source role
    const sourceRole = await prisma.role.findUnique({
      where: { id: sourceRoleId },
      include: {
        rolePermissions: {
          where: { isActive: true },
          include: {
            permission: true,
          },
        },
      },
    });

    if (!sourceRole) {
      throw new Error(`Source role ${sourceRoleId} not found`);
    }

    // Generate slug if not provided
    const slug = newRoleSlug || newRoleName.toLowerCase().replace(/\s+/g, '_');

    // Check if slug already exists
    const existing = await prisma.role.findFirst({
      where: {
        slug,
        tenantId: tenantId || sourceRole.tenantId,
      },
    });

    if (existing) {
      throw new Error(`Role with slug "${slug}" already exists`);
    }

    // Create new role
    const newRole = await prisma.role.create({
      data: {
        name: newRoleName,
        slug,
        description: `Cloned from ${sourceRole.name}: ${sourceRole.description || ''}`.trim(),
        isSystem: false, // Cloned roles are never system roles
        isActive: true,
        tenantId: tenantId || sourceRole.tenantId,
        organizationId: sourceRole.organizationId,
        projectId: sourceRole.projectId,
      },
    });

    // Clone permissions if requested
    if (includePermissions && sourceRole.rolePermissions.length > 0) {
      await prisma.rolePermission.createMany({
        data: sourceRole.rolePermissions.map((rp: any) => ({
          roleId: newRole.id,
          permissionId: rp.permissionId,
          isActive: true,
          grantedBy: userId,
        })),
      });
    }

    return newRole;
  }

  /**
   * Clone multiple roles at once
   */
  async cloneMultipleRoles(
    options: {
      prisma: unknown;
      userId: string;
      clones: Array<{
        sourceRoleId: string;
        newRoleName: string;
        newRoleSlug?: string;
      }>;
      includePermissions: boolean;
      tenantId?: string;
    }
  ): Promise<Role[]> {
    const { prisma, userId, clones, includePermissions, tenantId } = options;
    const results: Role[] = [];

    for (const clone of clones) {
      try {
        const role = await this.cloneRole({
          prisma,
          userId,
          sourceRoleId: clone.sourceRoleId,
          newRoleName: clone.newRoleName,
          newRoleSlug: clone.newRoleSlug,
          includePermissions,
          tenantId,
        });
        results.push(role);
      } catch (error) {
        logger.error(`Failed to clone role: ${clone.newRoleName}`, error as Error);
        // Continue with other clones
      }
    }

    return results;
  }

  /**
   * Get permissions diff between two roles
   */
  async getRolePermissionsDiff(
    prisma: unknown,
    roleId1: string,
    roleId2: string
  ): Promise<{
    onlyInRole1: string[];
    onlyInRole2: string[];
    common: string[];
  }> {
    const [role1Perms, role2Perms] = await Promise.all([
      prisma.rolePermission.findMany({
        where: { roleId: roleId1, isActive: true },
        select: { permissionId: true },
      }),
      prisma.rolePermission.findMany({
        where: { roleId: roleId2, isActive: true },
        select: { permissionId: true },
      }),
    ]);

    const perms1 = new Set(role1Perms.map((rp: any) => rp.permissionId));
    const perms2 = new Set(role2Perms.map((rp: any) => rp.permissionId));

    const onlyInRole1 = Array.from(perms1).filter(id => !perms2.has(id));
    const onlyInRole2 = Array.from(perms2).filter(id => !perms1.has(id));
    const common = Array.from(perms1).filter(id => perms2.has(id));

    return { onlyInRole1, onlyInRole2, common };
  }

  /**
   * Merge permissions from multiple roles into one
   */
  async mergeRoles(
    options: {
      prisma: unknown;
      userId: string;
      sourceRoleIds: string[];
      newRoleName: string;
      newRoleSlug?: string;
      tenantId?: string;
    }
  ): Promise<Role> {
    const { prisma, userId, sourceRoleIds, newRoleName, newRoleSlug, tenantId } = options;

    // Get all source roles
    const sourceRoles = await prisma.role.findMany({
      where: {
        id: { in: sourceRoleIds },
      },
      include: {
        rolePermissions: {
          where: { isActive: true },
          select: { permissionId: true },
        },
      },
    });

    if (sourceRoles.length === 0) {
      throw new Error('No source roles found');
    }

    // Collect all unique permissions
    const allPermissions = new Set<string>();
    sourceRoles.forEach((role: React.FormEvent) => {
      role.rolePermissions.forEach((rp: any) => {
        allPermissions.add(rp.permissionId);
      });
    });

    // Generate slug
    const slug = newRoleSlug || newRoleName.toLowerCase().replace(/\s+/g, '_');

    // Create merged role
    const mergedRole = await prisma.role.create({
      data: {
        name: newRoleName,
        slug,
        description: `Merged from: ${sourceRoles.map((r: any) => r.name).join(', ')}`,
        isSystem: false,
        isActive: true,
        tenantId: tenantId || sourceRoles[0].tenantId,
      },
    });

    // Assign all unique permissions
    if (allPermissions.size > 0) {
      await prisma.rolePermission.createMany({
        data: Array.from(allPermissions).map(permissionId => ({
          roleId: mergedRole.id,
          permissionId,
          isActive: true,
          grantedBy: userId,
        })),
      });
    }

    return mergedRole;
  }
}

// Singleton instance
let instance: RoleCloningManager | null = null;

export function getRoleCloningManager(): RoleCloningManager {
  if (!instance) {
    instance = new RoleCloningManager();
  }
  return instance;
}

