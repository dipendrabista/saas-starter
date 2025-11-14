/**
 * Database Migration for Onboarding System
 * 
 * Adds checklist and achievement models to the database
 */

import { prisma } from '@/lib/db';
import { logger } from '@/lib/logger';

async function migrateOnboardingSystem() {
  try {
    logger.info('Starting onboarding system migration...');

    // Create default checklist items
    const checklistItems = [
      {
        title: 'Complete Your Profile',
        description: 'Add your profile picture, bio, and contact information',
        category: 'profile',
        points: 50,
        difficulty: 'easy',
        prerequisites: JSON.stringify([]),
        rewards: JSON.stringify([{
          id: 'profile_badge',
          type: 'badge',
          name: 'Profile Master',
          description: 'Completed profile setup',
          icon: '👤',
          value: 1,
          rarity: 'common'
        }]),
        order: 1
      },
      {
        title: 'Invite Team Members',
        description: 'Invite at least 3 team members to your organization',
        category: 'team',
        points: 100,
        difficulty: 'medium',
        prerequisites: JSON.stringify(['profile_setup']),
        rewards: JSON.stringify([{
          id: 'team_badge',
          type: 'badge',
          name: 'Team Builder',
          description: 'Invited team members',
          icon: '👥',
          value: 1,
          rarity: 'uncommon'
        }]),
        order: 2
      },
      {
        title: 'Create Your First Project',
        description: 'Set up your first project with proper configuration',
        category: 'projects',
        points: 75,
        difficulty: 'medium',
        prerequisites: JSON.stringify(['profile_setup']),
        rewards: JSON.stringify([{
          id: 'project_badge',
          type: 'badge',
          name: 'Project Creator',
          description: 'Created first project',
          icon: '📁',
          value: 1,
          rarity: 'common'
        }]),
        order: 3
      },
      {
        title: 'Set Up Security',
        description: 'Enable two-factor authentication and security settings',
        category: 'security',
        points: 150,
        difficulty: 'hard',
        prerequisites: JSON.stringify(['profile_setup']),
        rewards: JSON.stringify([{
          id: 'security_badge',
          type: 'badge',
          name: 'Security Guardian',
          description: 'Enhanced account security',
          icon: '🔒',
          value: 1,
          rarity: 'rare'
        }]),
        order: 4
      },
      {
        title: 'Connect Integrations',
        description: 'Set up at least 2 integrations with external services',
        category: 'integrations',
        points: 125,
        difficulty: 'hard',
        prerequisites: JSON.stringify(['project_create']),
        rewards: JSON.stringify([{
          id: 'integration_badge',
          type: 'badge',
          name: 'Integration Expert',
          description: 'Connected external services',
          icon: '🔗',
          value: 1,
          rarity: 'uncommon'
        }]),
        order: 5
      }
    ];

    for (const item of checklistItems) {
      await prisma.checklistItem.create({
        data: item
      });
    }

    logger.info(`Created ${checklistItems.length} checklist items`);

    // Create default achievements
    const achievements = [
      {
        name: 'First Steps',
        description: 'Complete your first checklist item',
        icon: '🎯',
        points: 100,
        requirements: JSON.stringify([{
          type: 'complete_items',
          value: 1,
          target: 'any'
        }]),
        rarity: 'common'
      },
      {
        name: 'Profile Master',
        description: 'Complete all profile-related items',
        icon: '👤',
        points: 200,
        requirements: JSON.stringify([{
          type: 'complete_category',
          value: 1,
          target: 'profile'
        }]),
        rarity: 'uncommon'
      },
      {
        name: 'Team Builder',
        description: 'Complete all team-related items',
        icon: '👥',
        points: 300,
        requirements: JSON.stringify([{
          type: 'complete_category',
          value: 1,
          target: 'team'
        }]),
        rarity: 'uncommon'
      },
      {
        name: 'Security Expert',
        description: 'Complete all security-related items',
        icon: '🔒',
        points: 500,
        requirements: JSON.stringify([{
          type: 'complete_category',
          value: 1,
          target: 'security'
        }]),
        rarity: 'rare'
      },
      {
        name: 'Completionist',
        description: 'Complete all checklist items',
        icon: '🏆',
        points: 1000,
        requirements: JSON.stringify([{
          type: 'complete_items',
          value: 5,
          target: 'all'
        }]),
        rarity: 'legendary'
      }
    ];

    for (const achievement of achievements) {
      await prisma.achievement.create({
        data: achievement
      });
    }

    logger.info(`Created ${achievements.length} achievements`);

    logger.info('Onboarding system migration completed successfully!');
  } catch (error) {
    logger.error('Failed to migrate onboarding system', error);
    throw error;
  }
}

// Run if called directly
if (require.main === module) {
  migrateOnboardingSystem()
    .then(() => {
      logger.info('Onboarding system migration completed');
      process.exit(0);
    })
    .catch((error) => {
      logger.error('Onboarding system migration failed', error);
      process.exit(1);
    });
}

export { migrateOnboardingSystem };
