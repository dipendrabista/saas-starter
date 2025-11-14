/**
 * Seed Onboarding Data
 * 
 * This script seeds the database with default onboarding steps, tours, emails, and recommendations
 */

import { PrismaClient } from '@prisma/client';
import { logger } from '../lib/logger';

const prisma = new PrismaClient();

async function seedOnboardingData() {
  try {
    logger.info('Starting onboarding data seeding...');

    // 1. Create Onboarding Steps
    const onboardingSteps = [
      {
        key: 'welcome_message',
        title: 'Welcome Message',
        description: 'Show welcome message to new users',
        type: 'welcome',
        order: 1,
        isActive: true,
        config: JSON.stringify({
          showModal: true,
          allowSkip: false,
          autoClose: false
        })
      },
      {
        key: 'profile_setup',
        title: 'Complete Profile Setup',
        description: 'Add profile picture, bio, and contact information',
        type: 'setup',
        order: 2,
        isActive: true,
        config: JSON.stringify({
          requiredFields: ['name', 'email'],
          optionalFields: ['bio', 'avatar', 'phone'],
          redirectAfter: '/dashboard'
        })
      },
      {
        key: 'dashboard_tour',
        title: 'Dashboard Tour',
        description: 'Take a guided tour of the main dashboard',
        type: 'tour',
        order: 3,
        isActive: true,
        config: JSON.stringify({
          tourId: 'dashboard_tour',
          autoStart: true,
          allowSkip: true
        })
      },
      {
        key: 'first_project',
        title: 'Create First Project',
        description: 'Set up your first project to get started',
        type: 'setup',
        order: 4,
        isActive: true,
        config: JSON.stringify({
          template: 'default',
          requiredFields: ['name', 'description'],
          redirectAfter: '/projects'
        })
      },
      {
        key: 'team_invitation',
        title: 'Invite Team Members',
        description: 'Bring your team on board',
        type: 'setup',
        order: 5,
        isActive: true,
        config: JSON.stringify({
          minInvites: 0,
          maxInvites: 10,
          required: false
        })
      },
      {
        key: 'integrations_setup',
        title: 'Connect Integrations',
        description: 'Connect your favorite tools and services',
        type: 'setup',
        order: 6,
        isActive: true,
        config: JSON.stringify({
          recommended: ['slack', 'google-drive', 'github'],
          required: false
        })
      },
      {
        key: 'security_setup',
        title: 'Security Setup',
        description: 'Enable two-factor authentication and security features',
        type: 'setup',
        order: 7,
        isActive: true,
        config: JSON.stringify({
          enable2FA: true,
          passwordPolicy: true,
          sessionTimeout: 24
        })
      },
      {
        key: 'onboarding_complete',
        title: 'Onboarding Complete',
        description: 'Mark onboarding as complete',
        type: 'completion',
        order: 8,
        isActive: true,
        config: JSON.stringify({
          sendEmail: true,
          redirectTo: '/dashboard',
          showCelebration: true
        })
      }
    ];

    for (const step of onboardingSteps) {
      await prisma.onboardingStep.upsert({
        where: { key: step.key },
        update: step,
        create: step
      });
    }

    logger.info(`Created ${onboardingSteps.length} onboarding steps`);

    // 2. Create Onboarding Tours
    const onboardingTours = [
      {
        name: 'Dashboard Tour',
        description: 'Learn about your main workspace',
        target: '[data-tour="dashboard"]',
        content: JSON.stringify([
          {
            id: 'dashboard-welcome',
            target: '[data-tour="dashboard"]',
            content: 'Welcome to your dashboard! This is your main workspace where you can see all your projects and activities.',
            position: 'bottom',
            title: 'Dashboard Overview'
          },
          {
            id: 'dashboard-projects',
            target: '[data-tour="projects"]',
            content: 'Here you can see all your projects. Click to create a new one or manage existing projects.',
            position: 'right',
            title: 'Project Management'
          },
          {
            id: 'dashboard-team',
            target: '[data-tour="team"]',
            content: 'Manage your team members, assign roles, and collaborate effectively.',
            position: 'left',
            title: 'Team Collaboration'
          },
          {
            id: 'dashboard-settings',
            target: '[data-tour="settings"]',
            content: 'Access your account settings, preferences, and security options.',
            position: 'top',
            title: 'Account Settings'
          }
        ]),
        position: 'bottom',
        order: 1,
        isActive: true
      },
      {
        name: 'Project Creation Tour',
        description: 'Learn how to create and manage projects',
        target: '[data-tour="project-creation"]',
        content: JSON.stringify([
          {
            id: 'project-form',
            target: '[data-tour="project-form"]',
            content: 'Fill out the project details including name, description, and settings.',
            position: 'right',
            title: 'Project Details'
          },
          {
            id: 'project-templates',
            target: '[data-tour="project-templates"]',
            content: 'Choose from pre-built templates or start from scratch.',
            position: 'bottom',
            title: 'Project Templates'
          },
          {
            id: 'project-members',
            target: '[data-tour="project-members"]',
            content: 'Invite team members and assign roles for your project.',
            position: 'left',
            title: 'Team Assignment'
          }
        ]),
        position: 'bottom',
        order: 2,
        isActive: true
      }
    ];

    for (const tour of onboardingTours) {
      await prisma.onboardingTour.create({
        data: tour
      });
    }

    logger.info(`Created ${onboardingTours.length} onboarding tours`);

    // 3. Create Onboarding Emails
    const onboardingEmails = [
      {
        name: 'Welcome Email',
        subject: '🎉 Welcome to [Platform Name]!',
        template: `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Welcome</title>
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 20px;">
  <div style="max-width: 600px; margin: 0 auto; background: white; border-radius: 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
    <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0;">
      <h1>Welcome to [Platform Name]!</h1>
      <p>Hi {{name}}, we're thrilled to have you on board.</p>
    </div>
    <div style="padding: 30px;">
      <p>Thank you for joining [Platform Name]! You're now part of a community of thousands of users who are building amazing things.</p>
      
      <h2>🚀 What's Next?</h2>
      <p>Here are some quick steps to get you started:</p>
      
      <div style="background: #f8fafc; padding: 20px; margin: 20px 0; border-radius: 6px; border-left: 4px solid #3b82f6;">
        <h3>Complete Your Profile</h3>
        <p>Add your profile picture and bio to personalize your experience.</p>
        <a href="{{profile_url}}" style="display: inline-block; background: #3b82f6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: 600; margin: 10px 0;">Update Profile</a>
      </div>
      
      <div style="background: #f8fafc; padding: 20px; margin: 20px 0; border-radius: 6px; border-left: 4px solid #3b82f6;">
        <h3>Explore Your Dashboard</h3>
        <p>Take a tour of your workspace and discover key features.</p>
        <a href="{{dashboard_url}}" style="display: inline-block; background: #3b82f6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: 600; margin: 10px 0;">View Dashboard</a>
      </div>
      
      <p>If you have any questions, don't hesitate to reach out to our support team. We're here to help!</p>
      
      <p>Happy building!<br>The [Platform Name] Team</p>
    </div>
  </div>
</body>
</html>`,
        delay: 0, // Send immediately
        order: 1,
        isActive: true
      },
      {
        name: 'Getting Started Guide',
        subject: '📚 Let\'s Get You Started - Quick Setup Guide',
        template: `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Getting Started</title>
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 20px;">
  <div style="max-width: 600px; margin: 0 auto; background: white; border-radius: 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
    <div style="background: #f8fafc; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; border: 1px solid #e2e8f0;">
      <h1>📚 Let's Get You Started</h1>
      <p>Hi {{name}}, here's your quick setup guide to get the most out of [Platform Name].</p>
    </div>
    <div style="padding: 30px;">
      <h2>🎯 Your 5-Minute Setup</h2>
      <p>Follow these simple steps to set up your workspace:</p>
      
      <div style="background: #f7fafc; padding: 20px; margin: 15px 0; border-radius: 6px; border-left: 4px solid #3b82f6;">
        <div style="display: flex; align-items: center; margin-bottom: 10px;">
          <span style="background: #3b82f6; color: white; width: 24px; height: 24px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; font-weight: bold; margin-right: 10px;">1</span>
          <strong>Complete Your Profile</strong>
        </div>
        <p>Add your profile picture, bio, and contact information to personalize your experience.</p>
        <a href="{{profile_url}}" style="display: inline-block; background: #3b82f6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: 600; margin: 10px 0;">Update Profile</a>
      </div>
      
      <div style="background: #f7fafc; padding: 20px; margin: 15px 0; border-radius: 6px; border-left: 4px solid #3b82f6;">
        <div style="display: flex; align-items: center; margin-bottom: 10px;">
          <span style="background: #3b82f6; color: white; width: 24px; height: 24px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; font-weight: bold; margin-right: 10px;">2</span>
          <strong>Explore Your Dashboard</strong>
        </div>
        <p>Take a quick tour of your main workspace and discover key features.</p>
        <a href="{{dashboard_url}}" style="display: inline-block; background: #3b82f6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: 600; margin: 10px 0;">View Dashboard</a>
      </div>
      
      <p>Need assistance? Our support team is here to help at <a href="mailto:support@platform.com">support@platform.com</a>.</p>
    </div>
  </div>
</body>
</html>`,
        delay: 24, // Send after 24 hours
        order: 2,
        isActive: true
      },
      {
        name: 'Feature Spotlight',
        subject: '✨ Discover This Week\'s Featured Feature',
        template: `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Feature Spotlight</title>
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 20px;">
  <div style="max-width: 600px; margin: 0 auto; background: white; border-radius: 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
    <div style="background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0;">
      <h1>✨ Feature Spotlight</h1>
      <p>Hi {{name}}, discover this week's featured feature that can boost your productivity!</p>
    </div>
    <div style="padding: 30px;">
      <div style="background: #f8fafc; padding: 25px; margin: 20px 0; border-radius: 8px; border: 1px solid #e2e8f0;">
        <h2>🚀 Advanced Analytics</h2>
        <p>Get deep insights into your project performance with our new analytics dashboard.</p>
        
        <div style="background: #f0f9ff; padding: 20px; border-radius: 6px; margin: 20px 0;">
          <h3>Why you'll love it:</h3>
          <div style="display: flex; align-items: center; margin: 10px 0;">
            <span style="font-size: 20px; margin-right: 10px;">⚡</span>
            <span>Real-time performance metrics</span>
          </div>
          <div style="display: flex; align-items: center; margin: 10px 0;">
            <span style="font-size: 20px; margin-right: 10px;">🎯</span>
            <span>Customizable dashboards</span>
          </div>
          <div style="display: flex; align-items: center; margin: 10px 0;">
            <span style="font-size: 20px; margin-right: 10px;">🔧</span>
            <span>Export data for analysis</span>
          </div>
        </div>
        
        <div style="text-align: center;">
          <a href="{{analytics_url}}" style="display: inline-block; background: #3b82f6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: 600; margin: 15px 0;">Try Advanced Analytics</a>
        </div>
      </div>
      
      <p>Questions about this feature? Check out our <a href="{{help_url}}">help documentation</a> or reach out to support.</p>
    </div>
  </div>
</body>
</html>`,
        delay: 72, // Send after 3 days
        order: 3,
        isActive: true
      }
    ];

    for (const email of onboardingEmails) {
      await prisma.onboardingEmail.create({
        data: email
      });
    }

    logger.info(`Created ${onboardingEmails.length} onboarding emails`);

    logger.info('Onboarding data seeding completed successfully!');
  } catch (error) {
    logger.error('Failed to seed onboarding data', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Run the seeding function
if (require.main === module) {
  seedOnboardingData()
    .then(() => {
      logger.info('Onboarding seeding completed');
      process.exit(0);
    })
    .catch((error) => {
      logger.error('Onboarding seeding failed', error);
      process.exit(1);
    });
}

export { seedOnboardingData };
