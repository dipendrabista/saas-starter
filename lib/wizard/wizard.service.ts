/**
 * Wizard Service
 * 
 * Service for managing wizard templates, steps, and instances
 * Provides CRUD operations for database-driven wizard functionality
 */

import { PrismaClient } from '@prisma/client';
import { logger } from '@/lib/logger';

export interface WizardTemplateData {
  name: string;
  title: string;
  description?: string;
  category?: string;
  theme?: string;
  size?: string;
  isActive?: boolean;
  isPublic?: boolean;
  showProgress?: boolean;
  showStepNumbers?: boolean;
  allowSkip?: boolean;
  allowBack?: boolean;
  closeOnComplete?: boolean;
  metadata?: any;
  createdBy: string;
  tenantId?: string;
}

export interface WizardStepData {
  stepOrder: number;
  title: string;
  description?: string;
  icon?: string;
  componentType?: string;
  isOptional?: boolean;
  isDisabled?: boolean;
  validationRules?: any;
  metadata?: any;
}

export interface WizardInstanceData {
  templateId: string;
  userId: string;
  tenantId?: string;
  status?: string;
  currentStep?: number;
  data?: any;
}

export class WizardService {
  private prisma: PrismaClient;

  constructor() {
    this.prisma = new PrismaClient();
  }

  // Template Management
  async createTemplate(data: WizardTemplateData) {
    try {
      const template = await this.prisma.wizardTemplate.create({
        data: {
          ...data,
          metadata: data.metadata ? JSON.stringify(data.metadata) : null,
        },
        include: {
          steps: {
            orderBy: { stepOrder: 'asc' }
          },
          createdByUser: {
            select: { id: true, name: true, email: true }
          }
        }
      });

      logger.info('Wizard template created', {
        context: 'WizardService.createTemplate',
        details: { templateId: template.id, name: template.name }
      });

      return template;
    } catch (error) {
      logger.error('Failed to create wizard template', error as Error, {
        context: 'WizardService.createTemplate',
        details: { data }
      });
      throw error;
    }
  }

  async getTemplate(id: string) {
    try {
      const template = await this.prisma.wizardTemplate.findUnique({
        where: { id },
        include: {
          steps: {
            orderBy: { stepOrder: 'asc' }
          },
          createdByUser: {
            select: { id: true, name: true, email: true }
          },
          instances: {
            take: 5,
            orderBy: { createdAt: 'desc' },
            include: {
              user: {
                select: { id: true, name: true, email: true }
              }
            }
          }
        }
      });

      if (template) {
        // Parse metadata
        template.metadata = template.metadata ? JSON.parse(template.metadata) : null;
        
        // Parse step metadata and validation rules
        template.steps = template.steps.map(step => ({
          ...step,
          metadata: step.metadata ? JSON.parse(step.metadata) : null,
          validationRules: step.validationRules ? JSON.parse(step.validationRules) : null,
        }));
      }

      return template;
    } catch (error) {
      logger.error('Failed to get wizard template', error as Error, {
        context: 'WizardService.getTemplate',
        details: { templateId: id }
      });
      throw error;
    }
  }

  async getTemplates(filters: {
    category?: string;
    isActive?: boolean;
    isPublic?: boolean;
    tenantId?: string;
    createdBy?: string;
    limit?: number;
    offset?: number;
  } = {}) {
    try {
      const { category, isActive, isPublic, tenantId, createdBy, limit = 20, offset = 0 } = filters;

      const templates = await this.prisma.wizardTemplate.findMany({
        where: {
          ...(category && { category }),
          ...(isActive !== undefined && { isActive }),
          ...(isPublic !== undefined && { isPublic }),
          ...(tenantId && { tenantId }),
          ...(createdBy && { createdBy }),
        },
        include: {
          steps: {
            orderBy: { stepOrder: 'asc' }
          },
          createdByUser: {
            select: { id: true, name: true, email: true }
          },
          _count: {
            select: {
              instances: true,
              steps: true
            }
          }
        },
        orderBy: { createdAt: 'desc' },
        take: limit,
        skip: offset
      });

      // Parse metadata for each template
      return templates.map(template => ({
        ...template,
        metadata: template.metadata ? JSON.parse(template.metadata) : null,
        steps: template.steps.map(step => ({
          ...step,
          metadata: step.metadata ? JSON.parse(step.metadata) : null,
          validationRules: step.validationRules ? JSON.parse(step.validationRules) : null,
        }))
      }));
    } catch (error) {
      logger.error('Failed to get wizard templates', error as Error, {
        context: 'WizardService.getTemplates',
        details: { filters }
      });
      throw error;
    }
  }

  async updateTemplate(id: string, data: Partial<WizardTemplateData>) {
    try {
      const template = await this.prisma.wizardTemplate.update({
        where: { id },
        data: {
          ...data,
          metadata: data.metadata ? JSON.stringify(data.metadata) : undefined,
        },
        include: {
          steps: {
            orderBy: { stepOrder: 'asc' }
          }
        }
      });

      logger.info('Wizard template updated', {
        context: 'WizardService.updateTemplate',
        details: { templateId: id }
      });

      return template;
    } catch (error) {
      logger.error('Failed to update wizard template', error as Error, {
        context: 'WizardService.updateTemplate',
        details: { templateId: id, data }
      });
      throw error;
    }
  }

