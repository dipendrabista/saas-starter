/**
 * A/B Testing Framework Service
 * 
 * Built-in A/B testing for onboarding optimization
 */

import { prisma } from '@/lib/db';
import { logger } from '@/lib/logger';

export interface Experiment {
  id: string;
  name: string;
  description: string;
  hypothesis: string;
  status: 'draft' | 'running' | 'paused' | 'completed' | 'cancelled';
  startDate: Date;
  endDate?: Date;
  targetAudience: TargetAudience;
  variants: Variant[];
  metrics: Metric[];
  results?: ExperimentResults;
  createdAt: Date;
  updatedAt: Date;
}

export interface TargetAudience {
  userRoles: string[];
  userSegments: string[];
  conditions: Condition[];
  percentage: number; // 0-100
}

export interface Condition {
  field: string;
  operator: 'equals' | 'not_equals' | 'contains' | 'greater_than' | 'less_than';
  value: any;
}

export interface Variant {
  id: string;
  name: string;
  description: string;
  weight: number; // 0-100, percentage of traffic
  config: any;
  isControl: boolean;
}

export interface Metric {
  id: string;
  name: string;
  description: string;
  type: 'conversion' | 'engagement' | 'retention' | 'custom';
  target: string; // API endpoint or event name
  primary: boolean;
}

export interface ExperimentResults {
  totalUsers: number;
  variants: VariantResults[];
  statisticalSignificance: number;
  confidenceLevel: number;
  winner?: string;
  recommendation: string;
}

export interface VariantResults {
  variantId: string;
  users: number;
  conversions: number;
  conversionRate: number;
  engagement: number;
  retention: number;
  metrics: MetricResult[];
}

export interface MetricResult {
  metricId: string;
  value: number;
  improvement: number; // percentage improvement over control
}

export interface UserAssignment {
  userId: string;
  experimentId: string;
  variantId: string;
  assignedAt: Date;
  converted: boolean;
  convertedAt?: Date;
  metrics: Record<string, number>;
}

export class ABTestingService {
  private experiments: Map<string, Experiment> = new Map();
  private userAssignments: Map<string, UserAssignment[]> = new Map();

  constructor() {
    this.initializeExperiments();
  }

