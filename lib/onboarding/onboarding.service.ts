/**
 * Onboarding Service
 * 
 * Production-ready onboarding system with:
 * - Progressive onboarding steps
 * - Feature introduction tours
 * - Welcome email sequences
 * - Onboarding progress tracking
 * - Personalized setup recommendations
 */

import { prisma } from '@/lib/db';
import { logger } from '@/lib/logger';
import { sendEmail } from '@/lib/email';

export interface OnboardingStep {
  id: string;
  key: string;
  title: string;
  description?: string;
  type: 'welcome' | 'tour' | 'setup' | 'completion';
  order: number;
  isActive: boolean;
  config?: any;
}

export interface OnboardingProgress {
  userId: string;
  stepId: string;
  completed: boolean;
  data?: any;
  completedAt?: Date;
}

export interface OnboardingTour {
  id: string;
  name: string;
  description?: string;
  target: string;
  content: string;
  position: 'top' | 'bottom' | 'left' | 'right';
  order: number;
  isActive: boolean;
}

export interface OnboardingEmail {
  id: string;
  name: string;
  subject: string;
  template: string;
  delay: number; // hours after signup
  order: number;
  isActive: boolean;
}

export interface OnboardingRecommendation {
  id: string;
  userId: string;
  type: 'setup' | 'feature' | 'integration' | 'upgrade';
  title: string;
  description: string;
  action?: string;
  priority: number;
  isActive: boolean;
  dismissed: boolean;
}

export class OnboardingService {
  /**
   * Initialize onboarding for a new user
   */
  async initializeUserOnboarding(userId: string): Promise<void> {
    try {
      logger.info('Initializing user onboarding', { userId });

      // Get all active onboarding steps
      const steps = await prisma.onboardingStep.findMany({
        where: { isActive: true },
        orderBy: { order: 'asc' }
      });

      // Create progress records for each step
      const progressRecords = steps.map(step => ({
        userId,
        stepId: step.id,
        completed: false
      }));

      await prisma.userOnboardingProgress.createMany({
        data: progressRecords,
        skipDuplicates: true
      });

      // Schedule welcome emails
      await this.scheduleWelcomeEmails(userId);

      // Generate initial recommendations
      await this.generateInitialRecommendations(userId);

      logger.info('User onboarding initialized', { userId, stepsCount: steps.length });
    } catch (error) {
      logger.error('Failed to initialize user onboarding', error, { userId });
      throw error;
    }
  }

  /**
   * Get user's onboarding progress
   */
  async getUserProgress(userId: string): Promise<{
    totalSteps: number;
    completedSteps: number;
    progressPercentage: number;
    currentStep?: OnboardingStep;
    nextStep?: OnboardingStep;
    completedSteps: OnboardingStep[];
    remainingSteps: OnboardingStep[];
  }> {
    try {
      const progress = await prisma.userOnboardingProgress.findMany({
        where: { userId },
        include: {
          step: true
        },
        orderBy: { step: { order: 'asc' } }
      });

      const totalSteps = progress.length;
      const completedSteps = progress.filter(p => p.completed).length;
      const progressPercentage = totalSteps > 0 ? (completedSteps / totalSteps) * 100 : 0;

      const currentStep = progress.find(p => !p.completed)?.step;
      const nextStep = progress.find(p => !p.completed && p.step.order > (currentStep?.order || 0))?.step;

      const completedStepsList = progress
        .filter(p => p.completed)
        .map(p => p.step);

      const remainingSteps = progress
        .filter(p => !p.completed)
        .map(p => p.step);

      return {
        totalSteps,
        completedSteps,
        progressPercentage,
        currentStep,
        nextStep,
        completedSteps: completedStepsList,
        remainingSteps
      };
    } catch (error) {
      logger.error('Failed to get user progress', error, { userId });
      throw error;
    }
  }

