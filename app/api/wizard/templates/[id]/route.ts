/**
 * Individual Wizard Template API Routes
 * 
 * API endpoints for managing individual wizard templates
 */

import { NextRequest, NextResponse } from 'next/server';
import { WizardService } from '@/lib/wizard/wizard.service';
import { getCurrentUser } from '@/lib/auth';
import { logger } from '@/lib/logger';

const wizardService = new WizardService();

// GET /api/wizard/templates/[id] - Get specific template
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser(request);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const template = await wizardService.getTemplate(params.id);
    
    if (!template) {
      return NextResponse.json({ error: 'Template not found' }, { status: 404 });
    }

    // Check if user can access this template
    if (!template.isPublic && template.createdBy !== user.id && template.tenantId !== user.tenantId) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    return NextResponse.json({
      success: true,
      data: template
    });
  } catch (error) {
    logger.error('Failed to get wizard template', error as Error, {
      context: 'wizard-template-api',
      details: { templateId: params.id }
    });
    
    return NextResponse.json(
      { error: 'Failed to fetch wizard template' },
      { status: 500 }
    );
  }
}

// PUT /api/wizard/templates/[id] - Update template
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser(request);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if user has permission to update wizard templates
    if (!user.hasPermission('wizard:update_template')) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const template = await wizardService.getTemplate(params.id);
    
    if (!template) {
      return NextResponse.json({ error: 'Template not found' }, { status: 404 });
    }

    // Check if user owns this template
    if (template.createdBy !== user.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const body = await request.json();
    const updatedTemplate = await wizardService.updateTemplate(params.id, body);

    return NextResponse.json({
      success: true,
      data: updatedTemplate
    });
  } catch (error) {
    logger.error('Failed to update wizard template', error as Error, {
      context: 'wizard-template-api',
      details: { templateId: params.id }
    });
    
    return NextResponse.json(
      { error: 'Failed to update wizard template' },
      { status: 500 }
    );
  }
}

// DELETE /api/wizard/templates/[id] - Delete template
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser(request);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if user has permission to delete wizard templates
    if (!user.hasPermission('wizard:delete_template')) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const template = await wizardService.getTemplate(params.id);
    
    if (!template) {
      return NextResponse.json({ error: 'Template not found' }, { status: 404 });
    }

    // Check if user owns this template
    if (template.createdBy !== user.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    await wizardService.deleteTemplate(params.id);

    return NextResponse.json({
      success: true,
      message: 'Template deleted successfully'
    });
  } catch (error) {
    logger.error('Failed to delete wizard template', error as Error, {
      context: 'wizard-template-api',
      details: { templateId: params.id }
    });
    
    return NextResponse.json(
      { error: 'Failed to delete wizard template' },
      { status: 500 }
    );
  }
}
