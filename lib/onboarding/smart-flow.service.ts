/**
 * Smart Onboarding Flow Service
 * 
 * Intelligent onboarding flow based on user role, behavior, and preferences
 */

import { prisma } from '@/lib/db';
import { logger } from '@/lib/logger';

export interface UserProfile {
  userId: string;
  role: string;
  companySize: 'startup' | 'small' | 'medium' | 'enterprise';
  industry: string;
  experience: 'beginner' | 'intermediate' | 'advanced' | 'expert';
  preferences: UserPreferences;
  behavior: UserBehavior;
}

export interface UserPreferences {
  learningStyle: 'visual' | 'textual' | 'interactive' | 'video';
  pace: 'slow' | 'normal' | 'fast';
  complexity: 'simple' | 'detailed' | 'comprehensive';
  language: string;
  timezone: string;
}

export interface UserBehavior {
  sessionDuration: number;
  clickPatterns: string[];
  dropOffPoints: string[];
  completionRate: number;
  engagementScore: number;
}

export interface SmartFlow {
  id: string;
  name: string;
  description: string;
  targetAudience: string[];
  steps: SmartStep[];
  conditions: FlowCondition[];
  priority: number;
  isActive: boolean;
}

export interface SmartStep {
  id: string;
  title: string;
  description: string;
  type: 'welcome' | 'setup' | 'tour' | 'completion' | 'custom';
  content: any;
  conditions: StepCondition[];
  skipConditions: StepCondition[];
  order: number;
  estimatedTime: number;
  difficulty: 'easy' | 'medium' | 'hard';
}

export interface FlowCondition {
  field: string;
  operator: 'equals' | 'not_equals' | 'contains' | 'greater_than' | 'less_than';
  value: any;
  logic: 'and' | 'or';
}

export interface StepCondition {
  field: string;
  operator: 'equals' | 'not_equals' | 'contains' | 'greater_than' | 'less_than';
  value: any;
  logic: 'and' | 'or';
}

export interface PersonalizedFlow {
  userId: string;
  flowId: string;
  steps: PersonalizedStep[];
  currentStep: number;
  completedSteps: string[];
  skippedSteps: string[];
  totalTime: number;
  startTime: Date;
  lastActivity: Date;
  status: 'active' | 'completed' | 'paused' | 'abandoned';
}

export interface PersonalizedStep {
  stepId: string;
  title: string;
  description: string;
  type: string;
  content: any;
  order: number;
  estimatedTime: number;
  difficulty: string;
  isCompleted: boolean;
  isSkipped: boolean;
  completedAt?: Date;
  timeSpent: number;
}

export class SmartOnboardingFlowService {
  private flows: SmartFlow[] = [];
  private userProfiles: Map<string, UserProfile> = new Map();

  constructor() {
    this.initializeFlows();
  }

