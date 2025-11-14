/**
 * Public Wizard Templates API Routes
 * 
 * API endpoints for public wizard templates
 */

import { NextRequest, NextResponse } from 'next/server';
import { WizardService } from '@/lib/wizard/wizard.service';
import { getCurrentUser } from '@/lib/auth';
import { logger } from '@/lib/logger';

const wizardService = new WizardService();

// GET /api/wizard/public - Get public templates
export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser(request);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const templates = await wizardService.getPublicTemplates();

    return NextResponse.json({
      success: true,
      data: templates
    });
  } catch (error) {
    logger.error('Failed to get public wizard templates', error as Error, {
      context: 'wizard-public-api'
    });
    
    return NextResponse.json(
      { error: 'Failed to fetch public wizard templates' },
      { status: 500 }
    );
  }
}
