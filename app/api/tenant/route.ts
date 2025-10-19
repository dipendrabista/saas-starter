/**
 * Tenant Management API Route
 *
 * Handles tenant CRUD operations and tenant information updates
 */

import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { withAuth } from '@/lib/auth/middleware';
import { logger } from '@/lib/logger';

const prisma = new PrismaClient();

// GET /api/tenant - Get current user's tenant information
export const GET = withAuth(
  async (request, authContext) => {
    try {
      const user = authContext.user;

      if (!user.tenantId) {
        return NextResponse.json(
          { success: false, error: 'User does not have a tenant' },
          { status: 404 }
        );
      }

      // Get tenant information
      const tenant = await prisma.tenant.findUnique({
        where: { id: user.tenantId },
      });

      if (!tenant) {
        return NextResponse.json(
          { success: false, error: 'Tenant not found' },
          { status: 404 }
        );
      }

      // Get tenant settings separately
      const tenantSettings = await prisma.tenantSetting.findMany({
        where: { tenantId: user.tenantId },
      });

      // Format tenant settings
      const formattedSettings: { [key: string]: unknown} = {};
      tenantSettings.forEach((setting) => {
        let value = setting.value;
        if (setting.type === 'JSON') {
          try {
            value = JSON.parse(setting.value);
          } catch (e) {
            // Keep as string if JSON parsing fails
          }
        } else if (setting.type === 'NUMBER') {
          value = Number(setting.value);
        } else if (setting.type === 'BOOLEAN') {
          value = setting.value === 'true';
        }
        formattedSettings[setting.key] = value;
      });

      return NextResponse.json({
        success: true,
        data: {
          id: tenant.id,
          name: tenant.name,
          slug: tenant.slug,
          domain: tenant.domain,
          subdomain: tenant.subdomain,
          logo: tenant.logo,
          subscription: tenant.subscription,
          isActive: tenant.isActive,
          trialEndsAt: tenant.trialEndsAt?.toISOString() || null,
          createdAt: tenant.createdAt.toISOString(),
          updatedAt: tenant.updatedAt.toISOString(),
          settings: formattedSettings,
        },
      });
    } catch (error: unknown) {
      logger.error('Error fetching tenant:', error as Error);
      return NextResponse.json(
        { success: false, error: 'Failed to fetch tenant information' },
        { status: 500 }
      );
    }
  },
  { requiredRole: 'tenant_admin' }
);

// PUT /api/tenant - Update tenant information
export const PUT = withAuth(
  async (request, authContext) => {
    try {
      const user = authContext.user;

      if (!user.tenantId) {
        return NextResponse.json(
          { success: false, error: 'User does not have a tenant' },
          { status: 404 }
        );
      }

      // Check if user is tenant admin
      if (user.role !== 'tenant_admin' && user.role !== 'super_admin') {
        return NextResponse.json(
          {
            success: false,
            error: 'Insufficient permissions to update tenant',
          },
          { status: 403 }
        );
      }

      const body = await request.json();
      const { name, slug, domain, subdomain, logo, settings } = body;

      // Check if slug is being changed and if it's unique
      if (slug) {
        const existingTenant = await prisma.tenant.findFirst({
          where: {
            slug: slug,
            id: { not: user.tenantId },
          },
        });

        if (existingTenant) {
          return NextResponse.json(
            { success: false, error: 'Tenant slug already exists' },
            { status: 400 }
          );
        }
      }

      // Update tenant information
      const updatedTenant = await prisma.tenant.update({
        where: { id: user.tenantId },
        data: {
          name: name || undefined,
          slug: slug || undefined,
          domain: domain || undefined,
          subdomain: subdomain || undefined,
          logo: logo || undefined,
        },
        include: {
          settings: true,
        },
      });

      // Update tenant settings if provided
      if (settings && typeof settings === 'object') {
        for (const [key, value] of Object.entries(settings)) {
          const stringValue =
            typeof value === 'object' ? JSON.stringify(value) : String(value);
          const type =
            typeof value === 'object'
              ? 'JSON'
              : typeof value === 'number'
                ? 'NUMBER'
                : typeof value === 'boolean'
                  ? 'BOOLEAN'
                  : 'STRING';

          await prisma.tenantSetting.upsert({
            where: {
              tenantId_key: {
                tenantId: user.tenantId,
                key: key,
              },
            },
            update: {
              value: stringValue,
              type: type,
            },
            create: {
              tenantId: user.tenantId,
              key: key,
              value: stringValue,
              type: type,
              category: 'GENERAL',
            },
          });
        }
      }

      // Format updated settings
      const formattedSettings: { [key: string]: unknown} = {};
      updatedTenant.settings.forEach((setting) => {
        let value = setting.value;
        if (setting.type === 'JSON') {
          try {
            value = JSON.parse(setting.value);
          } catch (e) {
            // Keep as string if JSON parsing fails
          }
        } else if (setting.type === 'NUMBER') {
          value = Number(setting.value);
        } else if (setting.type === 'BOOLEAN') {
          value = setting.value === 'true';
        }
        formattedSettings[setting.key] = value;
      });

      return NextResponse.json({
        success: true,
        data: {
          id: updatedTenant.id,
          name: updatedTenant.name,
          slug: updatedTenant.slug,
          domain: updatedTenant.domain,
          subdomain: updatedTenant.subdomain,
          logo: updatedTenant.logo,
          subscription: updatedTenant.subscription,
          isActive: updatedTenant.isActive,
          trialEndsAt: updatedTenant.trialEndsAt?.toISOString() || null,
          createdAt: updatedTenant.createdAt.toISOString(),
          updatedAt: updatedTenant.updatedAt.toISOString(),
          settings: formattedSettings,
        },
        message: 'Tenant information updated successfully',
      });
    } catch (error: unknown) {
      logger.error('Error updating tenant:', error as Error);
      return NextResponse.json(
        { success: false, error: 'Failed to update tenant information' },
        { status: 500 }
      );
    }
  },
  { requiredRole: 'tenant_admin' }
);