  /**
   * Initialize smart flows
   */
  private initializeFlows(): void {
    this.flows = [
      {
        id: 'admin_flow',
        name: 'Administrator Onboarding',
        description: 'Comprehensive onboarding for administrators',
        targetAudience: ['super_admin', 'tenant_admin'],
        steps: [
          {
            id: 'admin_welcome',
            title: 'Welcome Administrator',
            description: 'Get started with administrative features',
            type: 'welcome',
            content: { message: 'Welcome to the administrative dashboard' },
            conditions: [],
            skipConditions: [],
            order: 1,
            estimatedTime: 2,
            difficulty: 'easy'
          },
          {
            id: 'admin_setup',
            title: 'Administrative Setup',
            description: 'Configure administrative settings',
            type: 'setup',
            content: { settings: ['permissions', 'security', 'notifications'] },
            conditions: [],
            skipConditions: [],
            order: 2,
            estimatedTime: 5,
            difficulty: 'medium'
          },
          {
            id: 'admin_tour',
            title: 'Administrative Tour',
            description: 'Learn about administrative features',
            type: 'tour',
            content: { features: ['users', 'roles', 'settings', 'analytics'] },
            conditions: [],
            skipConditions: [],
            order: 3,
            estimatedTime: 8,
            difficulty: 'medium'
          }
        ],
        conditions: [
          { field: 'role', operator: 'equals', value: 'super_admin', logic: 'or' },
          { field: 'role', operator: 'equals', value: 'tenant_admin', logic: 'or' }
        ],
        priority: 1,
        isActive: true
      },
      {
        id: 'manager_flow',
        name: 'Manager Onboarding',
        description: 'Onboarding for organization managers',
        targetAudience: ['organization_manager'],
        steps: [
          {
            id: 'manager_welcome',
            title: 'Welcome Manager',
            description: 'Get started with management features',
            type: 'welcome',
            content: { message: 'Welcome to the management dashboard' },
            conditions: [],
            skipConditions: [],
            order: 1,
            estimatedTime: 2,
            difficulty: 'easy'
          },
          {
            id: 'team_setup',
            title: 'Team Setup',
            description: 'Set up your team and organization',
            type: 'setup',
            content: { settings: ['team', 'projects', 'permissions'] },
            conditions: [],
            skipConditions: [],
            order: 2,
            estimatedTime: 6,
            difficulty: 'medium'
          }
        ],
        conditions: [
          { field: 'role', operator: 'equals', value: 'organization_manager', logic: 'and' }
        ],
        priority: 2,
        isActive: true
      },
      {
        id: 'member_flow',
        name: 'Member Onboarding',
        description: 'Basic onboarding for team members',
        targetAudience: ['member', 'viewer'],
        steps: [
          {
            id: 'member_welcome',
            title: 'Welcome Team Member',
            description: 'Get started with your workspace',
            type: 'welcome',
            content: { message: 'Welcome to your workspace' },
            conditions: [],
            skipConditions: [],
            order: 1,
            estimatedTime: 1,
            difficulty: 'easy'
          },
          {
            id: 'profile_setup',
            title: 'Profile Setup',
            description: 'Complete your profile',
            type: 'setup',
            content: { fields: ['name', 'avatar', 'bio', 'preferences'] },
            conditions: [],
            skipConditions: [],
            order: 2,
            estimatedTime: 3,
            difficulty: 'easy'
          }
        ],
        conditions: [
          { field: 'role', operator: 'equals', value: 'member', logic: 'or' },
          { field: 'role', operator: 'equals', value: 'viewer', logic: 'or' }
        ],
        priority: 3,
        isActive: true
      }
    ];
  }

  /**
   * Get personalized onboarding flow for user
   */
  async getPersonalizedFlow(userId: string): Promise<PersonalizedFlow | null> {
    try {
      // Get user profile
      const userProfile = await this.getUserProfile(userId);
      if (!userProfile) {
        return null;
      }

      // Find matching flow
      const matchingFlow = this.findMatchingFlow(userProfile);
      if (!matchingFlow) {
        return null;
      }

      // Create personalized flow
      const personalizedFlow = await this.createPersonalizedFlow(userId, matchingFlow, userProfile);
      
      return personalizedFlow;
    } catch (error) {
      logger.error('Failed to get personalized flow', error);
      throw error;
    }
  }

  /**
   * Get user profile
   */
  async getUserProfile(userId: string): Promise<UserProfile | null> {
    try {
      // Check cache first
      if (this.userProfiles.has(userId)) {
        return this.userProfiles.get(userId)!;
      }

      // Get user data
      const user = await prisma.user.findUnique({
        where: { id: userId },
        include: {
          onboardingProgress: {
            include: {
              step: true
            }
          }
        }
      });

      if (!user) {
        return null;
      }

      // Get user behavior
      const behavior = await this.getUserBehavior(userId);
      
      // Get user preferences
      const preferences = await this.getUserPreferences(userId);

      // Create user profile
      const profile: UserProfile = {
        userId: user.id,
        role: user.role || 'member',
        companySize: this.determineCompanySize(user),
        industry: this.determineIndustry(user),
        experience: this.determineExperience(user, behavior),
        preferences,
        behavior
      };

      // Cache profile
      this.userProfiles.set(userId, profile);

      return profile;
    } catch (error) {
      logger.error('Failed to get user profile', error);
      throw error;
    }
  }

