/**
 * Wizard Instances API Routes
 * 
 * API endpoints for managing wizard instances
 */

import { NextRequest, NextResponse } from 'next/server';
import { WizardService } from '@/lib/wizard/wizard.service';
import { getCurrentUser } from '@/lib/auth';
import { logger } from '@/lib/logger';

const wizardService = new WizardService();

// GET /api/wizard/instances - Get user's wizard instances
export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser(request);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const instances = await wizardService.getUserInstances(user.id, user.tenantId);

    return NextResponse.json({
      success: true,
      data: instances
    });
  } catch (error) {
    logger.error('Failed to get wizard instances', error as Error, {
      context: 'wizard-instances-api'
    });
    
    return NextResponse.json(
      { error: 'Failed to fetch wizard instances' },
      { status: 500 }
    );
  }
}

// POST /api/wizard/instances - Create new wizard instance
export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser(request);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const instanceData = {
      ...body,
      userId: user.id,
      tenantId: user.tenantId
    };

    const instance = await wizardService.createInstance(instanceData);

    return NextResponse.json({
      success: true,
      data: instance
    }, { status: 201 });
  } catch (error) {
    logger.error('Failed to create wizard instance', error as Error, {
      context: 'wizard-instances-api'
    });
    
    return NextResponse.json(
      { error: 'Failed to create wizard instance' },
      { status: 500 }
    );
  }
}
