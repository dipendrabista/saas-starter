/**
 * Individual Wizard Instance API Routes
 * 
 * API endpoints for managing individual wizard instances
 */

import { NextRequest, NextResponse } from 'next/server';
import { WizardService } from '@/lib/wizard/wizard.service';
import { getCurrentUser } from '@/lib/auth';
import { logger } from '@/lib/logger';

const wizardService = new WizardService();

// GET /api/wizard/instances/[id] - Get specific instance
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser(request);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const instance = await wizardService.getInstance(params.id);
    
    if (!instance) {
      return NextResponse.json({ error: 'Instance not found' }, { status: 404 });
    }

    // Check if user owns this instance
    if (instance.userId !== user.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    return NextResponse.json({
      success: true,
      data: instance
    });
  } catch (error) {
    logger.error('Failed to get wizard instance', error as Error, {
      context: 'wizard-instance-api',
      details: { instanceId: params.id }
    });
    
    return NextResponse.json(
      { error: 'Failed to fetch wizard instance' },
      { status: 500 }
    );
  }
}

// PUT /api/wizard/instances/[id] - Update instance
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser(request);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const instance = await wizardService.getInstance(params.id);
    
    if (!instance) {
      return NextResponse.json({ error: 'Instance not found' }, { status: 404 });
    }

    // Check if user owns this instance
    if (instance.userId !== user.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const body = await request.json();
    const updatedInstance = await wizardService.updateInstance(params.id, body);

    return NextResponse.json({
      success: true,
      data: updatedInstance
    });
  } catch (error) {
    logger.error('Failed to update wizard instance', error as Error, {
      context: 'wizard-instance-api',
      details: { instanceId: params.id }
    });
    
    return NextResponse.json(
      { error: 'Failed to update wizard instance' },
      { status: 500 }
    );
  }
}

// POST /api/wizard/instances/[id]/complete-step - Complete a step
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser(request);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const instance = await wizardService.getInstance(params.id);
    
    if (!instance) {
      return NextResponse.json({ error: 'Instance not found' }, { status: 404 });
    }

    // Check if user owns this instance
    if (instance.userId !== user.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const body = await request.json();
    const { stepId, data } = body;

    if (!stepId) {
      return NextResponse.json({ error: 'Step ID is required' }, { status: 400 });
    }

    const instanceStep = await wizardService.completeInstanceStep(params.id, stepId, data);

    return NextResponse.json({
      success: true,
      data: instanceStep
    });
  } catch (error) {
    logger.error('Failed to complete wizard step', error as Error, {
      context: 'wizard-instance-api',
      details: { instanceId: params.id }
    });
    
    return NextResponse.json(
      { error: 'Failed to complete wizard step' },
      { status: 500 }
    );
  }
}

// POST /api/wizard/instances/[id]/skip-step - Skip a step
export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser(request);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const instance = await wizardService.getInstance(params.id);
    
    if (!instance) {
      return NextResponse.json({ error: 'Instance not found' }, { status: 404 });
    }

    // Check if user owns this instance
    if (instance.userId !== user.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const body = await request.json();
    const { stepId } = body;

    if (!stepId) {
      return NextResponse.json({ error: 'Step ID is required' }, { status: 400 });
    }

    const instanceStep = await wizardService.skipInstanceStep(params.id, stepId);

    return NextResponse.json({
      success: true,
      data: instanceStep
    });
  } catch (error) {
    logger.error('Failed to skip wizard step', error as Error, {
      context: 'wizard-instance-api',
      details: { instanceId: params.id }
    });
    
    return NextResponse.json(
      { error: 'Failed to skip wizard step' },
      { status: 500 }
    );
  }
}