  /**
   * Initialize default experiments
   */
  private initializeExperiments(): void {
    const experiments: Experiment[] = [
      {
        id: 'onboarding_flow_test',
        name: 'Onboarding Flow Optimization',
        description: 'Test different onboarding flow approaches',
        hypothesis: 'Simplified onboarding flow will increase completion rates by 20%',
        status: 'running',
        startDate: new Date(),
        targetAudience: {
          userRoles: ['member', 'viewer'],
          userSegments: ['new_users'],
          conditions: [],
          percentage: 100
        },
        variants: [
          {
            id: 'control',
            name: 'Current Flow',
            description: 'Existing onboarding flow',
            weight: 50,
            config: { flow: 'standard' },
            isControl: true
          },
          {
            id: 'simplified',
            name: 'Simplified Flow',
            description: 'Streamlined onboarding with fewer steps',
            weight: 50,
            config: { flow: 'simplified', steps: 3 },
            isControl: false
          }
        ],
        metrics: [
          {
            id: 'completion_rate',
            name: 'Completion Rate',
            description: 'Percentage of users who complete onboarding',
            type: 'conversion',
            target: 'onboarding.complete',
            primary: true
          },
          {
            id: 'time_to_complete',
            name: 'Time to Complete',
            description: 'Average time to complete onboarding',
            type: 'engagement',
            target: 'onboarding.time',
            primary: false
          }
        ],
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: 'welcome_message_test',
        name: 'Welcome Message A/B Test',
        description: 'Test different welcome message approaches',
        hypothesis: 'Personalized welcome messages will increase engagement by 15%',
        status: 'running',
        startDate: new Date(),
        targetAudience: {
          userRoles: ['member', 'viewer'],
          userSegments: ['new_users'],
          conditions: [],
          percentage: 50
        },
        variants: [
          {
            id: 'generic',
            name: 'Generic Welcome',
            description: 'Standard welcome message',
            weight: 50,
            config: { message: 'Welcome to our platform!' },
            isControl: true
          },
          {
            id: 'personalized',
            name: 'Personalized Welcome',
            description: 'Welcome message with user name and role',
            weight: 50,
            config: { message: 'Welcome {name}! As a {role}, you can...' },
            isControl: false
          }
        ],
        metrics: [
          {
            id: 'engagement_rate',
            name: 'Engagement Rate',
            description: 'Percentage of users who interact with welcome message',
            type: 'engagement',
            target: 'welcome.interact',
            primary: true
          }
        ],
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ];

    experiments.forEach(exp => this.experiments.set(exp.id, exp));
  }

  /**
   * Get experiment for user
   */
  async getExperimentForUser(userId: string, experimentId: string): Promise<{
    experiment: Experiment;
    variant: Variant;
    isAssigned: boolean;
  } | null> {
    try {
      const experiment = this.experiments.get(experimentId);
      if (!experiment || experiment.status !== 'running') {
        return null;
      }

      // Check if user is eligible
      const isEligible = await this.isUserEligible(userId, experiment);
      if (!isEligible) {
        return null;
      }

      // Check if user is already assigned
      const existingAssignment = await this.getUserAssignment(userId, experimentId);
      if (existingAssignment) {
        const variant = experiment.variants.find(v => v.id === existingAssignment.variantId);
        return {
          experiment,
          variant: variant!,
          isAssigned: true
        };
      }

      // Assign user to variant
      const variant = this.assignUserToVariant(userId, experiment);
      await this.recordUserAssignment(userId, experimentId, variant.id);

      return {
        experiment,
        variant,
        isAssigned: false
      };
    } catch (error) {
      logger.error('Failed to get experiment for user', error);
      return null;
    }
  }

  /**
   * Track experiment event
   */
  async trackEvent(userId: string, experimentId: string, event: string, data?: any): Promise<void> {
    try {
      const assignment = await this.getUserAssignment(userId, experimentId);
      if (!assignment) {
        return;
      }

      // Update assignment with event data
      await this.updateUserAssignment(userId, experimentId, event, data);
      
      logger.info('Experiment event tracked', { userId, experimentId, event, data });
    } catch (error) {
      logger.error('Failed to track experiment event', error);
    }
  }

  /**
   * Get experiment results
   */
  async getExperimentResults(experimentId: string): Promise<ExperimentResults | null> {
    try {
      const experiment = this.experiments.get(experimentId);
      if (!experiment) {
        return null;
      }

      // Get all user assignments for this experiment
      const assignments = await this.getExperimentAssignments(experimentId);
      
      // Calculate results for each variant
      const variantResults = experiment.variants.map(variant => {
        const variantAssignments = assignments.filter(a => a.variantId === variant.id);
        const conversions = variantAssignments.filter(a => a.converted).length;
        const conversionRate = variantAssignments.length > 0 ? (conversions / variantAssignments.length) * 100 : 0;
        
        // Calculate engagement and retention
        const engagement = this.calculateEngagement(variantAssignments);
        const retention = this.calculateRetention(variantAssignments);
        
        // Calculate metrics
        const metrics = experiment.metrics.map(metric => {
          const value = this.calculateMetricValue(variantAssignments, metric);
          const improvement = this.calculateImprovement(variantAssignments, metric, experiment.variants);
          
          return {
            metricId: metric.id,
            value,
            improvement
          };
        });

        return {
          variantId: variant.id,
          users: variantAssignments.length,
          conversions,
          conversionRate,
          engagement,
          retention,
          metrics
        };
      });

      // Calculate statistical significance
      const statisticalSignificance = this.calculateStatisticalSignificance(variantResults);
      const confidenceLevel = this.calculateConfidenceLevel(statisticalSignificance);
      
      // Determine winner
      const winner = this.determineWinner(variantResults);
      const recommendation = this.generateRecommendation(variantResults, winner);

      const results: ExperimentResults = {
        totalUsers: assignments.length,
        variants: variantResults,
        statisticalSignificance,
        confidenceLevel,
        winner,
        recommendation
      };

      return results;
    } catch (error) {
      logger.error('Failed to get experiment results', error);
      return null;
    }
  }

  /**
   * Get all experiments
   */
  getExperiments(): Experiment[] {
    return Array.from(this.experiments.values());
  }

  /**
   * Create new experiment
   */
  async createExperiment(experiment: Omit<Experiment, 'id' | 'createdAt' | 'updatedAt'>): Promise<Experiment> {
    const newExperiment: Experiment = {
      ...experiment,
      id: `exp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    this.experiments.set(newExperiment.id, newExperiment);
    
    logger.info('Experiment created', { experimentId: newExperiment.id });
    return newExperiment;
  }

  /**
   * Update experiment
   */
  async updateExperiment(experimentId: string, updates: Partial<Experiment>): Promise<boolean> {
    const experiment = this.experiments.get(experimentId);
    if (!experiment) {
      return false;
    }

    const updatedExperiment = {
      ...experiment,
      ...updates,
      updatedAt: new Date()
    };

    this.experiments.set(experimentId, updatedExperiment);
    
    logger.info('Experiment updated', { experimentId });
    return true;
  }

  /**
   * Start experiment
   */
  async startExperiment(experimentId: string): Promise<boolean> {
    return await this.updateExperiment(experimentId, {
      status: 'running',
      startDate: new Date()
    });
  }

  /**
   * Stop experiment
   */
  async stopExperiment(experimentId: string): Promise<boolean> {
    return await this.updateExperiment(experimentId, {
      status: 'completed',
      endDate: new Date()
    });
  }

  // Helper methods
  private async isUserEligible(userId: string, experiment: Experiment): Promise<boolean> {
    // Check if user meets target audience criteria
    // This would be implemented with actual user data checking
    return true; // Mock implementation
  }

  private assignUserToVariant(userId: string, experiment: Experiment): Variant {
    // Simple weighted random assignment
    const random = Math.random() * 100;
    let cumulativeWeight = 0;
    
    for (const variant of experiment.variants) {
      cumulativeWeight += variant.weight;
      if (random <= cumulativeWeight) {
        return variant;
      }
    }
    
    // Fallback to first variant
    return experiment.variants[0];
  }

  private async getUserAssignment(userId: string, experimentId: string): Promise<UserAssignment | null> {
    const userAssignments = this.userAssignments.get(userId) || [];
    return userAssignments.find(a => a.experimentId === experimentId) || null;
  }

  private async recordUserAssignment(userId: string, experimentId: string, variantId: string): Promise<void> {
    const assignment: UserAssignment = {
      userId,
      experimentId,
      variantId,
      assignedAt: new Date(),
      converted: false,
      metrics: {}
    };

    const userAssignments = this.userAssignments.get(userId) || [];
    userAssignments.push(assignment);
    this.userAssignments.set(userId, userAssignments);
  }

  private async updateUserAssignment(userId: string, experimentId: string, event: string, data?: any): Promise<void> {
    const userAssignments = this.userAssignments.get(userId) || [];
    const assignment = userAssignments.find(a => a.experimentId === experimentId);
    
    if (assignment) {
      if (event === 'conversion') {
        assignment.converted = true;
        assignment.convertedAt = new Date();
      }
      
      if (data) {
        assignment.metrics[event] = (assignment.metrics[event] || 0) + (data.value || 1);
      }
    }
  }

  private async getExperimentAssignments(experimentId: string): Promise<UserAssignment[]> {
    const allAssignments: UserAssignment[] = [];
    
    for (const userAssignments of this.userAssignments.values()) {
      const experimentAssignments = userAssignments.filter(a => a.experimentId === experimentId);
      allAssignments.push(...experimentAssignments);
    }
    
    return allAssignments;
  }

  private calculateEngagement(assignments: UserAssignment[]): number {
    // Calculate average engagement score
    const totalEngagement = assignments.reduce((sum, a) => {
      return sum + (a.metrics.engagement || 0);
    }, 0);
    
    return assignments.length > 0 ? totalEngagement / assignments.length : 0;
  }

  private calculateRetention(assignments: UserAssignment[]): number {
    // Calculate retention rate
    const retained = assignments.filter(a => a.metrics.retention > 0).length;
    return assignments.length > 0 ? (retained / assignments.length) * 100 : 0;
  }

  private calculateMetricValue(assignments: UserAssignment[], metric: Metric): number {
    const values = assignments.map(a => a.metrics[metric.target] || 0);
    return values.length > 0 ? values.reduce((sum, val) => sum + val, 0) / values.length : 0;
  }

  private calculateImprovement(assignments: UserAssignment[], metric: Metric, variants: Variant[]): number {
    // Calculate improvement over control variant
    const controlVariant = variants.find(v => v.isControl);
    if (!controlVariant) return 0;
    
    // This would be implemented with actual statistical calculation
    return Math.random() * 20 - 10; // Mock improvement percentage
  }

  private calculateStatisticalSignificance(variantResults: VariantResults[]): number {
    // This would be implemented with actual statistical significance calculation
    return 0.95; // Mock 95% significance
  }

  private calculateConfidenceLevel(statisticalSignificance: number): number {
    return statisticalSignificance * 100;
  }

  private determineWinner(variantResults: VariantResults[]): string | undefined {
    if (variantResults.length < 2) return undefined;
    
    // Find variant with highest conversion rate
    const winner = variantResults.reduce((best, current) => 
      current.conversionRate > best.conversionRate ? current : best
    );
    
    return winner.variantId;
  }

  private generateRecommendation(variantResults: VariantResults[], winner?: string): string {
    if (!winner) {
      return 'No clear winner found. Consider running the experiment longer or with more users.';
    }
    
    const winnerResult = variantResults.find(v => v.variantId === winner);
    if (!winnerResult) {
      return 'Unable to determine recommendation.';
    }
    
    return `Variant "${winner}" shows ${winnerResult.conversionRate.toFixed(1)}% conversion rate. Consider implementing this variant.`;
  }
}

// Export singleton instance
export const abTestingService = new ABTestingService();
