/**
 * Mobile API
 * 
 * Provides mobile-specific onboarding endpoints
 */

import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { logger } from '@/lib/logger';

export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const url = new URL(request.url);
    const userAgent = request.headers.get('user-agent') || '';
    
    // Detect mobile device
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(userAgent);
    
    // Mock mobile-specific data
    const mobileData = {
      isMobile,
      deviceType: isMobile ? 'mobile' : 'desktop',
      touchSupport: true,
      orientation: 'portrait',
      screenSize: isMobile ? 'small' : 'large',
      gestures: ['swipe', 'pinch', 'tap'],
      optimizations: [
        'Touch-friendly buttons',
        'Swipe navigation',
        'Responsive images',
        'Mobile-first design'
      ],
      recommendations: [
        'Enable haptic feedback',
        'Implement gesture navigation',
        'Optimize for one-handed use'
      ]
    };
    
    return NextResponse.json({
      success: true,
      data: mobileData
    });
  } catch (error) {
    logger.error('Failed to get mobile data', error);
    return NextResponse.json(
      { error: 'Failed to fetch mobile data' },
      { status: 500 }
    );
  }
}
