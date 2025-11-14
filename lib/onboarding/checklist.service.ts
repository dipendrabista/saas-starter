/**
 * Interactive Checklist Service
 * 
 * Gamified checklist system with progress rewards and achievements
 */

import { prisma } from '@/lib/db';
import { logger } from '@/lib/logger';

export interface ChecklistItem {
  id: string;
  title: string;
  description: string;
  category: string;
  points: number;
  difficulty: 'easy' | 'medium' | 'hard';
  prerequisites: string[];
  rewards: Reward[];
  isCompleted: boolean;
  completedAt?: Date;
  timeSpent: number;
  attempts: number;
}

export interface Reward {
  id: string;
  type: 'badge' | 'points' | 'unlock' | 'achievement';
  name: string;
  description: string;
  icon: string;
  value: number;
  rarity: 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary';
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  points: number;
  requirements: AchievementRequirement[];
  isUnlocked: boolean;
  unlockedAt?: Date;
  rarity: 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary';
}

export interface AchievementRequirement {
  type: 'complete_items' | 'complete_category' | 'earn_points' | 'time_spent' | 'streak';
  value: number;
  target: string;
}

export interface UserProgress {
  userId: string;
  totalPoints: number;
  level: number;
  experience: number;
  completedItems: number;
  totalItems: number;
  completionRate: number;
  streak: number;
  lastActivity: Date;
  achievements: Achievement[];
  rewards: Reward[];
  leaderboardPosition: number;
}

export interface LeaderboardEntry {
  userId: string;
  userName: string;
  totalPoints: number;
  level: number;
  completedItems: number;
  rank: number;
  avatar?: string;
}

export class InteractiveChecklistService {
  private checklistItems: ChecklistItem[] = [];
  private achievements: Achievement[] = [];
  private rewards: Reward[] = [];

  constructor() {
    this.initializeChecklistItems();
    this.initializeAchievements();
    this.initializeRewards();
  }

  /**
   * Initialize checklist items
   */
  private initializeChecklistItems(): void {
    this.checklistItems = [
      {
        id: 'profile_setup',
        title: 'Complete Your Profile',
        description: 'Add your profile picture, bio, and contact information',
        category: 'profile',
        points: 50,
        difficulty: 'easy',
        prerequisites: [],
        rewards: [
          {
            id: 'profile_badge',
            type: 'badge',
            name: 'Profile Master',
            description: 'Completed profile setup',
            icon: '👤',
            value: 1,
            rarity: 'common'
          }
        ],
        isCompleted: false,
        timeSpent: 0,
        attempts: 0
      },
      {
        id: 'team_invite',
        title: 'Invite Team Members',
        description: 'Invite at least 3 team members to your organization',
        category: 'team',
        points: 100,
        difficulty: 'medium',
        prerequisites: ['profile_setup'],
        rewards: [
          {
            id: 'team_badge',
            type: 'badge',
            name: 'Team Builder',
            description: 'Invited team members',
            icon: '👥',
            value: 1,
            rarity: 'uncommon'
          }
        ],
        isCompleted: false,
        timeSpent: 0,
        attempts: 0
      },
      {
        id: 'project_create',
        title: 'Create Your First Project',
        description: 'Set up your first project with proper configuration',
        category: 'projects',
        points: 75,
        difficulty: 'medium',
        prerequisites: ['profile_setup'],
        rewards: [
          {
            id: 'project_badge',
            type: 'badge',
            name: 'Project Creator',
            description: 'Created first project',
            icon: '📁',
            value: 1,
            rarity: 'common'
          }
        ],
        isCompleted: false,
        timeSpent: 0,
        attempts: 0
      },
      {
        id: 'security_setup',
        title: 'Set Up Security',
        description: 'Enable two-factor authentication and security settings',
        category: 'security',
        points: 150,
        difficulty: 'hard',
        prerequisites: ['profile_setup'],
        rewards: [
          {
            id: 'security_badge',
            type: 'badge',
            name: 'Security Guardian',
            description: 'Enhanced account security',
            icon: '🔒',
            value: 1,
            rarity: 'rare'
          }
        ],
        isCompleted: false,
        timeSpent: 0,
        attempts: 0
      },
      {
        id: 'integration_setup',
        title: 'Connect Integrations',
        description: 'Set up at least 2 integrations with external services',
        category: 'integrations',
        points: 125,
        difficulty: 'hard',
        prerequisites: ['project_create'],
        rewards: [
          {
            id: 'integration_badge',
            type: 'badge',
            name: 'Integration Expert',
            description: 'Connected external services',
            icon: '🔗',
            value: 1,
            rarity: 'uncommon'
          }
        ],
        isCompleted: false,
        timeSpent: 0,
        attempts: 0
      }
    ];
  }

