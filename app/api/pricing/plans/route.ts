/**
 * Pricing Plans API Route
 *
 * Database-driven pricing plans with dynamic configuration
 */

import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { audit, createAuditContextFromHeaders } from '@/lib/audit/service';
import { AUDIT_EVENTS } from '@/lib/audit/types';
import { logger } from '@/lib/logger';

const prisma = new PrismaClient();

// GET /api/pricing/plans - Get pricing plans
export async function GET(request: NextRequest) {
  try {
    // Create audit context
    const auditContext = createAuditContextFromHeaders(request);

    // Fetch pricing plans from database
    const plans = await prisma.pricingPlan.findMany({
      where: {
        isActive: true,
      },
      orderBy: {
        sortOrder: 'asc',
      },
      include: {
        features_rel: {
          where: {
            isActive: true,
          },
          orderBy: {
            sortOrder: 'asc',
          },
        },
      },
    });

    // If no plans in database, return default plans
    if (plans.length === 0) {
      const defaultPlans = [
        {
          id: 'free',
          name: 'Free',
          description: 'Perfect for getting started',
          price: 0,
          period: 'forever' as const,
          currency: 'USD',
          features: [
            'Up to 5 projects',
            'Basic analytics',
            'Email support',
            'Community access',
          ],
          limitations: [
            'No custom domains',
            'No API access',
            'Limited storage',
          ],
          cta: 'Get started',
          popular: false,
          recommended: false,
          maxUsers: 5,
          maxProjects: 5,
          storage: '1GB',
          support: 'Email',
          customDomain: false,
          apiAccess: false,
          sso: false,
          priority: false,
          sla: 'None',
          trialDays: 0,
          metadata: {},
        },
        {
          id: 'pro',
          name: 'Pro',
          description: 'For growing businesses',
          price: 29,
          period: 'month' as const,
          currency: 'USD',
          features: [
            'Unlimited projects',
            'Advanced analytics',
            'Priority support',
            'Custom domains',
            'API access',
            'Team collaboration',
          ],
          limitations: [],
          cta: 'Start free trial',
          popular: true,
          recommended: false,
          maxUsers: -1,
          maxProjects: -1,
          storage: '100GB',
          support: 'Priority',
          customDomain: true,
          apiAccess: true,
          sso: false,
          priority: true,
          sla: '99.9%',
          trialDays: 14,
          metadata: {},
        },
        {
          id: 'enterprise',
          name: 'Enterprise',
          description: 'For large organizations',
          price: 99,
          period: 'month' as const,
          currency: 'USD',
          features: [
            'Everything in Pro',
            'Dedicated support',
            'Custom integrations',
            'SSO authentication',
            'Advanced security',
            'SLA guarantee',
          ],
          limitations: [],
          cta: 'Contact sales',
          popular: false,
          recommended: true,
          maxUsers: -1,
          maxProjects: -1,
          storage: 'Unlimited',
          support: 'Dedicated',
          customDomain: true,
          apiAccess: true,
          sso: true,
          priority: true,
          sla: '99.99%',
          trialDays: 30,
          metadata: {},
        },
      ];

      // Log pricing plans access
      await audit.log(
        auditContext,
        'pricing.plans_accessed',
        true,
        'Pricing',
        undefined,
        'Pricing Plans',
        {
          plansCount: defaultPlans.length,
          source: 'default',
        }
      );

      return NextResponse.json({
        success: true,
        plans: defaultPlans,
        config: {
          showAnnualDiscount: true,
          annualDiscountPercentage: 20,
          currency: 'USD',
          trialDays: 14,
          features: [
            {
              id: 'projects',
              name: 'Projects',
              description: 'Create and manage projects',
              category: 'core' as const,
              icon: 'folder',
            },
            {
              id: 'analytics',
              name: 'Analytics',
              description: 'Track performance and insights',
              category: 'core' as const,
              icon: 'chart',
            },
            {
              id: 'support',
              name: 'Support',
              description: 'Get help when you need it',
              category: 'core' as const,
              icon: 'help',
            },
            {
              id: 'api',
              name: 'API Access',
              description: 'Integrate with external systems',
              category: 'advanced' as const,
              icon: 'code',
            },
            {
              id: 'sso',
              name: 'SSO',
              description: 'Single sign-on authentication',
              category: 'enterprise' as const,
              icon: 'shield',
            },
          ],
        },
      });
    }

    // Transform database plans to frontend format
    const transformedPlans = plans.map((plan) => ({
      id: plan.id,
      name: plan.name,
      description: plan.description,
      price: plan.price,
      period: plan.billingPeriod as 'month' | 'year' | 'forever',
      currency: plan.currency,
      features: plan.features.map((feature) => feature.name),
      limitations: plan.limitations || [],
      cta: plan.ctaText,
      popular: plan.isPopular,
      recommended: plan.isRecommended,
      stripePriceId: plan.stripePriceId,
      stripeProductId: plan.stripeProductId,
      maxUsers: plan.maxUsers,
      maxProjects: plan.maxProjects,
      storage: plan.storageLimit,
      support: plan.supportLevel,
      customDomain: plan.customDomain,
      apiAccess: plan.apiAccess,
      sso: plan.ssoEnabled,
      priority: plan.prioritySupport,
      sla: plan.sla,
      trialDays: plan.trialDays,
      discount: plan.annualDiscount
        ? {
            percentage: plan.annualDiscount,
            description: `Save ${plan.annualDiscount}% annually`,
          }
        : undefined,
      metadata: plan.metadata || {},
    }));

    // Get pricing configuration
    const config = await prisma.pricingConfig.findFirst({
      where: {
        isActive: true,
      },
    });

    const defaultConfig = {
      showAnnualDiscount: true,
      annualDiscountPercentage: 20,
      currency: 'USD',
      trialDays: 14,
      features: [
        {
          id: 'projects',
          name: 'Projects',
          description: 'Create and manage projects',
          category: 'core' as const,
          icon: 'folder',
        },
        {
          id: 'analytics',
          name: 'Analytics',
          description: 'Track performance and insights',
          category: 'core' as const,
          icon: 'chart',
        },
        {
          id: 'support',
          name: 'Support',
          description: 'Get help when you need it',
          category: 'core' as const,
          icon: 'help',
        },
        {
          id: 'api',
          name: 'API Access',
          description: 'Integrate with external systems',
          category: 'advanced' as const,
          icon: 'code',
        },
        {
          id: 'sso',
          name: 'SSO',
          description: 'Single sign-on authentication',
          category: 'enterprise' as const,
          icon: 'shield',
        },
      ],
    };

    // Log pricing plans access
    await audit.log(
      auditContext,
      'pricing.plans_accessed',
      true,
      'Pricing',
      undefined,
      'Pricing Plans',
      {
        plansCount: transformedPlans.length,
        source: 'database',
      }
    );

    return NextResponse.json({
      success: true,
      plans: transformedPlans,
      config: config
        ? {
            showAnnualDiscount: config.showAnnualDiscount,
            annualDiscountPercentage: config.annualDiscountPercentage,
            currency: config.currency,
            trialDays: config.trialDays,
            features: defaultConfig.features, // Could be stored in DB too
          }
        : defaultConfig,
    });
  } catch (error) {
    logger.error('Error fetching pricing plans:', error as Error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch pricing plans',
      },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