  /**
   * Complete an onboarding step
   */
  async completeStep(userId: string, stepKey: string, data?: any): Promise<void> {
    try {
      const step = await prisma.onboardingStep.findUnique({
        where: { key: stepKey }
      });

      if (!step) {
        throw new Error(`Onboarding step not found: ${stepKey}`);
      }

      await prisma.userOnboardingProgress.upsert({
        where: {
          userId_stepId: {
            userId,
            stepId: step.id
          }
        },
        update: {
          completed: true,
          data: data ? JSON.stringify(data) : null,
          completedAt: new Date()
        },
        create: {
          userId,
          stepId: step.id,
          completed: true,
          data: data ? JSON.stringify(data) : null,
          completedAt: new Date()
        }
      });

      logger.info('Onboarding step completed', { userId, stepKey, stepId: step.id });

      // Check if onboarding is complete
      await this.checkOnboardingCompletion(userId);
    } catch (error) {
      logger.error('Failed to complete onboarding step', error, { userId, stepKey });
      throw error;
    }
  }

  /**
   * Get available tours for user
   */
  async getUserTours(userId: string): Promise<OnboardingTour[]> {
    try {
      const tours = await prisma.onboardingTour.findMany({
        where: { isActive: true },
        orderBy: { order: 'asc' }
      });

      // Filter out completed tours
      const userTours = await prisma.userOnboardingTour.findMany({
        where: { userId },
        select: { tourId: true, completed: true, skipped: true }
      });

      const completedTourIds = userTours
        .filter(ut => ut.completed || ut.skipped)
        .map(ut => ut.tourId);

      return tours.filter(tour => !completedTourIds.includes(tour.id));
    } catch (error) {
      logger.error('Failed to get user tours', error, { userId });
      throw error;
    }
  }

  /**
   * Complete a tour
   */
  async completeTour(userId: string, tourId: string, skipped: boolean = false): Promise<void> {
    try {
      await prisma.userOnboardingTour.upsert({
        where: {
          userId_tourId: {
            userId,
            tourId
          }
        },
        update: {
          completed: !skipped,
          skipped,
          completedAt: skipped ? null : new Date()
        },
        create: {
          userId,
          tourId,
          completed: !skipped,
          skipped,
          completedAt: skipped ? null : new Date()
        }
      });

      logger.info('Tour completed', { userId, tourId, skipped });
    } catch (error) {
      logger.error('Failed to complete tour', error, { userId, tourId });
      throw error;
    }
  }

  /**
   * Get user recommendations
   */
  async getUserRecommendations(userId: string): Promise<OnboardingRecommendation[]> {
    try {
      const recommendations = await prisma.onboardingRecommendation.findMany({
        where: {
          userId,
          isActive: true,
          dismissed: false
        },
        orderBy: [
          { priority: 'desc' },
          { createdAt: 'asc' }
        ]
      });

      return recommendations;
    } catch (error) {
      logger.error('Failed to get user recommendations', error, { userId });
      throw error;
    }
  }

  /**
   * Dismiss a recommendation
   */
  async dismissRecommendation(userId: string, recommendationId: string): Promise<void> {
    try {
      await prisma.onboardingRecommendation.update({
        where: { id: recommendationId },
        data: {
          dismissed: true,
          dismissedAt: new Date()
        }
      });

      logger.info('Recommendation dismissed', { userId, recommendationId });
    } catch (error) {
      logger.error('Failed to dismiss recommendation', error, { userId, recommendationId });
      throw error;
    }
  }

  /**
   * Schedule welcome emails for user
   */
  private async scheduleWelcomeEmails(userId: string): Promise<void> {
    try {
      const emails = await prisma.onboardingEmail.findMany({
        where: { isActive: true },
        orderBy: { order: 'asc' }
      });

      for (const email of emails) {
        await prisma.userOnboardingEmail.create({
          data: {
            userId,
            emailId: email.id
          }
        });
      }

      logger.info('Welcome emails scheduled', { userId, emailsCount: emails.length });
    } catch (error) {
      logger.error('Failed to schedule welcome emails', error, { userId });
      throw error;
    }
  }

