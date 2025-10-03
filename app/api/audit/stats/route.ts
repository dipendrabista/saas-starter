/**
 * Audit Statistics API
 * 
 * Provides audit statistics and analytics
 */

import { NextRequest, NextResponse } from 'next/server';
import { audit } from '@/lib/audit/service';
import { createAuditContextFromHeaders } from '@/lib/audit/middleware';

/**
 * GET /api/audit/stats - Get audit statistics
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const tenantId = searchParams.get('tenantId');
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');

    // Create audit context
    const context = createAuditContextFromHeaders(request);

    // Build query for statistics
    const query: any = {
      limit: 1000, // Get more events for statistics
    };

    if (tenantId) query.tenantId = tenantId;
    if (startDate) query.startDate = new Date(startDate);
    if (endDate) query.endDate = new Date(endDate);

    // Get audit events for statistics
    const events = await audit.search(query);

    // Calculate statistics
    const stats = calculateAuditStats(events);

    // Log the statistics query
    await audit.logEvent(context, {
      action: 'audit.stats_queried',
      resource: 'audit',
      metadata: {
        query,
        statsGenerated: true,
      },
    });

    return NextResponse.json({
      success: true,
      data: stats,
    });
  } catch (error) {
    console.error('❌ Error fetching audit statistics:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch audit statistics' },
      { status: 500 }
    );
  }
}

/**
 * Calculate audit statistics from events
 */
function calculateAuditStats(events: any[]) {
  const now = new Date();
  const last24Hours = new Date(now.getTime() - 24 * 60 * 60 * 1000);
  const last7Days = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const last30Days = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

  // Filter events by time periods
  const events24h = events.filter(e => new Date(e.created) >= last24Hours);
  const events7d = events.filter(e => new Date(e.created) >= last7Days);
  const events30d = events.filter(e => new Date(e.created) >= last30Days);

  // Calculate action counts
  const actionCounts = events.reduce((acc, event) => {
    const action = event.action || 'unknown';
    acc[action] = (acc[action] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  // Calculate resource counts
  const resourceCounts = events.reduce((acc, event) => {
    const resource = event.fields?.resource || 'unknown';
    acc[resource] = (acc[resource] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  // Calculate actor counts
  const actorCounts = events.reduce((acc, event) => {
    const actorId = event.actor?.id || 'unknown';
    acc[actorId] = (acc[actorId] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  // Calculate severity distribution
  const severityCounts = events.reduce((acc, event) => {
    const severity = event.fields?.metadata?.severity || 'low';
    acc[severity] = (acc[severity] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  // Calculate hourly distribution for last 24 hours
  const hourlyDistribution = Array.from({ length: 24 }, (_, i) => {
    const hour = new Date(now.getTime() - (23 - i) * 60 * 60 * 1000);
    const hourStart = new Date(hour.getFullYear(), hour.getMonth(), hour.getDate(), hour.getHours());
    const hourEnd = new Date(hourStart.getTime() + 60 * 60 * 1000);
    
    const hourEvents = events24h.filter(e => {
      const eventTime = new Date(e.created);
      return eventTime >= hourStart && eventTime < hourEnd;
    });

    return {
      hour: hourStart.getHours(),
      count: hourEvents.length,
    };
  });

  // Calculate daily distribution for last 7 days
  const dailyDistribution = Array.from({ length: 7 }, (_, i) => {
    const day = new Date(now.getTime() - (6 - i) * 24 * 60 * 60 * 1000);
    const dayStart = new Date(day.getFullYear(), day.getMonth(), day.getDate());
    const dayEnd = new Date(dayStart.getTime() + 24 * 60 * 60 * 1000);
    
    const dayEvents = events7d.filter(e => {
      const eventTime = new Date(e.created);
      return eventTime >= dayStart && eventTime < dayEnd;
    });

    return {
      date: dayStart.toISOString().split('T')[0],
      count: dayEvents.length,
    };
  });

  // Get top actions
  const topActions = Object.entries(actionCounts)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 10)
    .map(([action, count]) => ({ action, count }));

  // Get top resources
  const topResources = Object.entries(resourceCounts)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 10)
    .map(([resource, count]) => ({ resource, count }));

  // Get top actors
  const topActors = Object.entries(actorCounts)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 10)
    .map(([actorId, count]) => ({ actorId, count }));

  // Calculate error rate
  const errorEvents = events.filter(e => e.fields?.metadata?.error === true);
  const errorRate = events.length > 0 ? (errorEvents.length / events.length) * 100 : 0;

  // Calculate average events per day
  const avgEventsPerDay = events30d.length / 30;

  return {
    summary: {
      totalEvents: events.length,
      events24h: events24h.length,
      events7d: events7d.length,
      events30d: events30d.length,
      errorRate: Math.round(errorRate * 100) / 100,
      avgEventsPerDay: Math.round(avgEventsPerDay * 100) / 100,
    },
    distributions: {
      severity: severityCounts,
      hourly: hourlyDistribution,
      daily: dailyDistribution,
    },
    topItems: {
      actions: topActions,
      resources: topResources,
      actors: topActors,
    },
    timeRanges: {
      last24Hours: {
        start: last24Hours.toISOString(),
        end: now.toISOString(),
        count: events24h.length,
      },
      last7Days: {
        start: last7Days.toISOString(),
        end: now.toISOString(),
        count: events7d.length,
      },
      last30Days: {
        start: last30Days.toISOString(),
        end: now.toISOString(),
        count: events30d.length,
      },
    },
  };
}
