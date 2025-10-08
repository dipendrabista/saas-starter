/**
 * Swagger API Route
 *
 * Serves the OpenAPI/Swagger specification
 */

import { NextResponse } from 'next/server';
import { swaggerSpec } from '@/lib/swagger/config';

export async function GET() {
  try {
    return NextResponse.json(swaggerSpec);
  } catch (error) {
    console.error('Error serving Swagger spec:', error);
    return NextResponse.json(
      { error: 'Failed to load API documentation' },
      { status: 500 }
    );
  }
}
