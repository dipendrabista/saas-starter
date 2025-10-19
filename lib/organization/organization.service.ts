/**
 * Organization Service
 *
 * Handles organization creation, updates, and management
 */

import { PrismaClient } from '@prisma/client';
import {
import { Organization } from '@prisma/client';
import React from 'react';
  CreateOrganizationDto,
  UpdateOrganizationDto,
  OrganizationResponseDto,
} from './dto/organization.dto';

export class OrganizationService {
  constructor(private prisma: PrismaClient) {}

  /**
   * Create a new organization
   */
  async createOrganization(
    userId: string,
    tenantId: string,
    createOrgDto: CreateOrganizationDto
  ): Promise<OrganizationResponseDto> {
    const { name, description, logo, website } = createOrgDto;

    // Generate slug from name
    const slug = this.generateSlug(name);

    // Check if slug already exists
    const existingOrg = await this.prisma.organization.findUnique({
      where: { slug },
    });

    if (existingOrg) {
      throw new Error('Organization with this name already exists');
    }

    // Create organization
    const organization = await this.prisma.organization.create({
      data: {
        name,
        description,
        logo,
        website,
        slug,
        tenantId,
        projectId: 'default-project', // You might want to make this configurable
      },
      include: {
        tenant: {
          select: {
            id: true,
            name: true,
            slug: true,
          },
        },
        userOrganizations: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
          },
        },
      },
    });

    // Add user as owner
    await this.prisma.userOrganizations.create({
      data: {
        userId,
        organizationId: organization.id,
        role: 'tenant_admin',
      },
    });

    return this.formatOrganizationResponse(organization);
  }

  /**
   * Get organization by ID
   */
  async getOrganization(
    organizationId: string,
    userId: string
  ): Promise<OrganizationResponseDto> {
    const organization = await this.prisma.organization.findUnique({
      where: { id: organizationId },
      include: {
        tenant: {
          select: {
            id: true,
            name: true,
            slug: true,
          },
        },
        userOrganizations: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
          },
        },
        inviteTokens: {
          where: {
            status: 'PENDING',
            expiresAt: {
              gt: new Date(),
            },
          },
          select: {
            id: true,
            email: true,
            role: true,
            expiresAt: true,
            createdAt: true,
          },
        },
      },
    });

    if (!organization) {
      throw new Error('Organization not found');
    }

    // Check if user has access to this organization
    const userOrg = await this.prisma.userOrganizations.findUnique({
      where: {
        userId_organizationId: {
          userId,
          organizationId,
        },
      },
    });

    if (!userOrg) {
      throw new Error('You do not have access to this organization');
    }

    return this.formatOrganizationResponse(organization);
  }

  /**
   * Update organization
   */
  async updateOrganization(
    organizationId: string,
    userId: string,
    updateOrgDto: UpdateOrganizationDto
  ): Promise<OrganizationResponseDto> {
    // Check if user is owner
    const userOrg = await this.prisma.userOrganizations.findUnique({
      where: {
        userId_organizationId: {
          userId,
          organizationId,
        },
      },
    });

    if (!userOrg || userOrg.role !== 'tenant_admin') {
      throw new Error(
        'Only organization owners can update organization details'
      );
    }

    const updateData: unknown = {};
    if (updateOrgDto.name) {
      updateData.name = updateOrgDto.name;
      updateData.slug = this.generateSlug(updateOrgDto.name);
    }
    if (updateOrgDto.description !== undefined)
      updateData.description = updateOrgDto.description;
    if (updateOrgDto.logo !== undefined) updateData.logo = updateOrgDto.logo;
    if (updateOrgDto.website !== undefined)
      updateData.website = updateOrgDto.website;

    const organization = await this.prisma.organization.update({
      where: { id: organizationId },
      data: updateData,
      include: {
        tenant: {
          select: {
            id: true,
            name: true,
            slug: true,
          },
        },
        userOrganizations: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
          },
        },
      },
    });

    return this.formatOrganizationResponse(organization);
  }

  /**
   * Get user's organizations
   */
  async getUserOrganizations(
    userId: string
  ): Promise<OrganizationResponseDto[]> {
    const userOrgs = await this.prisma.userOrganizations.findMany({
      where: {
        userId,
        isActive: true,
      },
      include: {
        organization: {
          include: {
            tenant: {
              select: {
                id: true,
                name: true,
                slug: true,
              },
            },
            userOrganizations: {
              include: {
                user: {
                  select: {
                    id: true,
                    name: true,
                    email: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    return userOrgs.map((userOrg) =>
      this.formatOrganizationResponse(userOrg.organization)
    );
  }

  /**
   * Delete organization (only by owner)
   */
  async deleteOrganization(
    organizationId: string,
    userId: string
  ): Promise<void> {
    // Check if user is owner
    const userOrg = await this.prisma.userOrganizations.findUnique({
      where: {
        userId_organizationId: {
          userId,
          organizationId,
        },
      },
    });

    if (!userOrg || userOrg.role !== 'tenant_admin') {
      throw new Error('Only organization owners can delete the organization');
    }

    // Delete organization (cascade will handle related records)
    await this.prisma.organization.delete({
      where: { id: organizationId },
    });
  }

  /**
   * Check if user is organization owner
   */
  async isOrganizationOwner(
    organizationId: string,
    userId: string
  ): Promise<boolean> {
    const userOrg = await this.prisma.userOrganizations.findUnique({
      where: {
        userId_organizationId: {
          userId,
          organizationId,
        },
      },
    });

    return userOrg?.role === 'tenant_admin';
  }

  /**
   * Check if user has access to organization
   */
  async hasOrganizationAccess(
    organizationId: string,
    userId: string
  ): Promise<boolean> {
    const userOrg = await this.prisma.userOrganizations.findUnique({
      where: {
        userId_organizationId: {
          userId,
          organizationId,
        },
      },
    });

    return !!userOrg && userOrg.isActive;
  }

  /**
   * Generate URL-friendly slug from name
   */
  private generateSlug(name: string): string {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  }

  /**
   * Format organization response
   */
  private formatOrganizationResponse(
    organization: Organization
  ): OrganizationResponseDto {
    return {
      id: organization.id,
      name: organization.name,
      description: organization.description,
      logo: organization.logo,
      website: organization.website,
      slug: organization.slug,
      isActive: organization.isActive,
      createdAt: organization.createdAt,
      updatedAt: organization.updatedAt,
      tenant: organization.tenant,
      members:
        organization.userOrganizations?.map((userOrg: any) => ({
          id: userOrg.user.id,
          name: userOrg.user.name,
          email: userOrg.user.email,
          role: userOrg.role,
          joinedAt: userOrg.joinedAt,
        })) || [],
      pendingInvites:
        organization.inviteTokens?.map((invite: React.FormEvent) => ({
          id: invite.id,
          email: invite.email,
          role: invite.role,
          expiresAt: invite.expiresAt,
          createdAt: invite.createdAt,
        })) || [],
    };
  }
}
