/**
 * Onboarding Monitoring Service
 * 
 * Real-time monitoring and alerting for onboarding system
 */

import { prisma } from '@/lib/db';
import { logger } from '@/lib/logger';

export interface MonitoringMetrics {
  activeUsers: number;
  completionRate: number;
  averageTime: number;
  errorRate: number;
  performanceScore: number;
  userSatisfaction: number;
  systemHealth: 'healthy' | 'warning' | 'critical';
}

export interface Alert {
  id: string;
  type: 'error' | 'warning' | 'info' | 'success';
  severity: 'low' | 'medium' | 'high' | 'critical';
  title: string;
  message: string;
  timestamp: Date;
  resolved: boolean;
  resolvedAt?: Date;
  metadata?: any;
}

export interface SystemHealth {
  status: 'healthy' | 'warning' | 'critical';
  uptime: number;
  responseTime: number;
  errorRate: number;
  memoryUsage: number;
  cpuUsage: number;
  databaseConnections: number;
  cacheHitRate: number;
}

export interface RealTimeEvent {
  id: string;
  type: 'user_action' | 'system_event' | 'error' | 'performance';
  userId?: string;
  action: string;
  data: any;
  timestamp: Date;
  severity: 'low' | 'medium' | 'high' | 'critical';
}

export class OnboardingMonitoringService {
  private alerts: Alert[] = [];
  private events: RealTimeEvent[] = [];
  private metrics: MonitoringMetrics | null = null;
  private healthCheckInterval: NodeJS.Timeout | null = null;
  private eventListeners: Map<string, Function[]> = new Map();

  constructor() {
    this.startHealthMonitoring();
    this.startEventCollection();
  }

  /**
   * Start health monitoring
   */
  private startHealthMonitoring(): void {
    this.healthCheckInterval = setInterval(async () => {
      try {
        await this.performHealthCheck();
        await this.collectMetrics();
        await this.checkAlerts();
      } catch (error) {
        logger.error('Health monitoring error', error);
      }
    }, 30000); // Every 30 seconds
  }

  /**
   * Start event collection
   */
  private startEventCollection(): void {
    // This would be implemented with actual event collection
    logger.info('Event collection started');
  }

  /**
   * Perform health check
   */
  private async performHealthCheck(): Promise<SystemHealth> {
    const start = Date.now();
    
    try {
      // Test database connection
      await prisma.$queryRaw`SELECT 1`;
      
      // Test cache
      const cacheTest = await this.testCache();
      
      // Get system metrics
      const systemMetrics = await this.getSystemMetrics();
      
      const responseTime = Date.now() - start;
      
      const health: SystemHealth = {
        status: this.determineHealthStatus(responseTime, systemMetrics),
        uptime: process.uptime(),
        responseTime,
        errorRate: systemMetrics.errorRate,
        memoryUsage: systemMetrics.memoryUsage,
        cpuUsage: systemMetrics.cpuUsage,
        databaseConnections: systemMetrics.databaseConnections,
        cacheHitRate: cacheTest.hitRate
      };

      // Emit health update event
      this.emitEvent('system_health_update', health);
      
      return health;
    } catch (error) {
      logger.error('Health check failed', error);
      
      const health: SystemHealth = {
        status: 'critical',
        uptime: process.uptime(),
        responseTime: Date.now() - start,
        errorRate: 1.0,
        memoryUsage: 0,
        cpuUsage: 0,
        databaseConnections: 0,
        cacheHitRate: 0
      };

      this.emitEvent('system_health_critical', health);
      return health;
    }
  }

  /**
   * Collect real-time metrics
   */
  private async collectMetrics(): Promise<MonitoringMetrics> {
    try {
      const [
        activeUsers,
        completionRate,
        averageTime,
        errorRate,
        performanceScore,
        userSatisfaction
      ] = await Promise.all([
        this.getActiveUsers(),
        this.getCompletionRate(),
        this.getAverageTime(),
        this.getErrorRate(),
        this.getPerformanceScore(),
        this.getUserSatisfaction()
      ]);

      const metrics: MonitoringMetrics = {
        activeUsers,
        completionRate,
        averageTime,
        errorRate,
        performanceScore,
        userSatisfaction,
        systemHealth: this.determineSystemHealth(metrics)
      };

      this.metrics = metrics;
      this.emitEvent('metrics_update', metrics);
      
      return metrics;
    } catch (error) {
      logger.error('Failed to collect metrics', error);
      throw error;
    }
  }