  async deleteTemplate(id: string) {
    try {
      await this.prisma.wizardTemplate.delete({
        where: { id }
      });

      logger.info('Wizard template deleted', {
        context: 'WizardService.deleteTemplate',
        details: { templateId: id }
      });

      return true;
    } catch (error) {
      logger.error('Failed to delete wizard template', error as Error, {
        context: 'WizardService.deleteTemplate',
        details: { templateId: id }
      });
      throw error;
    }
  }

  // Step Management
  async addStep(templateId: string, stepData: WizardStepData) {
    try {
      const step = await this.prisma.wizardStep.create({
        data: {
          templateId,
          ...stepData,
          validationRules: stepData.validationRules ? JSON.stringify(stepData.validationRules) : null,
          metadata: stepData.metadata ? JSON.stringify(stepData.metadata) : null,
        }
      });

      logger.info('Wizard step added', {
        context: 'WizardService.addStep',
        details: { templateId, stepId: step.id }
      });

      return step;
    } catch (error) {
      logger.error('Failed to add wizard step', error as Error, {
        context: 'WizardService.addStep',
        details: { templateId, stepData }
      });
      throw error;
    }
  }

  async updateStep(stepId: string, stepData: Partial<WizardStepData>) {
    try {
      const step = await this.prisma.wizardStep.update({
        where: { id: stepId },
        data: {
          ...stepData,
          validationRules: stepData.validationRules ? JSON.stringify(stepData.validationRules) : undefined,
          metadata: stepData.metadata ? JSON.stringify(stepData.metadata) : undefined,
        }
      });

      logger.info('Wizard step updated', {
        context: 'WizardService.updateStep',
        details: { stepId }
      });

      return step;
    } catch (error) {
      logger.error('Failed to update wizard step', error as Error, {
        context: 'WizardService.updateStep',
        details: { stepId, stepData }
      });
      throw error;
    }
  }

  async deleteStep(stepId: string) {
    try {
      await this.prisma.wizardStep.delete({
        where: { id: stepId }
      });

      logger.info('Wizard step deleted', {
        context: 'WizardService.deleteStep',
        details: { stepId }
      });

      return true;
    } catch (error) {
      logger.error('Failed to delete wizard step', error as Error, {
        context: 'WizardService.deleteStep',
        details: { stepId }
      });
      throw error;
    }
  }

  // Instance Management
  async createInstance(data: WizardInstanceData) {
    try {
      const instance = await this.prisma.wizardInstance.create({
        data: {
          ...data,
          data: data.data ? JSON.stringify(data.data) : null,
        },
        include: {
          template: {
            include: {
              steps: {
                orderBy: { stepOrder: 'asc' }
              }
            }
          },
          user: {
            select: { id: true, name: true, email: true }
          }
        }
      });

      logger.info('Wizard instance created', {
        context: 'WizardService.createInstance',
        details: { instanceId: instance.id, templateId: data.templateId }
      });

      return {
        ...instance,
        data: instance.data ? JSON.parse(instance.data) : null
      };
    } catch (error) {
      logger.error('Failed to create wizard instance', error as Error, {
        context: 'WizardService.createInstance',
        details: { data }
      });
      throw error;
    }
  }

  async getInstance(id: string) {
    try {
      const instance = await this.prisma.wizardInstance.findUnique({
        where: { id },
        include: {
          template: {
            include: {
              steps: {
                orderBy: { stepOrder: 'asc' }
              }
            }
          },
          user: {
            select: { id: true, name: true, email: true }
          },
          steps: {
            orderBy: { stepOrder: 'asc' },
            include: {
              step: true
            }
          }
        }
      });

      if (instance) {
        return {
          ...instance,
          data: instance.data ? JSON.parse(instance.data) : null,
          template: {
            ...instance.template,
            metadata: instance.template.metadata ? JSON.parse(instance.template.metadata) : null,
            steps: instance.template.steps.map(step => ({
              ...step,
              metadata: step.metadata ? JSON.parse(step.metadata) : null,
              validationRules: step.validationRules ? JSON.parse(step.validationRules) : null,
            }))
          },
          steps: instance.steps.map(instanceStep => ({
            ...instanceStep,
            data: instanceStep.data ? JSON.parse(instanceStep.data) : null,
            step: {
              ...instanceStep.step,
              metadata: instanceStep.step.metadata ? JSON.parse(instanceStep.step.metadata) : null,
              validationRules: instanceStep.step.validationRules ? JSON.parse(instanceStep.step.validationRules) : null,
            }
          }))
        };
      }

      return instance;
    } catch (error) {
      logger.error('Failed to get wizard instance', error as Error, {
        context: 'WizardService.getInstance',
        details: { instanceId: id }
      });
      throw error;
    }
  }

