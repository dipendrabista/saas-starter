/**
 * Wizard Templates API Routes
 * 
 * API endpoints for managing wizard templates
 */

import { NextRequest, NextResponse } from 'next/server';
import { WizardService } from '@/lib/wizard/wizard.service';
import { getCurrentUser } from '@/lib/auth';
import { logger } from '@/lib/logger';

const wizardService = new WizardService();

// GET /api/wizard/templates - Get all templates
export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser(request);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');
    const isActive = searchParams.get('isActive');
    const isPublic = searchParams.get('isPublic');
    const limit = parseInt(searchParams.get('limit') || '20');
    const offset = parseInt(searchParams.get('offset') || '0');

    const filters = {
      ...(category && { category }),
      ...(isActive !== null && { isActive: isActive === 'true' }),
      ...(isPublic !== null && { isPublic: isPublic === 'true' }),
      tenantId: user.tenantId,
      limit,
      offset
    };

    const templates = await wizardService.getTemplates(filters);

    return NextResponse.json({
      success: true,
      data: templates,
      pagination: {
        limit,
        offset,
        hasMore: templates.length === limit
      }
    });
  } catch (error) {
    logger.error('Failed to get wizard templates', error as Error, {
      context: 'wizard-templates-api'
    });
    
    return NextResponse.json(
      { error: 'Failed to fetch wizard templates' },
      { status: 500 }
    );
  }
}

// POST /api/wizard/templates - Create new template
export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser(request);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if user has permission to create wizard templates
    if (!user.hasPermission('wizard:create_template')) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const body = await request.json();
    const templateData = {
      ...body,
      createdBy: user.id,
      tenantId: user.tenantId
    };

    const template = await wizardService.createTemplate(templateData);

    return NextResponse.json({
      success: true,
      data: template
    }, { status: 201 });
  } catch (error) {
    logger.error('Failed to create wizard template', error as Error, {
      context: 'wizard-templates-api'
    });
    
    return NextResponse.json(
      { error: 'Failed to create wizard template' },
      { status: 500 }
    );
  }
}
