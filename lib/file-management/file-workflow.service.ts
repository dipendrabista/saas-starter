/**
 * File Workflow Service
 * 
 * Workflow and approval system for file operations
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export interface WorkflowStep {
  id: string;
  name: string;
  type: 'approval' | 'review' | 'notification' | 'automation';
  assignee?: string;
  assigneeRole?: string;
  conditions?: any;
  actions?: any[];
  order: number;
}

export interface WorkflowTemplate {
  id: string;
  name: string;
  description: string;
  trigger: 'file_upload' | 'file_share' | 'file_modify' | 'file_delete' | 'manual';
  conditions?: any;
  steps: WorkflowStep[];
  isActive: boolean;
}

export interface WorkflowInstance {
  id: string;
  templateId: string;
  fileId: string;
  status: 'pending' | 'in_progress' | 'approved' | 'rejected' | 'cancelled';
  currentStep: number;
  startedBy: string;
  startedAt: Date;
  completedAt?: Date;
  data: any;
}

export class FileWorkflowService {
  /**
   * Create workflow template
   */
  async createWorkflowTemplate(template: Omit<WorkflowTemplate, 'id'>): Promise<WorkflowTemplate> {
    const workflowTemplate = await prisma.workflowTemplate.create({
      data: {
        name: template.name,
        description: template.description,
        trigger: template.trigger,
        conditions: template.conditions,
        isActive: template.isActive,
        steps: template.steps
      }
    });

    return workflowTemplate as any;
  }

  /**
   * Start workflow for a file
   */
  async startWorkflow(templateId: string, fileId: string, startedBy: string, data: any = {}): Promise<WorkflowInstance> {
    const template = await prisma.workflowTemplate.findUnique({
      where: { id: templateId }
    });

    if (!template) {
      throw new Error('Workflow template not found');
    }

    const instance = await prisma.workflowInstance.create({
      data: {
        templateId,
        fileId,
        status: 'pending',
        currentStep: 0,
        startedBy,
        startedAt: new Date(),
        data
      }
    });

    // Start first step
    await this.executeStep(instance.id, 0);

    return instance as any;
  }

  /**
   * Execute workflow step
   */
  async executeStep(instanceId: string, stepIndex: number): Promise<void> {
    const instance = await prisma.workflowInstance.findUnique({
      where: { id: instanceId },
      include: {
        template: true
      }
    });

    if (!instance) {
      throw new Error('Workflow instance not found');
    }

    const template = instance.template as any;
    const step = template.steps[stepIndex];

    if (!step) {
      // Workflow completed
      await prisma.workflowInstance.update({
        where: { id: instanceId },
        data: {
          status: 'approved',
          completedAt: new Date()
        }
      });
      return;
    }

    // Update current step
    await prisma.workflowInstance.update({
      where: { id: instanceId },
      data: {
        currentStep: stepIndex,
        status: 'in_progress'
      }
    });

    // Execute step based on type
    switch (step.type) {
      case 'approval':
        await this.createApprovalTask(instanceId, step);
        break;
      case 'review':
        await this.createReviewTask(instanceId, step);
        break;
      case 'notification':
        await this.sendNotification(instanceId, step);
        break;
      case 'automation':
        await this.executeAutomation(instanceId, step);
        break;
    }
  }

  /**
   * Approve workflow step
   */
  async approveStep(instanceId: string, stepIndex: number, approvedBy: string, comments?: string): Promise<void> {
    await prisma.workflowStepExecution.create({
      data: {
        instanceId,
        stepIndex,
        action: 'approved',
        executedBy: approvedBy,
        comments,
        executedAt: new Date()
      }
    });

    // Move to next step
    await this.executeStep(instanceId, stepIndex + 1);
  }

  /**
   * Reject workflow step
   */
  async rejectStep(instanceId: string, stepIndex: number, rejectedBy: string, reason: string): Promise<void> {
    await prisma.workflowStepExecution.create({
      data: {
        instanceId,
        stepIndex,
        action: 'rejected',
        executedBy: rejectedBy,
        comments: reason,
        executedAt: new Date()
      }
    });

    // End workflow
    await prisma.workflowInstance.update({
      where: { id: instanceId },
      data: {
        status: 'rejected',
        completedAt: new Date()
      }
    });
  }

  /**
   * Get workflow instances for user
   */
  async getUserWorkflows(userId: string, status?: string): Promise<any[]> {
    const where: any = {
      OR: [
        { startedBy: userId },
        { 
          stepExecutions: {
            some: {
              executedBy: userId
            }
          }
        }
      ]
    };

    if (status) {
      where.status = status;
    }

    return await prisma.workflowInstance.findMany({
      where,
      include: {
        template: true,
        file: {
          select: { id: true, name: true, originalName: true }
        },
        stepExecutions: {
          include: {
            user: {
              select: { id: true, name: true, email: true }
            }
          }
        }
      },
      orderBy: { startedAt: 'desc' }
    });
  }

  /**
   * Get pending approvals for user
   */
  async getPendingApprovals(userId: string): Promise<any[]> {
    return await prisma.workflowInstance.findMany({
      where: {
        status: 'in_progress',
        template: {
          steps: {
            array_contains: {
              assignee: userId
            }
          }
        }
      },
      include: {
        template: true,
        file: {
          select: { id: true, name: true, originalName: true }
        }
      }
    });
  }

  /**
   * Create approval task
   */
  private async createApprovalTask(instanceId: string, step: WorkflowStep): Promise<void> {
    // Create approval task in database
    await prisma.approvalTask.create({
      data: {
        instanceId,
        stepId: step.id,
        assignee: step.assignee,
        assigneeRole: step.assigneeRole,
        status: 'pending',
        createdAt: new Date()
      }
    });

    // Send notification to assignee
    if (step.assignee) {
      await prisma.notification.create({
        data: {
          userId: step.assignee,
          type: 'workflow_approval',
          title: 'Approval Required',
          message: `You have a pending approval for workflow step: ${step.name}`,
          data: {
            instanceId,
            stepId: step.id,
            stepName: step.name
          },
          isRead: false,
          createdAt: new Date()
        }
      });
    }
  }

  /**
   * Create review task
   */
  private async createReviewTask(instanceId: string, step: WorkflowStep): Promise<void> {
    // Similar to approval task but for review
    await prisma.reviewTask.create({
      data: {
        instanceId,
        stepId: step.id,
        assignee: step.assignee,
        assigneeRole: step.assigneeRole,
        status: 'pending',
        createdAt: new Date()
      }
    });
  }

  /**
   * Send notification
   */
  private async sendNotification(instanceId: string, step: WorkflowStep): Promise<void> {
    // Send notification based on step configuration
    console.log('Sending notification for step:', step.name);
  }

  /**
   * Execute automation
   */
  private async executeAutomation(instanceId: string, step: WorkflowStep): Promise<void> {
    // Execute automated actions
    if (step.actions) {
      for (const action of step.actions) {
        await this.executeAction(instanceId, action);
      }
    }

    // Move to next step automatically
    await this.executeStep(instanceId, step.order + 1);
  }

  /**
   * Execute specific action
   */
  private async executeAction(instanceId: string, action: any): Promise<void> {
    switch (action.type) {
      case 'send_email':
        await this.sendEmail(action);
        break;
      case 'update_file':
        await this.updateFile(instanceId, action);
        break;
      case 'create_share_link':
        await this.createShareLink(instanceId, action);
        break;
      case 'archive_file':
        await this.archiveFile(instanceId, action);
        break;
    }
  }

  /**
   * Send email action
   */
  private async sendEmail(action: any): Promise<void> {
    console.log('Sending email:', action);
  }

  /**
   * Update file action
   */
  private async updateFile(instanceId: string, action: any): Promise<void> {
    const instance = await prisma.workflowInstance.findUnique({
      where: { id: instanceId }
    });

    if (instance) {
      await prisma.fileStorage.update({
        where: { id: instance.fileId },
        data: action.data
      });
    }
  }

  /**
   * Create share link action
   */
  private async createShareLink(instanceId: string, action: any): Promise<void> {
    const instance = await prisma.workflowInstance.findUnique({
      where: { id: instanceId }
    });

    if (instance) {
      // Create share link using file sharing service
      console.log('Creating share link for file:', instance.fileId);
    }
  }

  /**
   * Archive file action
   */
  private async archiveFile(instanceId: string, action: any): Promise<void> {
    const instance = await prisma.workflowInstance.findUnique({
      where: { id: instanceId }
    });

    if (instance) {
      await prisma.fileStorage.update({
        where: { id: instance.fileId },
        data: {
          isArchived: true,
          archivedAt: new Date()
        }
      });
    }
  }

  /**
   * Get workflow analytics
   */
  async getWorkflowAnalytics(filters: {
    templateId?: string;
    userId?: string;
    dateFrom?: Date;
    dateTo?: Date;
  }): Promise<any> {
    const where: any = {};

    if (filters.templateId) where.templateId = filters.templateId;
    if (filters.userId) where.startedBy = filters.userId;
    if (filters.dateFrom || filters.dateTo) {
      where.startedAt = {};
      if (filters.dateFrom) where.startedAt.gte = filters.dateFrom;
      if (filters.dateTo) where.startedAt.lte = filters.dateTo;
    }

    const [total, completed, rejected, inProgress] = await Promise.all([
      prisma.workflowInstance.count({ where }),
      prisma.workflowInstance.count({ where: { ...where, status: 'approved' } }),
      prisma.workflowInstance.count({ where: { ...where, status: 'rejected' } }),
      prisma.workflowInstance.count({ where: { ...where, status: 'in_progress' } })
    ]);

    const averageCompletionTime = await prisma.workflowInstance.aggregate({
      where: {
        ...where,
        status: { in: ['approved', 'rejected'] },
        completedAt: { not: null }
      },
      _avg: {
        // Calculate average completion time
      }
    });

    return {
      total,
      completed,
      rejected,
      inProgress,
      completionRate: total > 0 ? (completed / total) * 100 : 0,
      rejectionRate: total > 0 ? (rejected / total) * 100 : 0,
      averageCompletionTime: averageCompletionTime._avg
    };
  }
}

export const fileWorkflowService = new FileWorkflowService();
