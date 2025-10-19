/**
 * Swagger API Route
 *
 * Serves the OpenAPI/Swagger specification
 */

import { NextResponse } from 'next/server';
import { swaggerSpec } from '@/lib/swagger/config';
import { logger } from '@/lib/logger';

export async function GET() {
  try {
    return NextResponse.json(swaggerSpec);
  } catch (error) {
    logger.error('Error serving Swagger spec:', error as Error);
    return NextResponse.json(
      { error: 'Failed to load API documentation' },
      { status: 500 }
    );
  }
}
