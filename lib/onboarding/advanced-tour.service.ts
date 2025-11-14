/**
 * Advanced Tour System Service
 * 
 * Enhanced tour capabilities with voice-over, animations, and interactive elements
 */

import { prisma } from '@/lib/db';
import { logger } from '@/lib/logger';

export interface AdvancedTour {
  id: string;
  name: string;
  description: string;
  target: string; // CSS selector or element ID
  content: TourContent[];
  position: 'top' | 'bottom' | 'left' | 'right' | 'center';
  isActive: boolean;
  order: number;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  estimatedTime: number; // in minutes
  prerequisites: string[];
  voiceOver?: VoiceOverConfig;
  animations: AnimationConfig[];
  interactiveElements: InteractiveElement[];
  accessibility: AccessibilityConfig;
  createdAt: Date;
  updatedAt: Date;
}

export interface TourContent {
  id: string;
  title: string;
  description: string;
  content: string;
  type: 'text' | 'image' | 'video' | 'interactive' | 'quiz';
  media?: string; // URL or path to media
  order: number;
  duration?: number; // in seconds
}

export interface VoiceOverConfig {
  enabled: boolean;
  voice: 'male' | 'female' | 'neutral';
  speed: number; // 0.5 to 2.0
  language: string;
  autoPlay: boolean;
  transcript: string;
}

export interface AnimationConfig {
  id: string;
  type: 'fade' | 'slide' | 'zoom' | 'bounce' | 'pulse' | 'shake' | 'highlight';
  duration: number; // in milliseconds
  delay: number; // in milliseconds
  easing: 'ease' | 'ease-in' | 'ease-out' | 'ease-in-out' | 'linear';
  direction?: 'up' | 'down' | 'left' | 'right';
  intensity?: number; // 0 to 1
}

export interface InteractiveElement {
  id: string;
  type: 'button' | 'input' | 'select' | 'checkbox' | 'radio' | 'slider' | 'hotspot';
  label: string;
  placeholder?: string;
  options?: string[];
  required: boolean;
  validation?: ValidationRule[];
  action?: string; // JavaScript function or API endpoint
}

export interface ValidationRule {
  type: 'required' | 'email' | 'minLength' | 'maxLength' | 'pattern';
  value?: any;
  message: string;
}

export interface AccessibilityConfig {
  highContrast: boolean;
  largeText: boolean;
  screenReader: boolean;
  keyboardNavigation: boolean;
  reducedMotion: boolean;
  colorBlindSupport: boolean;
}

export interface UserTourProgress {
  userId: string;
  tourId: string;
  currentStep: number;
  completedSteps: number[];
  skippedSteps: number[];
  timeSpent: number;
  interactions: TourInteraction[];
  completed: boolean;
  completedAt?: Date;
  startedAt: Date;
  lastActivity: Date;
}

export interface TourInteraction {
  stepId: string;
  action: string;
  timestamp: Date;
  data?: any;
  duration: number; // in milliseconds
}

export interface TourAnalytics {
  tourId: string;
  totalUsers: number;
  completedUsers: number;
  completionRate: number;
  averageTime: number;
  dropOffPoints: DropOffPoint[];
  userFeedback: UserFeedback[];
  popularSteps: PopularStep[];
}

export interface DropOffPoint {
  stepId: string;
  stepName: string;
  dropOffRate: number;
  commonReasons: string[];
}

export interface UserFeedback {
  userId: string;
  rating: number; // 1-5
  comment?: string;
  timestamp: Date;
}

export interface PopularStep {
  stepId: string;
  stepName: string;
  views: number;
  completionRate: number;
  averageTime: number;
}

export class AdvancedTourService {
  private tours: Map<string, AdvancedTour> = new Map();
  private userProgress: Map<string, UserTourProgress[]> = new Map();

  constructor() {
    this.initializeTours();
  }