  /**
   * Get user behavior
   */
  private async getUserBehavior(userId: string): Promise<UserBehavior> {
    try {
      // Get user onboarding progress
      const progress = await prisma.userOnboardingProgress.findMany({
        where: { userId },
        include: {
          step: true
        }
      });

      // Calculate behavior metrics
      const sessionDuration = this.calculateSessionDuration(progress);
      const clickPatterns = this.analyzeClickPatterns(progress);
      const dropOffPoints = this.identifyDropOffPoints(progress);
      const completionRate = this.calculateCompletionRate(progress);
      const engagementScore = this.calculateEngagementScore(progress);

      return {
        sessionDuration,
        clickPatterns,
        dropOffPoints,
        completionRate,
        engagementScore
      };
    } catch (error) {
      logger.error('Failed to get user behavior', error);
      return {
        sessionDuration: 0,
        clickPatterns: [],
        dropOffPoints: [],
        completionRate: 0,
        engagementScore: 0
      };
    }
  }

  /**
   * Get user preferences
   */
  private async getUserPreferences(userId: string): Promise<UserPreferences> {
    try {
      // Get user preferences from database
      const user = await prisma.user.findUnique({
        where: { id: userId }
      });

      if (!user) {
        return this.getDefaultPreferences();
      }

      // Parse preferences from user data
      const preferences = user.preferences ? JSON.parse(user.preferences) : {};

      return {
        learningStyle: preferences.learningStyle || 'interactive',
        pace: preferences.pace || 'normal',
        complexity: preferences.complexity || 'detailed',
        language: preferences.language || 'en',
        timezone: preferences.timezone || 'UTC'
      };
    } catch (error) {
      logger.error('Failed to get user preferences', error);
      return this.getDefaultPreferences();
    }
  }

  /**
   * Find matching flow for user profile
   */
  private findMatchingFlow(profile: UserProfile): SmartFlow | null {
    for (const flow of this.flows) {
      if (this.evaluateFlowConditions(flow, profile)) {
        return flow;
      }
    }
    return null;
  }

  /**
   * Evaluate flow conditions
   */
  private evaluateFlowConditions(flow: SmartFlow, profile: UserProfile): boolean {
    for (const condition of flow.conditions) {
      const fieldValue = this.getFieldValue(profile, condition.field);
      const matches = this.evaluateCondition(fieldValue, condition.operator, condition.value);
      
      if (condition.logic === 'and' && !matches) {
        return false;
      }
      if (condition.logic === 'or' && matches) {
        return true;
      }
    }
    return true;
  }

  /**
   * Get field value from profile
   */
  private getFieldValue(profile: UserProfile, field: string): any {
    const fieldMap: Record<string, any> = {
      'role': profile.role,
      'companySize': profile.companySize,
      'industry': profile.industry,
      'experience': profile.experience,
      'learningStyle': profile.preferences.learningStyle,
      'pace': profile.preferences.pace,
      'complexity': profile.preferences.complexity
    };

    return fieldMap[field] || null;
  }

  /**
   * Evaluate condition
   */
  private evaluateCondition(fieldValue: any, operator: string, expectedValue: any): boolean {
    switch (operator) {
      case 'equals':
        return fieldValue === expectedValue;
      case 'not_equals':
        return fieldValue !== expectedValue;
      case 'contains':
        return fieldValue && fieldValue.includes(expectedValue);
      case 'greater_than':
        return fieldValue > expectedValue;
      case 'less_than':
        return fieldValue < expectedValue;
      default:
        return false;
    }
  }

  /**
   * Create personalized flow
   */
  private async createPersonalizedFlow(
    userId: string,
    flow: SmartFlow,
    profile: UserProfile
  ): Promise<PersonalizedFlow> {
    const personalizedSteps: PersonalizedStep[] = flow.steps.map(step => ({
      stepId: step.id,
      title: step.title,
      description: step.description,
      type: step.type,
      content: this.personalizeContent(step.content, profile),
      order: step.order,
      estimatedTime: this.adjustEstimatedTime(step.estimatedTime, profile),
      difficulty: step.difficulty,
      isCompleted: false,
      isSkipped: false,
      timeSpent: 0
    }));

    return {
      userId,
      flowId: flow.id,
      steps: personalizedSteps,
      currentStep: 0,
      completedSteps: [],
      skippedSteps: [],
      totalTime: 0,
      startTime: new Date(),
      lastActivity: new Date(),
      status: 'active'
    };
  }

