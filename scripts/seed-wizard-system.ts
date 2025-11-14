/**
 * Wizard System Seeding Script
 * 
 * Seeds the database with sample wizard templates and steps
 * Run with: npm run seed-wizard-system
 */

import { PrismaClient } from '@prisma/client';
import { logger } from '@/lib/logger';

const prisma = new PrismaClient();

async function seedWizardSystem() {
  logger.info('🌱 Starting wizard system seeding...');

  try {
    // Find a super admin user to be the creator
    const superAdmin = await prisma.user.findFirst({
      where: { role: 'super_admin' }
    });

    if (!superAdmin) {
      logger.error('No super admin user found. Please create a super admin user first.');
      return;
    }

    logger.info(`👤 Using super admin: ${superAdmin.email}`);

    // Sample wizard templates
    const templates = [
      {
        name: 'user-onboarding',
        title: 'User Onboarding Wizard',
        description: 'Complete onboarding process for new users',
        category: 'onboarding',
        theme: 'onboarding',
        size: 'lg',
        isActive: true,
        isPublic: true,
        showProgress: true,
        showStepNumbers: true,
        allowSkip: true,
        allowBack: true,
        closeOnComplete: true,
        metadata: JSON.stringify({
          estimatedTime: '5-10 minutes',
          difficulty: 'beginner',
          tags: ['onboarding', 'user-experience', 'getting-started']
        }),
        createdBy: superAdmin.id,
        tenantId: superAdmin.tenantId,
        steps: [
          {
            stepOrder: 1,
            title: 'Welcome!',
            description: 'Welcome to our platform. Let\'s get you started.',
            icon: '👋',
            componentType: 'welcome',
            isOptional: false,
            isDisabled: false,
            validationRules: JSON.stringify({}),
            metadata: JSON.stringify({
              welcomeMessage: 'Welcome to our amazing platform!',
              showLogo: true,
              primaryAction: 'Get Started'
            })
          },
          {
            stepOrder: 2,
            title: 'Profile Setup',
            description: 'Tell us a bit about yourself to personalize your experience.',
            icon: '👤',
            componentType: 'form',
            isOptional: false,
            isDisabled: false,
            validationRules: JSON.stringify({
              required: ['name', 'email'],
              email: { format: 'email' },
              name: { minLength: 2 }
            }),
            metadata: JSON.stringify({
              fields: [
                { name: 'name', label: 'Full Name', type: 'text', required: true },
                { name: 'email', label: 'Email', type: 'email', required: true },
                { name: 'company', label: 'Company', type: 'text', required: false },
                { name: 'role', label: 'Role', type: 'select', options: ['Developer', 'Designer', 'Manager', 'Other'] }
              ]
            })
          },
          {
            stepOrder: 3,
            title: 'Preferences',
            description: 'Configure your preferences and notification settings.',
            icon: '⚙️',
            componentType: 'form',
            isOptional: true,
            isDisabled: false,
            validationRules: JSON.stringify({}),
            metadata: JSON.stringify({
              fields: [
                { name: 'theme', label: 'Theme', type: 'select', options: ['Light', 'Dark', 'Auto'] },
                { name: 'notifications', label: 'Email Notifications', type: 'checkbox', options: ['Updates', 'News', 'Marketing'] },
                { name: 'timezone', label: 'Timezone', type: 'select', options: ['UTC', 'EST', 'PST', 'GMT'] }
              ]
            })
          },
          {
            stepOrder: 4,
            title: 'Complete',
            description: 'You\'re all set! Welcome to the platform.',
            icon: '🎉',
            componentType: 'confirmation',
            isOptional: false,
            isDisabled: false,
            validationRules: JSON.stringify({}),
            metadata: JSON.stringify({
              successMessage: 'Congratulations! You\'ve completed the onboarding process.',
              showSummary: true,
              nextSteps: ['Explore Dashboard', 'Invite Team Members', 'Start Your First Project']
            })
          }
        ]
      },
      {
        name: 'project-setup',
        title: 'Project Setup Wizard',
        description: 'Create and configure a new project',
        category: 'project',
        theme: 'default',
        size: 'lg',
        isActive: true,
        isPublic: true,
        showProgress: true,
        showStepNumbers: true,
        allowSkip: false,
        allowBack: true,
        closeOnComplete: true,
        metadata: JSON.stringify({
          estimatedTime: '3-5 minutes',
          difficulty: 'intermediate',
          tags: ['project', 'setup', 'configuration']
        }),
        createdBy: superAdmin.id,
        tenantId: superAdmin.tenantId,
        steps: [
          {
            stepOrder: 1,
            title: 'Project Details',
            description: 'Enter basic information about your project.',
            icon: '📋',
            componentType: 'form',
            isOptional: false,
            isDisabled: false,
            validationRules: JSON.stringify({
              required: ['name', 'description'],
              name: { minLength: 3, maxLength: 50 }
            }),
            metadata: JSON.stringify({
              fields: [
                { name: 'name', label: 'Project Name', type: 'text', required: true },
                { name: 'description', label: 'Description', type: 'textarea', required: true },
                { name: 'category', label: 'Category', type: 'select', options: ['Web App', 'Mobile App', 'API', 'Desktop App', 'Other'] }
              ]
            })
          },
          {
            stepOrder: 2,
            title: 'Team Members',
            description: 'Invite team members to collaborate on this project.',
            icon: '👥',
            componentType: 'form',
            isOptional: true,
            isDisabled: false,
            validationRules: JSON.stringify({}),
            metadata: JSON.stringify({
              fields: [
                { name: 'members', label: 'Team Members', type: 'email-list', placeholder: 'Enter email addresses' },
                { name: 'role', label: 'Default Role', type: 'select', options: ['Viewer', 'Editor', 'Admin'] }
              ]
            })
          },
          {
            stepOrder: 3,
            title: 'Configuration',
            description: 'Configure project settings and integrations.',
            icon: '🔧',
            componentType: 'form',
            isOptional: true,
            isDisabled: false,
            validationRules: JSON.stringify({}),
            metadata: JSON.stringify({
              fields: [
                { name: 'repository', label: 'Repository URL', type: 'url', required: false },
                { name: 'integrations', label: 'Integrations', type: 'checkbox', options: ['GitHub', 'Slack', 'Jira', 'Trello'] },
                { name: 'notifications', label: 'Notifications', type: 'checkbox', options: ['Email', 'Slack', 'In-app'] }
              ]
            })
          },
          {
            stepOrder: 4,
            title: 'Review & Create',
            description: 'Review your project settings and create the project.',
            icon: '✅',
            componentType: 'confirmation',
            isOptional: false,
            isDisabled: false,
            validationRules: JSON.stringify({}),
            metadata: JSON.stringify({
              showSummary: true,
              summaryFields: ['name', 'description', 'category', 'members'],
              confirmMessage: 'Are you ready to create this project?'
            })
          }
        ]
      },
      {
        name: 'settings-configuration',
        title: 'Settings Configuration',
        description: 'Configure your account and application settings',
        category: 'settings',
        theme: 'minimal',
        size: 'md',
        isActive: true,
        isPublic: false,
        showProgress: true,
        showStepNumbers: false,
        allowSkip: true,
        allowBack: true,
        closeOnComplete: false,
        metadata: JSON.stringify({
          estimatedTime: '2-3 minutes',
          difficulty: 'beginner',
          tags: ['settings', 'configuration', 'preferences']
        }),
        createdBy: superAdmin.id,
        tenantId: superAdmin.tenantId,
        steps: [
          {
            stepOrder: 1,
            title: 'Account Settings',
            description: 'Update your account information.',
            icon: '👤',
            componentType: 'form',
            isOptional: false,
            isDisabled: false,
            validationRules: JSON.stringify({
              required: ['name'],
              name: { minLength: 2 }
            }),
            metadata: JSON.stringify({
              fields: [
                { name: 'name', label: 'Display Name', type: 'text', required: true },
                { name: 'email', label: 'Email', type: 'email', required: true, readonly: true },
                { name: 'avatar', label: 'Profile Picture', type: 'file', accept: 'image/*' }
              ]
            })
          },
          {
            stepOrder: 2,
            title: 'Security',
            description: 'Configure security settings and two-factor authentication.',
            icon: '🔒',
            componentType: 'form',
            isOptional: true,
            isDisabled: false,
            validationRules: JSON.stringify({}),
            metadata: JSON.stringify({
              fields: [
                { name: 'twoFactor', label: 'Two-Factor Authentication', type: 'toggle' },
                { name: 'sessionTimeout', label: 'Session Timeout', type: 'select', options: ['15 minutes', '1 hour', '24 hours', 'Never'] },
                { name: 'loginNotifications', label: 'Login Notifications', type: 'toggle' }
              ]
            })
          },
          {
            stepOrder: 3,
            title: 'Notifications',
            description: 'Choose how you want to receive notifications.',
            icon: '🔔',
            componentType: 'form',
            isOptional: true,
            isDisabled: false,
            validationRules: JSON.stringify({}),
            metadata: JSON.stringify({
              fields: [
                { name: 'emailNotifications', label: 'Email Notifications', type: 'checkbox', options: ['Updates', 'News', 'Marketing', 'Security'] },
                { name: 'pushNotifications', label: 'Push Notifications', type: 'checkbox', options: ['Messages', 'Updates', 'Reminders'] },
                { name: 'frequency', label: 'Notification Frequency', type: 'select', options: ['Immediate', 'Daily', 'Weekly', 'Never'] }
              ]
            })
          }
        ]
      },
      {
        name: 'data-import',
        title: 'Data Import Wizard',
        description: 'Import data from external sources',
        category: 'data',
        theme: 'card',
        size: 'xl',
        isActive: true,
        isPublic: true,
        showProgress: true,
        showStepNumbers: true,
        allowSkip: false,
        allowBack: true,
        closeOnComplete: true,
        metadata: JSON.stringify({
          estimatedTime: '10-15 minutes',
          difficulty: 'advanced',
          tags: ['data', 'import', 'migration']
        }),
        createdBy: superAdmin.id,
        tenantId: superAdmin.tenantId,
        steps: [
          {
            stepOrder: 1,
            title: 'Select Source',
            description: 'Choose the data source you want to import from.',
            icon: '📁',
            componentType: 'form',
            isOptional: false,
            isDisabled: false,
            validationRules: JSON.stringify({
              required: ['source']
            }),
            metadata: JSON.stringify({
              fields: [
                { name: 'source', label: 'Data Source', type: 'select', options: ['CSV File', 'Excel File', 'JSON File', 'API Endpoint', 'Database'] },
                { name: 'file', label: 'Upload File', type: 'file', accept: '.csv,.xlsx,.json' }
              ]
            })
          },
          {
            stepOrder: 2,
            title: 'Map Fields',
            description: 'Map the source fields to your target fields.',
            icon: '🔗',
            componentType: 'form',
            isOptional: false,
            isDisabled: false,
            validationRules: JSON.stringify({
              required: ['mappings']
            }),
            metadata: JSON.stringify({
              fields: [
                { name: 'mappings', label: 'Field Mappings', type: 'field-mapping' },
                { name: 'skipHeader', label: 'Skip Header Row', type: 'toggle' }
              ]
            })
          },
          {
            stepOrder: 3,
            title: 'Preview & Validate',
            description: 'Preview the data and validate the import.',
            icon: '👁️',
            componentType: 'form',
            isOptional: false,
            isDisabled: false,
            validationRules: JSON.stringify({}),
            metadata: JSON.stringify({
              fields: [
                { name: 'preview', label: 'Data Preview', type: 'data-preview' },
                { name: 'validation', label: 'Validation Results', type: 'validation-results' }
              ]
            })
          },
          {
            stepOrder: 4,
            title: 'Import Data',
            description: 'Execute the data import process.',
            icon: '⚡',
            componentType: 'form',
            isOptional: false,
            isDisabled: false,
            validationRules: JSON.stringify({}),
            metadata: JSON.stringify({
              fields: [
                { name: 'confirm', label: 'Confirm Import', type: 'checkbox', text: 'I understand this will import data into my system' },
                { name: 'backup', label: 'Create Backup', type: 'toggle' }
              ]
            })
          },
          {
            stepOrder: 5,
            title: 'Import Complete',
            description: 'Data import has been completed successfully.',
            icon: '✅',
            componentType: 'confirmation',
            isOptional: false,
            isDisabled: false,
            validationRules: JSON.stringify({}),
            metadata: JSON.stringify({
              successMessage: 'Data import completed successfully!',
              showSummary: true,
              summaryFields: ['recordsImported', 'errors', 'warnings'],
              nextSteps: ['View Imported Data', 'Review Errors', 'Export Report']
            })
          }
        ]
      }
    ];

    // Create templates and their steps
    for (const templateData of templates) {
      const { steps, ...templateInfo } = templateData;
      
      logger.info(`📝 Creating template: ${templateInfo.name}`);

      const template = await prisma.wizardTemplate.create({
        data: templateInfo
      });

      logger.info(`✅ Created template: ${template.id}`);

      // Create steps for this template
      for (const stepData of steps) {
        await prisma.wizardStep.create({
          data: {
            ...stepData,
            templateId: template.id
          }
        });
      }

      logger.info(`📋 Created ${steps.length} steps for template: ${template.name}`);
    }

    logger.info('🎉 Wizard system seeding completed successfully!');
    logger.info(`📊 Created ${templates.length} wizard templates with their steps`);

    // Create some sample instances for demonstration
    logger.info('🔄 Creating sample wizard instances...');

    const onboardingTemplate = await prisma.wizardTemplate.findFirst({
      where: { name: 'user-onboarding' }
    });

    if (onboardingTemplate) {
      // Create a completed instance
      const completedInstance = await prisma.wizardInstance.create({
        data: {
          templateId: onboardingTemplate.id,
          userId: superAdmin.id,
          tenantId: superAdmin.tenantId,
          status: 'completed',
          currentStep: 4,
          data: JSON.stringify({
            name: 'John Doe',
            email: 'john@example.com',
            company: 'Acme Corp',
            role: 'Developer',
            theme: 'Dark',
            notifications: ['Updates', 'News']
          }),
          completedAt: new Date()
        }
      });

      // Create step instances for the completed wizard
      const steps = await prisma.wizardStep.findMany({
        where: { templateId: onboardingTemplate.id },
        orderBy: { stepOrder: 'asc' }
      });

      for (const step of steps) {
        await prisma.wizardInstanceStep.create({
          data: {
            instanceId: completedInstance.id,
            stepId: step.id,
            stepOrder: step.stepOrder,
            isCompleted: true,
            completedAt: new Date(),
            data: JSON.stringify({ completed: true })
          }
        });
      }

      logger.info(`✅ Created completed instance: ${completedInstance.id}`);

      // Create an active instance
      const activeInstance = await prisma.wizardInstance.create({
        data: {
          templateId: onboardingTemplate.id,
          userId: superAdmin.id,
          tenantId: superAdmin.tenantId,
          status: 'active',
          currentStep: 2,
          data: JSON.stringify({
            name: 'Jane Smith',
            email: 'jane@example.com'
          })
        }
      });

      // Create step instances for the active wizard
      for (let i = 0; i < 2; i++) {
        const step = steps[i];
        await prisma.wizardInstanceStep.create({
          data: {
            instanceId: activeInstance.id,
            stepId: step.id,
            stepOrder: step.stepOrder,
            isCompleted: i < 2,
            completedAt: i < 2 ? new Date() : null,
            data: JSON.stringify({ completed: i < 2 })
          }
        });
      }

      logger.info(`✅ Created active instance: ${activeInstance.id}`);
    }

    logger.info('🎯 Sample wizard instances created successfully!');

  } catch (error) {
    logger.error('Failed to seed wizard system:', error as Error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Run the seeding
if (require.main === module) {
  seedWizardSystem()
    .then(() => {
      logger.info('✅ Wizard system seeding completed');
      process.exit(0);
    })
    .catch((error) => {
      logger.error('❌ Wizard system seeding failed:', error);
      process.exit(1);
    });
}

export { seedWizardSystem };
