/**
 * Wizard Categories API Routes
 * 
 * API endpoints for wizard categories and public templates
 */

import { NextRequest, NextResponse } from 'next/server';
import { WizardService } from '@/lib/wizard/wizard.service';
import { getCurrentUser } from '@/lib/auth';
import { logger } from '@/lib/logger';

const wizardService = new WizardService();

// GET /api/wizard/categories - Get all categories
export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser(request);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const categories = await wizardService.getCategories();

    return NextResponse.json({
      success: true,
      data: categories
    });
  } catch (error) {
    logger.error('Failed to get wizard categories', error as Error, {
      context: 'wizard-categories-api'
    });
    
    return NextResponse.json(
      { error: 'Failed to fetch wizard categories' },
      { status: 500 }
    );
  }
}