  /**
   * Initialize achievements
   */
  private initializeAchievements(): void {
    this.achievements = [
      {
        id: 'first_steps',
        name: 'First Steps',
        description: 'Complete your first checklist item',
        icon: '🎯',
        points: 100,
        requirements: [
          {
            type: 'complete_items',
            value: 1,
            target: 'any'
          }
        ],
        isUnlocked: false,
        rarity: 'common'
      },
      {
        id: 'profile_master',
        name: 'Profile Master',
        description: 'Complete all profile-related items',
        icon: '👤',
        points: 200,
        requirements: [
          {
            type: 'complete_category',
            value: 1,
            target: 'profile'
          }
        ],
        isUnlocked: false,
        rarity: 'uncommon'
      },
      {
        id: 'team_builder',
        name: 'Team Builder',
        description: 'Complete all team-related items',
        icon: '👥',
        points: 300,
        requirements: [
          {
            type: 'complete_category',
            value: 1,
            target: 'team'
          }
        ],
        isUnlocked: false,
        rarity: 'uncommon'
      },
      {
        id: 'security_expert',
        name: 'Security Expert',
        description: 'Complete all security-related items',
        icon: '🔒',
        points: 500,
        requirements: [
          {
            type: 'complete_category',
            value: 1,
            target: 'security'
          }
        ],
        isUnlocked: false,
        rarity: 'rare'
      },
      {
        id: 'completionist',
        name: 'Completionist',
        description: 'Complete all checklist items',
        icon: '🏆',
        points: 1000,
        requirements: [
          {
            type: 'complete_items',
            value: 5,
            target: 'all'
          }
        ],
        isUnlocked: false,
        rarity: 'legendary'
      },
      {
        id: 'speed_demon',
        name: 'Speed Demon',
        description: 'Complete 3 items in under 10 minutes',
        icon: '⚡',
        points: 250,
        requirements: [
          {
            type: 'time_spent',
            value: 10,
            target: 'minutes'
          }
        ],
        isUnlocked: false,
        rarity: 'rare'
      },
      {
        id: 'streak_master',
        name: 'Streak Master',
        description: 'Maintain a 7-day completion streak',
        icon: '🔥',
        points: 400,
        requirements: [
          {
            type: 'streak',
            value: 7,
            target: 'days'
          }
        ],
        isUnlocked: false,
        rarity: 'epic'
      }
    ];
  }

  /**
   * Initialize rewards
   */
  private initializeRewards(): void {
    this.rewards = [
      {
        id: 'points_bonus',
        type: 'points',
        name: 'Points Bonus',
        description: 'Extra points for completion',
        icon: '⭐',
        value: 50,
        rarity: 'common'
      },
      {
        id: 'unlock_feature',
        type: 'unlock',
        name: 'Feature Unlock',
        description: 'Unlock advanced features',
        icon: '🔓',
        value: 1,
        rarity: 'uncommon'
      },
      {
        id: 'premium_badge',
        type: 'badge',
        name: 'Premium Member',
        description: 'Exclusive premium badge',
        icon: '💎',
        value: 1,
        rarity: 'epic'
      }
    ];
  }

  /**
   * Get user progress
   */
  async getUserProgress(userId: string): Promise<UserProgress> {
    try {
      // Get user's completed items
      const completedItems = await this.getCompletedItems(userId);
      
      // Calculate progress metrics
      const totalPoints = completedItems.reduce((sum, item) => sum + item.points, 0);
      const level = this.calculateLevel(totalPoints);
      const experience = totalPoints;
      const completionRate = (completedItems.length / this.checklistItems.length) * 100;
      
      // Get user achievements
      const userAchievements = await this.getUserAchievements(userId);
      
      // Get user rewards
      const userRewards = await this.getUserRewards(userId);
      
      // Get streak
      const streak = await this.getUserStreak(userId);
      
      // Get leaderboard position
      const leaderboardPosition = await this.getLeaderboardPosition(userId);
      
      return {
        userId,
        totalPoints,
        level,
        experience,
        completedItems: completedItems.length,
        totalItems: this.checklistItems.length,
        completionRate,
        streak,
        lastActivity: new Date(),
        achievements: userAchievements,
        rewards: userRewards,
        leaderboardPosition
      };
    } catch (error) {
      logger.error('Failed to get user progress', error);
      throw error;
    }
  }

  /**
   * Complete checklist item
   */
  async completeItem(userId: string, itemId: string): Promise<{
    success: boolean;
    points: number;
    rewards: Reward[];
    achievements: Achievement[];
    levelUp: boolean;
    newLevel?: number;
  }> {
    try {
      const item = this.checklistItems.find(i => i.id === itemId);
      if (!item) {
        throw new Error('Checklist item not found');
      }

      // Check prerequisites
      const prerequisitesMet = await this.checkPrerequisites(userId, item.prerequisites);
      if (!prerequisitesMet) {
        throw new Error('Prerequisites not met');
      }

      // Mark item as completed
      await this.markItemCompleted(userId, itemId);
      
      // Calculate rewards
      const rewards = await this.calculateRewards(userId, item);
      
      // Check for achievements
      const newAchievements = await this.checkAchievements(userId);
      
      // Check for level up
      const levelUp = await this.checkLevelUp(userId);
      const newLevel = levelUp ? await this.getUserLevel(userId) : undefined;
      
      // Track completion
      await this.trackCompletion(userId, itemId, item.points);
      
      return {
        success: true,
        points: item.points,
        rewards,
        achievements: newAchievements,
        levelUp,
        newLevel
      };
    } catch (error) {
      logger.error('Failed to complete checklist item', error);
      throw error;
    }
  }