  /**
   * Check for alerts
   */
  private async checkAlerts(): Promise<void> {
    if (!this.metrics) return;

    // Check completion rate
    if (this.metrics.completionRate < 50) {
      await this.createAlert({
        type: 'warning',
        severity: 'medium',
        title: 'Low Completion Rate',
        message: `Onboarding completion rate is ${this.metrics.completionRate.toFixed(1)}%, below threshold of 50%`,
        metadata: { metric: 'completionRate', value: this.metrics.completionRate }
      });
    }

    // Check error rate
    if (this.metrics.errorRate > 0.1) {
      await this.createAlert({
        type: 'error',
        severity: 'high',
        title: 'High Error Rate',
        message: `Error rate is ${(this.metrics.errorRate * 100).toFixed(1)}%, above threshold of 10%`,
        metadata: { metric: 'errorRate', value: this.metrics.errorRate }
      });
    }

    // Check performance score
    if (this.metrics.performanceScore < 70) {
      await this.createAlert({
        type: 'warning',
        severity: 'medium',
        title: 'Low Performance Score',
        message: `Performance score is ${this.metrics.performanceScore}, below threshold of 70`,
        metadata: { metric: 'performanceScore', value: this.metrics.performanceScore }
      });
    }

    // Check user satisfaction
    if (this.metrics.userSatisfaction < 3.0) {
      await this.createAlert({
        type: 'warning',
        severity: 'high',
        title: 'Low User Satisfaction',
        message: `User satisfaction is ${this.metrics.userSatisfaction.toFixed(1)}/5, below threshold of 3.0`,
        metadata: { metric: 'userSatisfaction', value: this.metrics.userSatisfaction }
      });
    }
  }

  /**
   * Create alert
   */
  async createAlert(alertData: Omit<Alert, 'id' | 'timestamp' | 'resolved'>): Promise<Alert> {
    const alert: Alert = {
      id: `alert_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date(),
      resolved: false,
      ...alertData
    };

    this.alerts.push(alert);
    
    // Emit alert event
    this.emitEvent('alert_created', alert);
    
    // Log alert
    logger.warn('Alert created', alert);
    
    return alert;
  }

  /**
   * Resolve alert
   */
  async resolveAlert(alertId: string): Promise<boolean> {
    const alert = this.alerts.find(a => a.id === alertId);
    
    if (!alert) {
      return false;
    }

    alert.resolved = true;
    alert.resolvedAt = new Date();
    
    // Emit alert resolved event
    this.emitEvent('alert_resolved', alert);
    
    logger.info('Alert resolved', { alertId });
    return true;
  }

  /**
   * Get active alerts
   */
  getActiveAlerts(): Alert[] {
    return this.alerts.filter(alert => !alert.resolved);
  }

  /**
   * Get all alerts
   */
  getAllAlerts(): Alert[] {
    return this.alerts;
  }

  /**
   * Get current metrics
   */
  getCurrentMetrics(): MonitoringMetrics | null {
    return this.metrics;
  }

  /**
   * Get system health
   */
  async getSystemHealth(): Promise<SystemHealth> {
    return await this.performHealthCheck();
  }

  /**
   * Track user event
   */
  async trackUserEvent(userId: string, action: string, data: any): Promise<void> {
    const event: RealTimeEvent = {
      id: `event_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      type: 'user_action',
      userId,
      action,
      data,
      timestamp: new Date(),
      severity: 'low'
    };

    this.events.push(event);
    
    // Keep only last 1000 events
    if (this.events.length > 1000) {
      this.events = this.events.slice(-1000);
    }

    // Emit event
    this.emitEvent('user_event', event);
  }

  /**
   * Get recent events
   */
  getRecentEvents(limit: number = 100): RealTimeEvent[] {
    return this.events
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
      .slice(0, limit);
  }

  /**
   * Add event listener
   */
  addEventListener(event: string, callback: Function): void {
    if (!this.eventListeners.has(event)) {
      this.eventListeners.set(event, []);
    }
    this.eventListeners.get(event)!.push(callback);
  }

  /**
   * Remove event listener
   */
  removeEventListener(event: string, callback: Function): void {
    const listeners = this.eventListeners.get(event);
    if (listeners) {
      const index = listeners.indexOf(callback);
      if (index > -1) {
        listeners.splice(index, 1);
      }
    }
  }