  /**
   * Initialize advanced tours
   */
  private initializeTours(): void {
    const tours: AdvancedTour[] = [
      {
        id: 'dashboard_tour',
        name: 'Dashboard Tour',
        description: 'Comprehensive tour of the main dashboard',
        target: '[data-tour="dashboard"]',
        content: [
          {
            id: 'welcome',
            title: 'Welcome to Your Dashboard',
            description: 'Let\'s explore your main workspace',
            content: 'This is your central hub where you can access all features and see your activity overview.',
            type: 'text',
            order: 1,
            duration: 10
          },
          {
            id: 'navigation',
            title: 'Navigation Menu',
            description: 'Learn how to navigate the platform',
            content: 'Use the sidebar to access different sections of the platform.',
            type: 'text',
            order: 2,
            duration: 15
          },
          {
            id: 'quick_actions',
            title: 'Quick Actions',
            description: 'Discover quick action buttons',
            content: 'These buttons give you fast access to common tasks.',
            type: 'interactive',
            order: 3,
            duration: 20
          }
        ],
        position: 'bottom',
        isActive: true,
        order: 1,
        difficulty: 'beginner',
        estimatedTime: 5,
        prerequisites: [],
        voiceOver: {
          enabled: true,
          voice: 'female',
          speed: 1.0,
          language: 'en',
          autoPlay: false,
          transcript: 'Welcome to your dashboard. This is your central hub where you can access all features.'
        },
        animations: [
          {
            id: 'highlight_dashboard',
            type: 'highlight',
            duration: 2000,
            delay: 0,
            easing: 'ease-in-out',
            intensity: 0.8
          },
          {
            id: 'pulse_buttons',
            type: 'pulse',
            duration: 1000,
            delay: 500,
            easing: 'ease-in-out',
            intensity: 0.6
          }
        ],
        interactiveElements: [
          {
            id: 'try_navigation',
            type: 'button',
            label: 'Try Navigation',
            required: false,
            action: 'highlightNavigation'
          },
          {
            id: 'explore_features',
            type: 'button',
            label: 'Explore Features',
            required: false,
            action: 'showFeatureOverview'
          }
        ],
        accessibility: {
          highContrast: true,
          largeText: true,
          screenReader: true,
          keyboardNavigation: true,
          reducedMotion: false,
          colorBlindSupport: true
        },
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: 'settings_tour',
        name: 'Settings Tour',
        description: 'Learn about account settings and preferences',
        target: '[data-tour="settings"]',
        content: [
          {
            id: 'profile_settings',
            title: 'Profile Settings',
            description: 'Manage your personal information',
            content: 'Update your profile picture, name, and contact information.',
            type: 'text',
            order: 1,
            duration: 10
          },
          {
            id: 'security_settings',
            title: 'Security Settings',
            description: 'Enhance your account security',
            content: 'Set up two-factor authentication and manage your security preferences.',
            type: 'text',
            order: 2,
            duration: 15
          }
        ],
        position: 'right',
        isActive: true,
        order: 2,
        difficulty: 'intermediate',
        estimatedTime: 3,
        prerequisites: ['dashboard_tour'],
        voiceOver: {
          enabled: true,
          voice: 'male',
          speed: 1.1,
          language: 'en',
          autoPlay: false,
          transcript: 'Let\'s explore your account settings and security options.'
        },
        animations: [
          {
            id: 'slide_in',
            type: 'slide',
            duration: 800,
            delay: 0,
            easing: 'ease-out',
            direction: 'right',
            intensity: 0.7
          }
        ],
        interactiveElements: [
          {
            id: 'update_profile',
            type: 'button',
            label: 'Update Profile',
            required: false,
            action: 'openProfileSettings'
          }
        ],
        accessibility: {
          highContrast: true,
          largeText: true,
          screenReader: true,
          keyboardNavigation: true,
          reducedMotion: false,
          colorBlindSupport: true
        },
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ];

    tours.forEach(tour => this.tours.set(tour.id, tour));
  }

  /**
   * Get tour for user
   */
  async getTourForUser(userId: string, tourId: string): Promise<{
    tour: AdvancedTour;
    progress: UserTourProgress | null;
    canStart: boolean;
  } | null> {
    try {
      const tour = this.tours.get(tourId);
      if (!tour || !tour.isActive) {
        return null;
      }

      // Check prerequisites
      const canStart = await this.checkPrerequisites(userId, tour.prerequisites);
      if (!canStart) {
        return null;
      }

      // Get user progress
      const progress = await this.getUserTourProgress(userId, tourId);

      return {
        tour,
        progress,
        canStart
      };
    } catch (error) {
      logger.error('Failed to get tour for user', error);
      return null;
    }
  }

  /**
   * Start tour for user
   */
  async startTour(userId: string, tourId: string): Promise<UserTourProgress> {
    try {
      const tour = this.tours.get(tourId);
      if (!tour) {
        throw new Error('Tour not found');
      }

      // Create or update progress
      const progress: UserTourProgress = {
        userId,
        tourId,
        currentStep: 0,
        completedSteps: [],
        skippedSteps: [],
        timeSpent: 0,
        interactions: [],
        completed: false,
        startedAt: new Date(),
        lastActivity: new Date()
      };

      // Save progress
      await this.saveUserTourProgress(progress);

      // Track tour start
      await this.trackTourEvent(userId, tourId, 'tour_started');

      return progress;
    } catch (error) {
      logger.error('Failed to start tour', error);
      throw error;
    }
  }

  /**
   * Complete tour step
   */
  async completeStep(userId: string, tourId: string, stepId: string, data?: any): Promise<boolean> {
    try {
      const progress = await this.getUserTourProgress(userId, tourId);
      if (!progress) {
        return false;
      }

      // Update progress
      progress.completedSteps.push(parseInt(stepId));
      progress.currentStep = Math.max(progress.currentStep, parseInt(stepId) + 1);
      progress.lastActivity = new Date();

      // Check if tour is completed
      const tour = this.tours.get(tourId);
      if (tour && progress.completedSteps.length >= tour.content.length) {
        progress.completed = true;
        progress.completedAt = new Date();
        await this.trackTourEvent(userId, tourId, 'tour_completed');
      }

      // Save progress
      await this.saveUserTourProgress(progress);

      // Track step completion
      await this.trackTourEvent(userId, tourId, 'step_completed', { stepId, data });

      return true;
    } catch (error) {
      logger.error('Failed to complete step', error);
      return false;
    }
  }

  /**
   * Skip tour step
   */
  async skipStep(userId: string, tourId: string, stepId: string): Promise<boolean> {
    try {
      const progress = await this.getUserTourProgress(userId, tourId);
      if (!progress) {
        return false;
      }

      // Update progress
      progress.skippedSteps.push(parseInt(stepId));
      progress.currentStep = Math.max(progress.currentStep, parseInt(stepId) + 1);
      progress.lastActivity = new Date();

      // Save progress
      await this.saveUserTourProgress(progress);

      // Track step skip
      await this.trackTourEvent(userId, tourId, 'step_skipped', { stepId });

      return true;
    } catch (error) {
      logger.error('Failed to skip step', error);
      return false;
    }
  }

  /**
   * Track tour interaction
   */
  async trackInteraction(userId: string, tourId: string, stepId: string, action: string, data?: any): Promise<void> {
    try {
      const progress = await this.getUserTourProgress(userId, tourId);
      if (!progress) {
        return;
      }

      // Record interaction
      const interaction: TourInteraction = {
        stepId,
        action,
        timestamp: new Date(),
        data,
        duration: 0 // This would be calculated based on previous interaction
      };

      progress.interactions.push(interaction);
      progress.lastActivity = new Date();

      // Save progress
      await this.saveUserTourProgress(progress);

      // Track interaction
      await this.trackTourEvent(userId, tourId, 'interaction', { stepId, action, data });
    } catch (error) {
      logger.error('Failed to track interaction', error);
    }
  }

  /**
   * Get tour analytics
   */
  async getTourAnalytics(tourId: string): Promise<TourAnalytics | null> {
    try {
      const tour = this.tours.get(tourId);
      if (!tour) {
        return null;
      }

      // Get all user progress for this tour
      const allProgress = await this.getAllTourProgress(tourId);
      
      // Calculate analytics
      const totalUsers = allProgress.length;
      const completedUsers = allProgress.filter(p => p.completed).length;
      const completionRate = totalUsers > 0 ? (completedUsers / totalUsers) * 100 : 0;
      const averageTime = this.calculateAverageTime(allProgress);
      const dropOffPoints = this.calculateDropOffPoints(allProgress, tour);
      const userFeedback = await this.getUserFeedback(tourId);
      const popularSteps = this.calculatePopularSteps(allProgress, tour);

      return {
        tourId,
        totalUsers,
        completedUsers,
        completionRate,
        averageTime,
        dropOffPoints,
        userFeedback,
        popularSteps
      };
    } catch (error) {
      logger.error('Failed to get tour analytics', error);
      return null;
    }
  }

  /**
   * Get all tours
   */
  getAllTours(): AdvancedTour[] {
    return Array.from(this.tours.values());
  }

  /**
   * Get active tours
   */
  getActiveTours(): AdvancedTour[] {
    return Array.from(this.tours.values()).filter(tour => tour.isActive);
  }

  // Helper methods
  private async checkPrerequisites(userId: string, prerequisites: string[]): Promise<boolean> {
    // Check if user has completed prerequisite tours
    // This would be implemented with actual database queries
    return true; // Mock implementation
  }

  private async getUserTourProgress(userId: string, tourId: string): Promise<UserTourProgress | null> {
    const userProgress = this.userProgress.get(userId) || [];
    return userProgress.find(p => p.tourId === tourId) || null;
  }

  private async saveUserTourProgress(progress: UserTourProgress): Promise<void> {
    const userProgress = this.userProgress.get(progress.userId) || [];
    const existingIndex = userProgress.findIndex(p => p.tourId === progress.tourId);
    
    if (existingIndex >= 0) {
      userProgress[existingIndex] = progress;
    } else {
      userProgress.push(progress);
    }
    
    this.userProgress.set(progress.userId, userProgress);
  }

  private async trackTourEvent(userId: string, tourId: string, event: string, data?: any): Promise<void> {
    // This would be implemented with actual event tracking
    logger.info('Tour event tracked', { userId, tourId, event, data });
  }

  private async getAllTourProgress(tourId: string): Promise<UserTourProgress[]> {
    const allProgress: UserTourProgress[] = [];
    
    for (const userProgress of this.userProgress.values()) {
      const tourProgress = userProgress.filter(p => p.tourId === tourId);
      allProgress.push(...tourProgress);
    }
    
    return allProgress;
  }

  private calculateAverageTime(progress: UserTourProgress[]): number {
    if (progress.length === 0) return 0;
    
    const totalTime = progress.reduce((sum, p) => sum + p.timeSpent, 0);
    return totalTime / progress.length;
  }

  private calculateDropOffPoints(progress: UserTourProgress[], tour: AdvancedTour): DropOffPoint[] {
    const dropOffPoints: DropOffPoint[] = [];
    
    for (let i = 0; i < tour.content.length; i++) {
      const step = tour.content[i];
      const stepId = i.toString();
      
      const usersAtStep = progress.filter(p => p.currentStep >= i).length;
      const usersCompletedStep = progress.filter(p => p.completedSteps.includes(i)).length;
      const dropOffRate = usersAtStep > 0 ? ((usersAtStep - usersCompletedStep) / usersAtStep) * 100 : 0;
      
      if (dropOffRate > 0) {
        dropOffPoints.push({
          stepId,
          stepName: step.title,
          dropOffRate,
          commonReasons: ['Too complex', 'Not relevant', 'Technical issues']
        });
      }
    }
    
    return dropOffPoints;
  }

  private async getUserFeedback(tourId: string): Promise<UserFeedback[]> {
    // This would be implemented with actual feedback data
    return [];
  }

  private calculatePopularSteps(progress: UserTourProgress[], tour: AdvancedTour): PopularStep[] {
    const popularSteps: PopularStep[] = [];
    
    for (let i = 0; i < tour.content.length; i++) {
      const step = tour.content[i];
      const stepId = i.toString();
      
      const views = progress.filter(p => p.currentStep >= i).length;
      const completions = progress.filter(p => p.completedSteps.includes(i)).length;
      const completionRate = views > 0 ? (completions / views) * 100 : 0;
      const averageTime = 30; // Mock average time
      
      popularSteps.push({
        stepId,
        stepName: step.title,
        views,
        completionRate,
        averageTime
      });
    }
    
    return popularSteps.sort((a, b) => b.views - a.views);
  }
}

// Export singleton instance
export const advancedTourService = new AdvancedTourService();