  /**
   * Get leaderboard
   */
  async getLeaderboard(limit: number = 10): Promise<LeaderboardEntry[]> {
    try {
      // Get leaderboard from database
      const leaderboardData = await prisma.user.findMany({
        select: {
          id: true,
          name: true,
          email: true,
          avatar: true,
          onboardingProgress: {
            select: {
              completedSteps: true,
              timeSpent: true
            }
          }
        },
        orderBy: {
          onboardingProgress: {
            _count: 'desc'
          }
        },
        take: limit
      });

      const leaderboard: LeaderboardEntry[] = leaderboardData.map((user, index) => {
        const completedSteps = user.onboardingProgress?.completedSteps?.length || 0;
        const totalPoints = completedSteps * 100; // 100 points per step
        const level = Math.floor(totalPoints / 200) + 1;

        return {
          userId: user.id,
          userName: user.name || user.email,
          totalPoints,
          level,
          completedItems: completedSteps,
          rank: index + 1,
          avatar: user.avatar || '👤'
        };
      });

      return leaderboard;
    } catch (error) {
      logger.error('Failed to get leaderboard', error);
      throw error;
    }
  }

  /**
   * Get checklist items
   */
  async getChecklistItems(): Promise<ChecklistItem[]> {
    try {
      const items = await prisma.checklistItem.findMany({
        where: { isActive: true },
        orderBy: { order: 'asc' }
      });

      return items.map(item => ({
        id: item.id,
        title: item.title,
        description: item.description,
        category: item.category,
        points: item.points,
        difficulty: item.difficulty,
        prerequisites: JSON.parse(item.prerequisites),
        rewards: JSON.parse(item.rewards),
        isCompleted: false, // This will be set based on user progress
        order: item.order
      }));
    } catch (error) {
      logger.error('Failed to get checklist items', error);
      return [];
    }
  }

  /**
   * Get achievements
   */
  async getAchievements(): Promise<Achievement[]> {
    try {
      const achievements = await prisma.achievement.findMany({
        where: { isActive: true },
        orderBy: { points: 'desc' }
      });

      return achievements.map(achievement => ({
        id: achievement.id,
        name: achievement.name,
        description: achievement.description,
        icon: achievement.icon,
        points: achievement.points,
        requirements: JSON.parse(achievement.requirements),
        rarity: achievement.rarity,
        isUnlocked: false // This will be set based on user progress
      }));
    } catch (error) {
      logger.error('Failed to get achievements', error);
      return [];
    }
  }

  /**
   * Get rewards
   */
  getRewards(): Reward[] {
    return this.rewards;
  }

  // Helper methods
  private async getCompletedItems(userId: string): Promise<ChecklistItem[]> {
    // This would be implemented with actual database queries
    return this.checklistItems.filter(item => item.isCompleted);
  }

  private calculateLevel(points: number): number {
    return Math.floor(points / 200) + 1;
  }

  private async getUserAchievements(userId: string): Promise<Achievement[]> {
    // This would be implemented with actual database queries
    return this.achievements.filter(achievement => achievement.isUnlocked);
  }

  private async getUserRewards(userId: string): Promise<Reward[]> {
    // This would be implemented with actual database queries
    return this.rewards;
  }

  private async getUserStreak(userId: string): Promise<number> {
    // This would be implemented with actual database queries
    return 3; // Mock streak
  }

  private async getLeaderboardPosition(userId: string): Promise<number> {
    // This would be implemented with actual database queries
    return 5; // Mock position
  }

  private async checkPrerequisites(userId: string, prerequisites: string[]): Promise<boolean> {
    // This would be implemented with actual database queries
    return true; // Mock implementation
  }

  private async markItemCompleted(userId: string, itemId: string): Promise<void> {
    // This would be implemented with actual database operations
    logger.info('Item completed', { userId, itemId });
  }

  private async calculateRewards(userId: string, item: ChecklistItem): Promise<Reward[]> {
    return item.rewards;
  }

  private async checkAchievements(userId: string): Promise<Achievement[]> {
    // This would be implemented with actual achievement checking
    return [];
  }

  private async checkLevelUp(userId: string): Promise<boolean> {
    // This would be implemented with actual level checking
    return false;
  }

  private async getUserLevel(userId: string): Promise<number> {
    // This would be implemented with actual level calculation
    return 1;
  }

  private async trackCompletion(userId: string, itemId: string, points: number): Promise<void> {
    // This would be implemented with actual tracking
    logger.info('Completion tracked', { userId, itemId, points });
  }
}

// Export singleton instance
export const interactiveChecklistService = new InteractiveChecklistService();
