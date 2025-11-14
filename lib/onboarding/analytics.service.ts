/**
 * Onboarding Analytics Service
 * 
 * Advanced analytics and insights for onboarding system
 */

import { prisma } from '@/lib/db';
import { logger } from '@/lib/logger';

export interface OnboardingMetrics {
  totalUsers: number;
  completedUsers: number;
  completionRate: number;
  averageCompletionTime: number;
  dropOffPoints: DropOffPoint[];
  userSatisfaction: number;
  stepPerformance: StepPerformance[];
  cohortAnalysis: CohortAnalysis[];
  realTimeStats: RealTimeStats;
}

export interface DropOffPoint {
  stepId: string;
  stepName: string;
  dropOffRate: number;
  averageTimeSpent: number;
  commonReasons: string[];
}

export interface StepPerformance {
  stepId: string;
  stepName: string;
  completionRate: number;
  averageTime: number;
  successRate: number;
  userFeedback: number;
}

export interface CohortAnalysis {
  cohort: string;
  size: number;
  completionRate: number;
  averageTime: number;
  satisfaction: number;
  retention: number;
}

export interface RealTimeStats {
  activeUsers: number;
  currentStep: string;
  completionRate: number;
  issues: Issue[];
  performance: PerformanceMetric[];
}

export interface Issue {
  type: string;
  severity: 'low' | 'medium' | 'high';
  count: number;
  description: string;
  affectedUsers: number;
}

export interface PerformanceMetric {
  name: string;
  value: number;
  unit: string;
  trend: 'up' | 'down' | 'stable';
}

export class OnboardingAnalyticsService {
  /**
   * Get comprehensive onboarding metrics
   */
  async getOnboardingMetrics(): Promise<OnboardingMetrics> {
    try {
      const [
        totalUsers,
        completedUsers,
        stepPerformance,
        dropOffPoints,
        cohortAnalysis,
        realTimeStats
      ] = await Promise.all([
        this.getTotalUsers(),
        this.getCompletedUsers(),
        this.getStepPerformance(),
        this.getDropOffPoints(),
        this.getCohortAnalysis(),
        this.getRealTimeStats()
      ]);

      const completionRate = totalUsers > 0 ? (completedUsers / totalUsers) * 100 : 0;
      const averageCompletionTime = await this.getAverageCompletionTime();
      const userSatisfaction = await this.getUserSatisfaction();

      return {
        totalUsers,
        completedUsers,
        completionRate,
        averageCompletionTime,
        dropOffPoints,
        userSatisfaction,
        stepPerformance,
        cohortAnalysis,
        realTimeStats
      };
    } catch (error) {
      logger.error('Failed to get onboarding metrics', error);
      throw error;
    }
  }

  /**
   * Get step-by-step performance analytics
   */
  async getStepPerformance(): Promise<StepPerformance[]> {
    try {
      const steps = await prisma.onboardingStep.findMany({
        where: { isActive: true },
        orderBy: { order: 'asc' }
      });

      const performance = await Promise.all(
        steps.map(async (step) => {
          const progress = await prisma.userOnboardingProgress.findMany({
            where: { stepId: step.id }
          });

          const completed = progress.filter(p => p.completed);
          const completionRate = progress.length > 0 ? (completed.length / progress.length) * 100 : 0;
          const averageTime = await this.getStepAverageTime(step.id);
          const successRate = await this.getStepSuccessRate(step.id);
          const userFeedback = await this.getStepUserFeedback(step.id);

          return {
            stepId: step.id,
            stepName: step.title,
            completionRate,
            averageTime,
            successRate,
            userFeedback
          };
        })
      );

      return performance;
    } catch (error) {
      logger.error('Failed to get step performance', error);
      throw error;
    }
  }

  /**
   * Get drop-off analysis
   */
  async getDropOffPoints(): Promise<DropOffPoint[]> {
    try {
      const steps = await prisma.onboardingStep.findMany({
        where: { isActive: true },
        orderBy: { order: 'asc' }
      });

      const dropOffPoints = await Promise.all(
        steps.map(async (step) => {
          const totalAttempts = await prisma.userOnboardingProgress.count({
            where: { stepId: step.id }
          });

          const completed = await prisma.userOnboardingProgress.count({
            where: { stepId: step.id, completed: true }
          });

          const dropOffRate = totalAttempts > 0 ? ((totalAttempts - completed) / totalAttempts) * 100 : 0;
          const averageTimeSpent = await this.getStepAverageTime(step.id);
          const commonReasons = await this.getStepCommonReasons(step.id);

          return {
            stepId: step.id,
            stepName: step.title,
            dropOffRate,
            averageTimeSpent,
            commonReasons
          };
        })
      );

      return dropOffPoints.filter(point => point.dropOffRate > 0);
    } catch (error) {
      logger.error('Failed to get drop-off points', error);
      throw error;
    }
  }

