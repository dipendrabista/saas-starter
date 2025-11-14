/**
 * Wizard Steps API Routes
 * 
 * API endpoints for managing wizard steps
 */

import { NextRequest, NextResponse } from 'next/server';
import { WizardService } from '@/lib/wizard/wizard.service';
import { getCurrentUser } from '@/lib/auth';
import { logger } from '@/lib/logger';

const wizardService = new WizardService();

// POST /api/wizard/templates/[id]/steps - Add step to template
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser(request);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if user has permission to manage wizard steps
    if (!user.hasPermission('wizard:manage_steps')) {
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
    const step = await wizardService.addStep(params.id, body);

    return NextResponse.json({
      success: true,
      data: step
    }, { status: 201 });
  } catch (error) {
    logger.error('Failed to add wizard step', error as Error, {
      context: 'wizard-steps-api',
      details: { templateId: params.id }
    });
    
    return NextResponse.json(
      { error: 'Failed to add wizard step' },
      { status: 500 }
    );
  }
}
