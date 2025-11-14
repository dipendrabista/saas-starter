/**
 * Wizard Analytics API Routes
 * 
 * API endpoints for wizard analytics and statistics
 */

import { NextRequest, NextResponse } from 'next/server';
import { WizardService } from '@/lib/wizard/wizard.service';
import { getCurrentUser } from '@/lib/auth';
import { logger } from '@/lib/logger';

const wizardService = new WizardService();

// GET /api/wizard/analytics/template/[id] - Get template analytics
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser(request);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if user has permission to view analytics
    if (!user.hasPermission('wizard:view_analytics')) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const template = await wizardService.getTemplate(params.id);
    
    if (!template) {
      return NextResponse.json({ error: 'Template not found' }, { status: 404 });
    }

    // Check if user owns this template or has access
    if (template.createdBy !== user.id && template.tenantId !== user.tenantId) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const analytics = await wizardService.getTemplateAnalytics(params.id);

    return NextResponse.json({
      success: true,
      data: analytics
    });
  } catch (error) {
    logger.error('Failed to get template analytics', error as Error, {
      context: 'wizard-analytics-api',
      details: { templateId: params.id }
    });
    
    return NextResponse.json(
      { error: 'Failed to fetch template analytics' },
      { status: 500 }
    );
  }
}