  /**
   * Get cohort analysis
   */
  async getCohortAnalysis(): Promise<CohortAnalysis[]> {
    try {
      const cohorts = await prisma.user.findMany({
        select: {
          createdAt: true,
          onboardingProgress: {
            include: {
              step: true
            }
          }
        },
        where: {
          createdAt: {
            gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) // Last 30 days
          }
        }
      });

      // Group by week cohorts
      const cohortGroups = cohorts.reduce((groups, user) => {
        const week = this.getWeekKey(user.createdAt);
        if (!groups[week]) {
          groups[week] = [];
        }
        groups[week].push(user);
        return groups;
      }, {} as Record<string, any[]>);

      const analysis = Object.entries(cohortGroups).map(([cohort, users]) => {
        const totalSteps = users.reduce((sum, user) => sum + user.onboardingProgress.length, 0);
        const completedSteps = users.reduce((sum, user) => 
          sum + user.onboardingProgress.filter(p => p.completed).length, 0
        );
        const completionRate = totalSteps > 0 ? (completedSteps / totalSteps) * 100 : 0;
        const averageTime = this.calculateAverageTime(users);
        const satisfaction = this.calculateSatisfaction(users);
        const retention = this.calculateRetention(users);

        return {
          cohort,
          size: users.length,
          completionRate,
          averageTime,
          satisfaction,
          retention
        };
      });

      return analysis;
    } catch (error) {
      logger.error('Failed to get cohort analysis', error);
      throw error;
    }
  }

  /**
   * Get real-time statistics
   */
  async getRealTimeStats(): Promise<RealTimeStats> {
    try {
      const activeUsers = await prisma.userOnboardingProgress.count({
        where: {
          completed: false,
          createdAt: {
            gte: new Date(Date.now() - 24 * 60 * 60 * 1000) // Last 24 hours
          }
        }
      });

      const currentStep = await this.getMostActiveStep();
      const completionRate = await this.getTodayCompletionRate();
      const issues = await this.getCurrentIssues();
      const performance = await this.getPerformanceMetrics();

      return {
        activeUsers,
        currentStep,
        completionRate,
        issues,
        performance
      };
    } catch (error) {
      logger.error('Failed to get real-time stats', error);
      throw error;
    }
  }

  /**
   * Track user onboarding event
   */
  async trackEvent(userId: string, event: string, data?: any): Promise<void> {
    try {
      await prisma.auditLog.create({
        data: {
          userId,
          action: `onboarding.${event}`,
          details: JSON.stringify(data || {}),
          ipAddress: '127.0.0.1',
          userAgent: 'Onboarding System',
          actorName: 'System'
        }
      });

      logger.info('Onboarding event tracked', { userId, event, data });
    } catch (error) {
      logger.error('Failed to track onboarding event', error);
    }
  }

  /**
   * Get user onboarding journey
   */
  async getUserJourney(userId: string): Promise<any[]> {
    try {
      const events = await prisma.auditLog.findMany({
        where: {
          userId,
          action: {
            startsWith: 'onboarding.'
          }
        },
        orderBy: { createdAt: 'asc' }
      });

      return events.map(event => ({
        timestamp: event.createdAt,
        action: event.action,
        details: JSON.parse(event.details || '{}')
      }));
    } catch (error) {
      logger.error('Failed to get user journey', error);
      throw error;
    }
  }

  // Helper methods
  private async getTotalUsers(): Promise<number> {
    return prisma.user.count({
      where: {
        createdAt: {
          gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) // Last 30 days
        }
      }
    });
  }

  private async getCompletedUsers(): Promise<number> {
    const completedOnboarding = await prisma.userOnboardingProgress.findMany({
      where: {
        completed: true,
        step: {
          key: 'onboarding_complete'
        }
      },
      select: { userId: true },
      distinct: ['userId']
    });

    return completedOnboarding.length;
  }

  private async getAverageCompletionTime(): Promise<number> {
    // Implementation for average completion time
    return 15; // minutes - placeholder
  }

  private async getUserSatisfaction(): Promise<number> {
    // Implementation for user satisfaction score
    return 4.2; // out of 5 - placeholder
  }

  private async getStepAverageTime(stepId: string): Promise<number> {
    // Implementation for step average time
    return 2; // minutes - placeholder
  }

  private async getStepSuccessRate(stepId: string): Promise<number> {
    // Implementation for step success rate
    return 85; // percentage - placeholder
  }

  private async getStepUserFeedback(stepId: string): Promise<number> {
    // Implementation for step user feedback
    return 4.0; // out of 5 - placeholder
  }

  private async getStepCommonReasons(stepId: string): Promise<string[]> {
    // Implementation for common drop-off reasons
    return ['Too complex', 'Not relevant', 'Technical issues'];
  }

  private async getMostActiveStep(): Promise<string> {
    // Implementation for most active step
    return 'profile_setup';
  }

  private async getTodayCompletionRate(): Promise<number> {
    // Implementation for today's completion rate
    return 75; // percentage - placeholder
  }

  private async getCurrentIssues(): Promise<Issue[]> {
    // Implementation for current issues
    return [
      {
        type: 'slow_loading',
        severity: 'medium',
        count: 5,
        description: 'Step loading takes more than 3 seconds',
        affectedUsers: 12
      }
    ];
  }

  private async getPerformanceMetrics(): Promise<PerformanceMetric[]> {
    // Implementation for performance metrics
    return [
      {
        name: 'Page Load Time',
        value: 1.2,
        unit: 'seconds',
        trend: 'down'
      },
      {
        name: 'API Response Time',
        value: 150,
        unit: 'ms',
        trend: 'stable'
      }
    ];
  }

  private getWeekKey(date: Date): string {
    const year = date.getFullYear();
    const week = Math.ceil((date.getTime() - new Date(year, 0, 1).getTime()) / (7 * 24 * 60 * 60 * 1000));
    return `${year}-W${week}`;
  }

  private calculateAverageTime(users: any[]): number {
    // Implementation for average time calculation
    return 12; // minutes - placeholder
  }

  private calculateSatisfaction(users: any[]): number {
    // Implementation for satisfaction calculation
    return 4.1; // out of 5 - placeholder
  }

  private calculateRetention(users: any[]): number {
    // Implementation for retention calculation
    return 78; // percentage - placeholder
  }
}

// Export singleton instance
export const onboardingAnalyticsService = new OnboardingAnalyticsService();
