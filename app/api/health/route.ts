/**
 * Health Check API Route
 * 
 * Provides health status for the application and its dependencies.
 * Used by load balancers and monitoring systems.
 */

import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function GET(request: NextRequest) {
  const startTime = Date.now();
  
  try {
    // Check database connectivity
    await prisma.$queryRaw`SELECT 1`;
    const dbResponseTime = Date.now() - startTime;

    // Check Redis connectivity (if configured)
    let redisStatus = 'not_configured';
    let redisResponseTime = 0;
    
    if (process.env.REDIS_URL) {
      try {
        const redisStartTime = Date.now();
        // Add Redis check here if you implement Redis
        redisResponseTime = Date.now() - redisStartTime;
        redisStatus = 'healthy';
      } catch (error) {
        redisStatus = 'unhealthy';
      }
    }

    // Check email service (if configured)
    let emailStatus = 'not_configured';
    if (process.env.EMAIL_API_KEY || process.env.SMTP_HOST) {
      emailStatus = 'configured';
    }

    // Check Stripe (if configured)
    let stripeStatus = 'not_configured';
    if (process.env.STRIPE_SECRET_KEY) {
      stripeStatus = 'configured';
    }

    const health = {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      version: process.env.npm_package_version || '1.0.0',
      environment: process.env.NODE_ENV || 'development',
      services: {
        database: {
          status: 'healthy',
          responseTime: `${dbResponseTime}ms`,
        },
        redis: {
          status: redisStatus,
          responseTime: redisResponseTime > 0 ? `${redisResponseTime}ms` : 'N/A',
        },
        email: {
          status: emailStatus,
        },
        stripe: {
          status: stripeStatus,
        },
      },
      system: {
        memory: {
          used: Math.round(process.memoryUsage().heapUsed / 1024 / 1024),
          total: Math.round(process.memoryUsage().heapTotal / 1024 / 1024),
          unit: 'MB',
        },
        cpu: process.cpuUsage(),
      },
    };

    return NextResponse.json(health, { status: 200 });
  } catch (error) {
    const health = {
      status: 'unhealthy',
      timestamp: new Date().toISOString(),
      error: error instanceof Error ? error.message : 'Unknown error',
      services: {
        database: {
          status: 'unhealthy',
          error: error instanceof Error ? error.message : 'Database connection failed',
        },
      },
    };

    return NextResponse.json(health, { status: 503 });
  } finally {
    await prisma.$disconnect();
  }
}
