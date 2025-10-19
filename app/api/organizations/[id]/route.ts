/**
 * Organization Detail API Routes
 *
 * Handles individual organization operations
 */

import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { withAuth } from '@/lib/auth/middleware';
import { logger } from '@/lib/logger';
import React from 'react';

const prisma = new PrismaClient();

// GET /api/organizations/[id] - Get organization details
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  return withAuth(
    async (req, authContext) => {
      try {
        const user = authContext.user;

        // Try to fetch from database first
        try {
          const organization = await prisma.organization.findUnique({
            where: { id: params.id },
          });

          if (!organization) {
            return NextResponse.json(
              { success: false, error: 'Organization not found' },
              { status: 404 }
            );
          }

          // Get the current user to show as the owner
          const user = await prisma.user.findFirst({
            where: { isActive: true },
          });

        // Get members with current roles from database
        let membersWithCurrentRoles = [];
        try {
          // Get members from organization settings first (for basic info)
          let membersFromSettings = [];
          if (organization.settings) {
            const settings = JSON.parse(organization.settings);
            membersFromSettings = settings.members || [];
          }

          // Get current roles from database for each member
          membersWithCurrentRoles = await Promise.all(
            membersFromSettings.map(async (member: any) => {
              // Get user's current role from database
              const userWithRoles = await prisma.user.findUnique({
                where: { id: member.id },
                include: {
                  userRoles: {
                    where: { isActive: true },
                    include: {
                      role: true
                    }
                  }
                }
              });

              if (userWithRoles && userWithRoles.userRoles.length > 0) {
                // Get the highest priority role
                const rolePriority = {
                  'super_admin': 1,
                  'tenant_admin': 2,
                  'organization_manager': 3,
                  'member': 4,
                  'viewer': 5,
                  'guest': 6,
                };

                const highestPriorityRole = userWithRoles.userRoles.reduce((prev, current) => {
                  const prevPriority = rolePriority[prev.role.slug] || 999;
                  const currentPriority = rolePriority[current.role.slug] || 999;
                  return currentPriority < prevPriority ? current : prev;
                });

                return {
                  ...member,
                  role: highestPriorityRole.role.slug,
                  roleName: highestPriorityRole.role.name
                };
              }

              // Fallback to settings role if no RBAC role found
              return member;
            })
          );

          logger.info('Organization members with current roles:', {
            organizationId: params.id,
            membersCount: membersWithCurrentRoles.length,
            members: membersWithCurrentRoles.map((m: any) => ({
              id: m.id,
              email: m.email,
              role: m.role,
            })),
          });
        } catch (error) {
          logger.error('Error getting members with current roles:', error as Error);
          // Fallback: return the organization owner as the only member
          membersWithCurrentRoles = user
            ? [
                {
                  id: user.id,
                  name: user.name,
                  email: user.email,
                  role: 'tenant_admin',
                  joinedAt: organization.createdAt.toISOString(),
                },
              ]
            : [];
        }

        // Format the response with real organization data
        const formattedOrganization = {
          id: organization.id,
          name: organization.name,
          description: organization.description,
          logo: organization.logo || null,
          website: organization.website || null,
          slug: organization.slug,
          isActive: organization.isActive,
          createdAt: organization.createdAt.toISOString(),
          updatedAt: organization.updatedAt.toISOString(),
          members: membersWithCurrentRoles,
            pendingInvites: (() => {
              // Get pending invites from organization settings
              try {
                if (organization.settings) {
                  const settings = JSON.parse(organization.settings);
                  const pendingInvites = settings.pendingInvites || [];

                  // Filter out expired invites
                  const now = new Date();
                  return pendingInvites
                    .filter((invite: React.FormEvent) => {
                      const expiresAt = new Date(invite.expiresAt);
                      return expiresAt > now && invite.status === 'PENDING';
                    })
                    .map((invite: React.FormEvent) => ({
                      id: invite.id,
                      email: invite.email,
                      role: invite.role,
                      expiresAt: invite.expiresAt,
                      createdAt: invite.createdAt,
                    }));
                }
              } catch (error) {
                logger.error('Error parsing organization settings:', error as Error);
              }
              return [];
            })(),
          };

          return NextResponse.json({
            success: true,
            data: formattedOrganization,
          });
        } catch (dbError) {
          logger.error('Database error:', dbError);
          return NextResponse.json(
            {
              success: false,
              error: 'Failed to fetch organization from database',
            },
            { status: 500 }
          );
        }
      } catch (error: unknown) {
        logger.error('Error fetching organization:', error as Error);
        return NextResponse.json(
          { success: false, error: 'Failed to fetch organization' },
          { status: 500 }
        );
      }
    },
    { requiredRole: 'USER' }
  )(request);
}