  async updateInstance(id: string, data: Partial<WizardInstanceData>) {
    try {
      const instance = await this.prisma.wizardInstance.update({
        where: { id },
        data: {
          ...data,
          data: data.data ? JSON.stringify(data.data) : undefined,
        },
        include: {
          template: {
            include: {
              steps: {
                orderBy: { stepOrder: 'asc' }
              }
            }
          }
        }
      });

      logger.info('Wizard instance updated', {
        context: 'WizardService.updateInstance',
        details: { instanceId: id }
      });

      return {
        ...instance,
        data: instance.data ? JSON.parse(instance.data) : null
      };
    } catch (error) {
      logger.error('Failed to update wizard instance', error as Error, {
        context: 'WizardService.updateInstance',
        details: { instanceId: id, data }
      });
      throw error;
    }
  }

  async completeInstanceStep(instanceId: string, stepId: string, stepData?: any) {
    try {
      const instanceStep = await this.prisma.wizardInstanceStep.upsert({
        where: {
          instanceId_stepId: {
            instanceId,
            stepId
          }
        },
        update: {
          isCompleted: true,
          completedAt: new Date(),
          data: stepData ? JSON.stringify(stepData) : undefined,
        },
        create: {
          instanceId,
          stepId,
          stepOrder: 0, // Will be updated based on step order
          isCompleted: true,
          completedAt: new Date(),
          data: stepData ? JSON.stringify(stepData) : null,
        }
      });

      logger.info('Wizard instance step completed', {
        context: 'WizardService.completeInstanceStep',
        details: { instanceId, stepId }
      });

      return instanceStep;
    } catch (error) {
      logger.error('Failed to complete wizard instance step', error as Error, {
        context: 'WizardService.completeInstanceStep',
        details: { instanceId, stepId }
      });
      throw error;
    }
  }

  async skipInstanceStep(instanceId: string, stepId: string) {
    try {
      const instanceStep = await this.prisma.wizardInstanceStep.upsert({
        where: {
          instanceId_stepId: {
            instanceId,
            stepId
          }
        },
        update: {
          isSkipped: true,
          skippedAt: new Date(),
        },
        create: {
          instanceId,
          stepId,
          stepOrder: 0, // Will be updated based on step order
          isSkipped: true,
          skippedAt: new Date(),
        }
      });

      logger.info('Wizard instance step skipped', {
        context: 'WizardService.skipInstanceStep',
        details: { instanceId, stepId }
      });

      return instanceStep;
    } catch (error) {
      logger.error('Failed to skip wizard instance step', error as Error, {
        context: 'WizardService.skipInstanceStep',
        details: { instanceId, stepId }
      });
      throw error;
    }
  }

  // Analytics
  async getTemplateAnalytics(templateId: string) {
    try {
      const analytics = await this.prisma.wizardInstance.groupBy({
        by: ['status'],
        where: { templateId },
        _count: {
          id: true
        }
      });

      const totalInstances = await this.prisma.wizardInstance.count({
        where: { templateId }
      });

      const completedInstances = await this.prisma.wizardInstance.count({
        where: { 
          templateId,
          status: 'completed'
        }
      });

      const completionRate = totalInstances > 0 ? (completedInstances / totalInstances) * 100 : 0;

      return {
        totalInstances,
        completedInstances,
        completionRate,
        statusBreakdown: analytics
      };
    } catch (error) {
      logger.error('Failed to get template analytics', error as Error, {
        context: 'WizardService.getTemplateAnalytics',
        details: { templateId }
      });
      throw error;
    }
  }

  async getUserInstances(userId: string, tenantId?: string) {
    try {
      const instances = await this.prisma.wizardInstance.findMany({
        where: {
          userId,
          ...(tenantId && { tenantId })
        },
        include: {
          template: {
            select: {
              id: true,
              name: true,
              title: true,
              category: true,
              theme: true,
              size: true
            }
          },
          steps: {
            orderBy: { stepOrder: 'asc' },
            include: {
              step: {
                select: {
                  id: true,
                  title: true,
                  stepOrder: true
                }
              }
            }
          }
        },
        orderBy: { createdAt: 'desc' }
      });

      return instances.map(instance => ({
        ...instance,
        data: instance.data ? JSON.parse(instance.data) : null,
        steps: instance.steps.map(instanceStep => ({
          ...instanceStep,
          data: instanceStep.data ? JSON.parse(instanceStep.data) : null
        }))
      }));
    } catch (error) {
      logger.error('Failed to get user instances', error as Error, {
        context: 'WizardService.getUserInstances',
        details: { userId, tenantId }
      });
      throw error;
    }
  }

  // Utility methods
  async getCategories() {
    try {
      const categories = await this.prisma.wizardTemplate.findMany({
        select: { category: true },
        distinct: ['category'],
        orderBy: { category: 'asc' }
      });

      return categories.map(c => c.category);
    } catch (error) {
      logger.error('Failed to get categories', error as Error, {
        context: 'WizardService.getCategories'
      });
      throw error;
    }
  }

  async getPublicTemplates() {
    try {
      return await this.getTemplates({ isPublic: true, isActive: true });
    } catch (error) {
      logger.error('Failed to get public templates', error as Error, {
        context: 'WizardService.getPublicTemplates'
      });
      throw error;
    }
  }
}

export default WizardService;
