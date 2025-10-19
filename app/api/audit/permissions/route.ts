/**
 * Audit Permissions API
 * 
 * Returns current user's audit permissions for dynamic UI rendering
 */

import { NextRequest, NextResponse } from 'next/server';
import jwtService from '@/lib/auth/jwt.service';
import { getAuditPermissions, getAuditPermissionsByRole } from '@/lib/audit/permissions';
import { logger } from '@/lib/logger';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    // Get user from token
    const authHeader = request.headers.get('Authorization');
    const token =
      authHeader?.split(' ')[1] || request.cookies.get('token')?.value;

    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const user = await jwtService.getUserFromToken(token);

    if (!user) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }

    // Get audit permissions
    // Use role-based fallback for quick response
    const permissions = getAuditPermissionsByRole(user.role);
    
    // Optionally, fetch from database for more accurate permissions
    // const permissions = await getAuditPermissions(user.id);

    return NextResponse.json({
      userId: user.id,
      userRole: user.role,
      permissions,
      features: {
        // UI feature flags based on permissions
        showAuditDashboard: permissions.canViewAuditLogs,
        showSearchBar: permissions.canSearchAudit,
        showFilters: permissions.canFilterAudit,
        showExportButton: permissions.canExportCSV || permissions.canExportJSON || permissions.canExportExcel,
        showAnalyticsTab: permissions.canViewAnalytics,
        showTenantComparison: permissions.canCompareTenants,
        showSensitiveData: permissions.canViewSensitiveData,
        showDetailsButton: permissions.canViewDetails,
        exportFormats: {
          csv: permissions.canExportCSV,
          json: permissions.canExportJSON,
          excel: permissions.canExportExcel,
        },
      },
    });
  } catch (error: unknown) {
    logger.error('Failed to fetch audit permissions:', error as Error);
    return NextResponse.json(
      {
        error: 'Failed to fetch audit permissions',
        details: process.env.NODE_ENV === 'development' ? error.message : undefined,
      },
      { status: 500 }
    );
  }
}