  /**
   * Emit event
   */
  private emitEvent(event: string, data: any): void {
    const listeners = this.eventListeners.get(event);
    if (listeners) {
      listeners.forEach(callback => {
        try {
          callback(data);
        } catch (error) {
          logger.error('Event listener error', error);
        }
      });
    }
  }

  /**
   * Get active users
   */
  private async getActiveUsers(): Promise<number> {
    const activeUsers = await prisma.userOnboardingProgress.count({
      where: {
        completed: false,
        createdAt: {
          gte: new Date(Date.now() - 24 * 60 * 60 * 1000) // Last 24 hours
        }
      }
    });

    return activeUsers;
  }

  /**
   * Get completion rate
   */
  private async getCompletionRate(): Promise<number> {
    const totalUsers = await prisma.user.count({
      where: {
        createdAt: {
          gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) // Last 7 days
        }
      }
    });

    const completedUsers = await prisma.userOnboardingProgress.count({
      where: {
        completed: true,
        step: {
          key: 'onboarding_complete'
        },
        createdAt: {
          gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) // Last 7 days
        }
      }
    });

    return totalUsers > 0 ? (completedUsers / totalUsers) * 100 : 0;
  }

  /**
   * Get average time
   */
  private async getAverageTime(): Promise<number> {
    // This would be implemented with actual time calculation
    return 15; // minutes - placeholder
  }

  /**
   * Get error rate
   */
  private async getErrorRate(): Promise<number> {
    const totalEvents = await prisma.auditLog.count({
      where: {
        action: {
          startsWith: 'onboarding.'
        },
        createdAt: {
          gte: new Date(Date.now() - 24 * 60 * 60 * 1000) // Last 24 hours
        }
      }
    });

    const errorEvents = await prisma.auditLog.count({
      where: {
        action: {
          startsWith: 'onboarding.error'
        },
        createdAt: {
          gte: new Date(Date.now() - 24 * 60 * 60 * 1000) // Last 24 hours
        }
      }
    });

    return totalEvents > 0 ? errorEvents / totalEvents : 0;
  }

  /**
   * Get performance score
   */
  private async getPerformanceScore(): Promise<number> {
    // This would be implemented with actual performance calculation
    return 85; // percentage - placeholder
  }

  /**
   * Get user satisfaction
   */
  private async getUserSatisfaction(): Promise<number> {
    // This would be implemented with actual satisfaction calculation
    return 4.2; // out of 5 - placeholder
  }

  /**
   * Test cache
   */
  private async testCache(): Promise<{ hitRate: number }> {
    // This would be implemented with actual cache testing
    return { hitRate: 0.85 };
  }

  /**
   * Get system metrics
   */
  private async getSystemMetrics(): Promise<{
    errorRate: number;
    memoryUsage: number;
    cpuUsage: number;
    databaseConnections: number;
  }> {
    const memoryUsage = process.memoryUsage();
    
    return {
      errorRate: 0.02, // 2% - placeholder
      memoryUsage: memoryUsage.heapUsed / 1024 / 1024, // MB
      cpuUsage: 0.15, // 15% - placeholder
      databaseConnections: 5 // placeholder
    };
  }

  /**
   * Determine health status
   */
  private determineHealthStatus(responseTime: number, metrics: any): 'healthy' | 'warning' | 'critical' {
    if (responseTime > 5000 || metrics.errorRate > 0.1) {
      return 'critical';
    }
    if (responseTime > 2000 || metrics.errorRate > 0.05) {
      return 'warning';
    }
    return 'healthy';
  }

  /**
   * Determine system health
   */
  private determineSystemHealth(metrics: MonitoringMetrics): 'healthy' | 'warning' | 'critical' {
    if (metrics.completionRate < 30 || metrics.errorRate > 0.2) {
      return 'critical';
    }
    if (metrics.completionRate < 50 || metrics.errorRate > 0.1) {
      return 'warning';
    }
    return 'healthy';
  }

  /**
   * Cleanup
   */
  destroy(): void {
    if (this.healthCheckInterval) {
      clearInterval(this.healthCheckInterval);
    }
    this.eventListeners.clear();
  }
}

// Export singleton instance
export const onboardingMonitoringService = new OnboardingMonitoringService();
