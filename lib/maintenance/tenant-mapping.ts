/**
 * Tenant Mapping Service
 * 
 * Handles tenant ID resolution from subdomains
 * In production, this should be cached and updated periodically
 */

import { PrismaClient } from '@prisma/client';
import { logger } from '@/lib/logger';

// Cache for tenant mapping to avoid database calls on every request
let tenantMappingCache: Record<string, string> = {};
let cacheExpiry = 0;
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

export async function getTenantIdFromSubdomain(subdomain: string): Promise<string | null> {
  try {
    // Check cache first
    if (Date.now() < cacheExpiry && tenantMappingCache[subdomain]) {
      return tenantMappingCache[subdomain];
    }

    // If cache is expired or subdomain not found, refresh cache
    if (Date.now() >= cacheExpiry) {
      await refreshTenantMappingCache();
    }

    return tenantMappingCache[subdomain] || null;
  } catch (error) {
    logger.error('Failed to get tenant ID from subdomain', error as Error, {
      context: 'getTenantIdFromSubdomain',
      details: { subdomain }
    });
    return null;
  }
}

async function refreshTenantMappingCache(): Promise<void> {
  try {
    const prisma = new PrismaClient();
    
    const tenants = await prisma.tenant.findMany({
      select: {
        id: true,
        subdomain: true
      },
      where: {
        subdomain: {
          not: null
        },
        isActive: true
      }
    });

    // Build new cache
    const newCache: Record<string, string> = {};
    tenants.forEach(tenant => {
      if (tenant.subdomain) {
        newCache[tenant.subdomain] = tenant.id;
      }
    });

    tenantMappingCache = newCache;
    cacheExpiry = Date.now() + CACHE_DURATION;

    logger.info('Tenant mapping cache refreshed', {
      context: 'refreshTenantMappingCache',
      details: {
        tenantCount: tenants.length,
        cacheExpiry: new Date(cacheExpiry).toISOString()
      }
    });

    await prisma.$disconnect();
  } catch (error) {
    logger.error('Failed to refresh tenant mapping cache', error as Error, {
      context: 'refreshTenantMappingCache'
    });
  }
}

// For development/testing - fallback to hardcoded mapping
export function getTenantIdFromSubdomainDev(subdomain: string): string | null {
  const devMapping: Record<string, string> = {
    'punojbista55': 'cmgi1f61b0000ww14wijsci17',
    'demo': 'cmgix5sk50000wyxxz3vqfntt',
    'super': 'cmgix5skc0001wyxxunxp77rr',
    'dipendrabista': 'cmgry49pp0002lgxvdhrial45',
  };
  
  return devMapping[subdomain] || null;
}