  /**
   * Personalize content based on user profile
   */
  private personalizeContent(content: any, profile: UserProfile): any {
    // Personalize content based on user preferences and behavior
    const personalizedContent = { ...content };

    // Adjust based on learning style
    if (profile.preferences.learningStyle === 'visual') {
      personalizedContent.includeImages = true;
      personalizedContent.includeVideos = true;
    } else if (profile.preferences.learningStyle === 'textual') {
      personalizedContent.includeText = true;
      personalizedContent.includeDocumentation = true;
    } else if (profile.preferences.learningStyle === 'interactive') {
      personalizedContent.includeInteractions = true;
      personalizedContent.includeQuizzes = true;
    }

    // Adjust based on pace
    if (profile.preferences.pace === 'slow') {
      personalizedContent.detailedExplanations = true;
      personalizedContent.stepByStep = true;
    } else if (profile.preferences.pace === 'fast') {
      personalizedContent.quickTips = true;
      personalizedContent.summaryMode = true;
    }

    // Adjust based on complexity
    if (profile.preferences.complexity === 'simple') {
      personalizedContent.simplified = true;
      personalizedContent.basicConcepts = true;
    } else if (profile.preferences.complexity === 'comprehensive') {
      personalizedContent.advancedConcepts = true;
      personalizedContent.detailedDocumentation = true;
    }

    return personalizedContent;
  }

  /**
   * Adjust estimated time based on user profile
   */
  private adjustEstimatedTime(baseTime: number, profile: UserProfile): number {
    let adjustedTime = baseTime;

    // Adjust based on experience
    if (profile.experience === 'beginner') {
      adjustedTime *= 1.5;
    } else if (profile.experience === 'expert') {
      adjustedTime *= 0.7;
    }

    // Adjust based on pace
    if (profile.preferences.pace === 'slow') {
      adjustedTime *= 1.3;
    } else if (profile.preferences.pace === 'fast') {
      adjustedTime *= 0.8;
    }

    // Adjust based on complexity
    if (profile.preferences.complexity === 'simple') {
      adjustedTime *= 0.8;
    } else if (profile.preferences.complexity === 'comprehensive') {
      adjustedTime *= 1.4;
    }

    return Math.round(adjustedTime);
  }

  // Helper methods
  private determineCompanySize(user: any): 'startup' | 'small' | 'medium' | 'enterprise' {
    // This would be determined from user data or organization data
    return 'small';
  }

  private determineIndustry(user: any): string {
    // This would be determined from user data or organization data
    return 'technology';
  }

  private determineExperience(user: any, behavior: UserBehavior): 'beginner' | 'intermediate' | 'advanced' | 'expert' {
    if (behavior.completionRate > 0.8 && behavior.engagementScore > 0.7) {
      return 'expert';
    } else if (behavior.completionRate > 0.6 && behavior.engagementScore > 0.5) {
      return 'advanced';
    } else if (behavior.completionRate > 0.3 && behavior.engagementScore > 0.3) {
      return 'intermediate';
    } else {
      return 'beginner';
    }
  }

  private getDefaultPreferences(): UserPreferences {
    return {
      learningStyle: 'interactive',
      pace: 'normal',
      complexity: 'detailed',
      language: 'en',
      timezone: 'UTC'
    };
  }

  private calculateSessionDuration(progress: any[]): number {
    // Calculate total session duration from progress data
    return progress.reduce((total, p) => total + (p.timeSpent || 0), 0);
  }

  private analyzeClickPatterns(progress: any[]): string[] {
    // Analyze click patterns from progress data
    return progress.map(p => p.step?.key || '').filter(Boolean);
  }

  private identifyDropOffPoints(progress: any[]): string[] {
    // Identify where users drop off
    return progress
      .filter(p => !p.completed)
      .map(p => p.step?.key || '')
      .filter(Boolean);
  }

  private calculateCompletionRate(progress: any[]): number {
    if (progress.length === 0) return 0;
    const completed = progress.filter(p => p.completed).length;
    return completed / progress.length;
  }

  private calculateEngagementScore(progress: any[]): number {
    // Calculate engagement score based on various factors
    const completionRate = this.calculateCompletionRate(progress);
    const timeSpent = this.calculateSessionDuration(progress);
    const averageTimePerStep = timeSpent / progress.length;
    
    // Higher engagement if more time spent per step and higher completion
    return (completionRate * 0.7) + (Math.min(averageTimePerStep / 5, 1) * 0.3);
  }
}

// Export singleton instance
export const smartOnboardingFlowService = new SmartOnboardingFlowService();