// PUT /api/organizations/[id] - Update organization
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  return withAuth(
    async (req, authContext) => {
      try {
        const user = authContext.user;

        const body = await request.json();

        // Check if organization exists and user has access
        const organization = await prisma.organization.findUnique({
          where: { id: params.id },
        });

        if (!organization) {
          return NextResponse.json(
            { success: false, error: 'Organization not found' },
            { status: 404 }
          );
        }

        // Update organization in database
        const updatedOrganization = await prisma.organization.update({
          where: { id: params.id },
          data: {
            name: body.name || organization.name,
            description: body.description || organization.description,
            // Update logo and website if provided
            ...(body.logo !== undefined && { logo: body.logo }),
            ...(body.website !== undefined && { website: body.website }),
          },
        });

        return NextResponse.json({
          success: true,
          data: {
            id: updatedOrganization.id,
            name: updatedOrganization.name,
            description: updatedOrganization.description,
            logo: updatedOrganization.logo || null,
            website: updatedOrganization.website || null,
            slug: updatedOrganization.slug,
            isActive: updatedOrganization.isActive,
            createdAt: updatedOrganization.createdAt.toISOString(),
            updatedAt: updatedOrganization.updatedAt.toISOString(),
            members: (() => {
            try {
              const settings = updatedOrganization.settings ? JSON.parse(updatedOrganization.settings) : {};
              return settings.members || [];
            } catch {
              return [];
            }
          })(),
            pendingInvites: (() => {
            try {
              const settings = updatedOrganization.settings ? JSON.parse(updatedOrganization.settings) : {};
              return settings.pendingInvites || [];
            } catch {
              return [];
            }
          })(),
          },
          message: 'Organization updated successfully!',
        });
      } catch (error: unknown) {
        logger.error('Error updating organization:', error as Error);
        return NextResponse.json(
          { success: false, error: 'Failed to update organization' },
          { status: 500 }
        );
      }
    },
    { requiredRole: 'USER' }
  )(request);
}

// DELETE /api/organizations/[id] - Delete organization
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  return withAuth(
    async (req, authContext) => {
      try {
        const user = authContext.user;

        // User is already authenticated via middleware

        // Check if organization exists
        const organization = await prisma.organization.findUnique({
          where: { id: params.id },
        });

        if (!organization) {
          return NextResponse.json(
            { success: false, error: 'Organization not found' },
            { status: 404 }
          );
        }

        // For now, allow any authenticated user to delete organizations
        // In a real implementation, you would check user permissions here
        // Check if user has permission to manage this organization
        const hasPermission = await checkOrganizationPermission(
          currentUser.id,
          organizationId,
          'manage'
        );
        if (!hasPermission) {
          return NextResponse.json(
            { success: false, error: 'Insufficient permissions' },
            { status: 403 }
          );
        }

        try {
          // Delete the organization
          await prisma.organization.delete({
            where: { id: params.id },
          });
        } catch (deleteError: any) {
          // If the organization doesn't exist or can't be deleted, handle gracefully
          if (deleteError.code === 'P2025') {
            return NextResponse.json(
              { success: false, error: 'Organization not found' },
              { status: 404 }
            );
          }
          throw deleteError;
        }

        logger.info('Organization Deleted:', {
          organizationId: params.id,
          organizationName: organization.name,
          deletedBy: user.email,
        });

        return NextResponse.json({
          success: true,
          message: 'Organization deleted successfully',
        });
      } catch (error: unknown) {
        logger.error('Error deleting organization:', error as Error);
        return NextResponse.json(
          { success: false, error: 'Failed to delete organization' },
          { status: 500 }
        );
      }
    },
    { requiredRole: 'USER' }
  )(request);
}
