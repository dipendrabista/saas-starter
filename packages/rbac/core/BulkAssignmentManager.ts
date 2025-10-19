/**
 * Bulk Assignment Manager
 * 
 * Assign roles to multiple users at once
 */

import { BulkRoleAssignment } from '../types';
import React from 'react';

export class BulkAssignmentManager {
  /**
   * Assign role to multiple users
   */
  async bulkAssignRole(
    options: BulkRoleAssignment & {
      prisma: unknown; // PrismaClient
    }
  ): Promise<{
    success: number;
    failed: number;
    errors: Array<{ userId: string; error: string }>;
  }> {
    const { prisma, userIds, roleId, grantedBy, expiresAt } = options;

    const results = {
      success: 0,
      failed: 0,
      errors: [] as Array<{ userId: string; error: string }>,
    };

    // Verify role exists
    const role = await prisma.role.findUnique({
      where: { id: roleId },
    });

    if (!role) {
      throw new Error(`Role ${roleId} not found`);
    }

    // Process each user
    for (const userId of userIds) {
      try {
        // Check if user exists
        const user = await prisma.user.findUnique({
          where: { id: userId },
        });

        if (!user) {
          results.failed++;
          results.errors.push({
            userId,
            error: 'User not found',
          });
          continue;
        }

        // Check if assignment already exists
        const existing = await prisma.userRole.findFirst({
          where: {
            userId,
            roleId,
            isActive: true,
          },
        });

        if (existing) {
          results.failed++;
          results.errors.push({
            userId,
            error: 'Role already assigned',
          });
          continue;
        }

        // Create assignment
        await prisma.userRole.create({
          data: {
            userId,
            roleId,
            isActive: true,
            grantedBy,
            expiresAt,
          },
        });

        results.success++;
      } catch (error: unknown) {
        results.failed++;
        results.errors.push({
          userId,
          error: error.message || 'Unknown error',
        });
      }
    }

    return results;
  }

  /**
   * Revoke role from multiple users
   */
  async bulkRevokeRole(
    options: {
      prisma: unknown;
      userIds: string[];
      roleId: string;
    }
  ): Promise<{
    success: number;
    failed: number;
    errors: Array<{ userId: string; error: string }>;
  }> {
    const { prisma, userIds, roleId } = options;

    const results = {
      success: 0,
      failed: 0,
      errors: [] as Array<{ userId: string; error: string }>,
    };

    for (const userId of userIds) {
      try {
        const updated = await prisma.userRole.updateMany({
          where: {
            userId,
            roleId,
            isActive: true,
          },
          data: {
            isActive: false,
          },
        });

        if (updated.count > 0) {
          results.success++;
        } else {
          results.failed++;
          results.errors.push({
            userId,
            error: 'Role assignment not found or already inactive',
          });
        }
      } catch (error: unknown) {
        results.failed++;
        results.errors.push({
          userId,
          error: error.message || 'Unknown error',
        });
      }
    }

    return results;
  }

  /**
   * Replace role for multiple users (revoke old, assign new)
   */
  async bulkReplaceRole(
    options: {
      prisma: unknown;
      userIds: string[];
      oldRoleId: string;
      newRoleId: string;
      grantedBy: string;
    }
  ): Promise<{
    success: number;
    failed: number;
    errors: Array<{ userId: string; error: string }>;
  }> {
    const { prisma, userIds, oldRoleId, newRoleId, grantedBy } = options;

    const results = {
      success: 0,
      failed: 0,
      errors: [] as Array<{ userId: string; error: string }>,
    };

    for (const userId of userIds) {
      try {
        // Use transaction to ensure atomicity
        await prisma.$transaction(async (tx: any) => {
          // Revoke old role
          await tx.userRole.updateMany({
            where: {
              userId,
              roleId: oldRoleId,
              isActive: true,
            },
            data: {
              isActive: false,
            },
          });

          // Assign new role
          await tx.userRole.create({
            data: {
              userId,
              roleId: newRoleId,
              isActive: true,
              grantedBy,
            },
          });
        });

        results.success++;
      } catch (error: unknown) {
        results.failed++;
        results.errors.push({
          userId,
          error: error.message || 'Unknown error',
        });
      }
    }

    return results;
  }

  /**
   * Assign multiple roles to one user
   */
  async assignMultipleRoles(
    options: {
      prisma: unknown;
      userId: string;
      roleIds: string[];
      grantedBy: string;
    }
  ): Promise<{
    success: number;
    failed: number;
    errors: Array<{ roleId: string; error: string }>;
  }> {
    const { prisma, userId, roleIds, grantedBy } = options;

    const results = {
      success: 0,
      failed: 0,
      errors: [] as Array<{ roleId: string; error: string }>,
    };

    // Verify user exists
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new Error(`User ${userId} not found`);
    }

    for (const roleId of roleIds) {
      try {
        // Check if role exists
        const role = await prisma.role.findUnique({
          where: { id: roleId },
        });

        if (!role) {
          results.failed++;
          results.errors.push({
            roleId,
            error: 'Role not found',
          });
          continue;
        }

        // Check if assignment already exists
        const existing = await prisma.userRole.findFirst({
          where: {
            userId,
            roleId,
            isActive: true,
          },
        });

        if (existing) {
          results.failed++;
          results.errors.push({
            roleId,
            error: 'Role already assigned',
          });
          continue;
        }

        // Create assignment
        await prisma.userRole.create({
          data: {
            userId,
            roleId,
            isActive: true,
            grantedBy,
          },
        });

        results.success++;
      } catch (error: unknown) {
        results.failed++;
        results.errors.push({
          roleId,
          error: error.message || 'Unknown error',
        });
      }
    }

    return results;
  }

  /**
   * Get users by role
   */
  async getUsersByRole(
    prisma: unknown,
    roleId: string
  ): Promise<Array<{ id: string; name: string; email: string }>> {
    const assignments = await prisma.userRole.findMany({
      where: {
        roleId,
        isActive: true,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    return assignments.map((a: any) => a.user);
  }

  /**
   * Get bulk assignment statistics
   */
  async getBulkAssignmentStats(
    prisma: unknown,
    options: {
      startDate?: Date;
      endDate?: Date;
      tenantId?: string;
    }
  ): Promise<{
    totalAssignments: number;
    totalRevocations: number;
    mostAssignedRole: string | null;
    activeUsers: number;
  }> {
    const { startDate, endDate, tenantId } = options;

    const where: React.FormEvent = {
      isActive: true,
    };

    if (startDate) {
      where.createdAt = { gte: startDate };
    }

    if (endDate) {
      where.createdAt = { ...where.createdAt, lte: endDate };
    }

    if (tenantId) {
      where.role = { tenantId };
    }

    const [totalAssignments, activeUsers, roleStats] = await Promise.all([
      prisma.userRole.count({ where }),
      prisma.userRole.groupBy({
        by: ['userId'],
        where,
        _count: true,
      }),
      prisma.userRole.groupBy({
        by: ['roleId'],
        where,
        _count: true,
        orderBy: {
          _count: {
            roleId: 'desc',
          },
        },
        take: 1,
      }),
    ]);

    return {
      totalAssignments,
      totalRevocations: 0, // Would need separate tracking
      mostAssignedRole: roleStats[0]?.roleId || null,
      activeUsers: activeUsers.length,
    };
  }
}

// Singleton instance
let instance: BulkAssignmentManager | null = null;

export function getBulkAssignmentManager(): BulkAssignmentManager {
  if (!instance) {
    instance = new BulkAssignmentManager();
  }
  return instance;
}