  /**
   * Generate initial recommendations for user
   */
  private async generateInitialRecommendations(userId: string): Promise<void> {
    try {
      const recommendations = [
        {
          userId,
          type: 'setup',
          title: 'Complete Your Profile',
          description: 'Add your profile picture and bio to get started',
          action: '/profile',
          priority: 5
        },
        {
          userId,
          type: 'feature',
          title: 'Explore the Dashboard',
          description: 'Take a tour of your dashboard to learn the basics',
          action: '/dashboard',
          priority: 4
        },
        {
          userId,
          type: 'integration',
          title: 'Connect Your First Integration',
          description: 'Connect your first service to unlock powerful features',
          action: '/integrations',
          priority: 3
        }
      ];

      await prisma.onboardingRecommendation.createMany({
        data: recommendations
      });

      logger.info('Initial recommendations generated', { userId, recommendationsCount: recommendations.length });
    } catch (error) {
      logger.error('Failed to generate initial recommendations', error, { userId });
      throw error;
    }
  }

  /**
   * Check if onboarding is complete
   */
  private async checkOnboardingCompletion(userId: string): Promise<void> {
    try {
      const progress = await this.getUserProgress(userId);
      
      if (progress.progressPercentage === 100) {
        // Mark onboarding as complete
        await this.completeStep(userId, 'onboarding_complete');
        
        // Send completion email
        await this.sendCompletionEmail(userId);
        
        logger.info('Onboarding completed', { userId });
      }
    } catch (error) {
      logger.error('Failed to check onboarding completion', error, { userId });
      throw error;
    }
  }

  /**
   * Send completion email
   */
  private async sendCompletionEmail(userId: string): Promise<void> {
    try {
      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { email: true, name: true }
      });

      if (!user) return;

      const emailContent = `
        <h1>🎉 Welcome to the platform!</h1>
        <p>Hi ${user.name || 'there'},</p>
        <p>Congratulations! You've completed the onboarding process and are ready to make the most of our platform.</p>
        <p>Here are some next steps to get you started:</p>
        <ul>
          <li>Explore your dashboard</li>
          <li>Set up your first project</li>
          <li>Invite team members</li>
          <li>Check out our integrations</li>
        </ul>
        <p>If you have any questions, don't hesitate to reach out to our support team.</p>
        <p>Happy building!</p>
      `;

      await sendEmail({
        to: user.email,
        subject: '🎉 Welcome! You\'re all set up',
        html: emailContent
      });

      logger.info('Completion email sent', { userId, email: user.email });
    } catch (error) {
      logger.error('Failed to send completion email', error, { userId });
      // Don't throw error - this is not critical
    }
  }

  /**
   * Process pending emails
   */
  async processPendingEmails(): Promise<void> {
    try {
      const pendingEmails = await prisma.userOnboardingEmail.findMany({
        where: {
          sent: false,
          email: {
            isActive: true
          }
        },
        include: {
          user: {
            select: { email: true, name: true, createdAt: true }
          },
          email: true
        }
      });

      for (const userEmail of pendingEmails) {
        const userCreatedAt = userEmail.user.createdAt;
        const emailDelay = userEmail.email.delay;
        const shouldSend = new Date().getTime() - userCreatedAt.getTime() >= emailDelay * 60 * 60 * 1000;

        if (shouldSend) {
          await this.sendOnboardingEmail(userEmail.user.email, userEmail.email, userEmail.user.name);
          
          await prisma.userOnboardingEmail.update({
            where: { id: userEmail.id },
            data: {
              sent: true,
              sentAt: new Date()
            }
          });
        }
      }

      logger.info('Pending emails processed', { processedCount: pendingEmails.length });
    } catch (error) {
      logger.error('Failed to process pending emails', error);
      throw error;
    }
  }

  /**
   * Send onboarding email
   */
  private async sendOnboardingEmail(userEmail: string, emailTemplate: any, userName?: string): Promise<void> {
    try {
      // Replace placeholders in template
      let content = emailTemplate.template;
      content = content.replace(/\{\{name\}\}/g, userName || 'there');
      content = content.replace(/\{\{email\}\}/g, userEmail);

      await sendEmail({
        to: userEmail,
        subject: emailTemplate.subject,
        html: content
      });

      logger.info('Onboarding email sent', { email: userEmail, templateId: emailTemplate.id });
    } catch (error) {
      logger.error('Failed to send onboarding email', error, { email: userEmail });
      throw error;
    }
  }
}

// Export singleton instance
export const onboardingService = new OnboardingService();
