/**
 * Generic File Workflow Component
 * 
 * UI component for file workflow management
 */

'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { Badge } from '@/components/common/Badge';
import { Progress } from '@/components/common/Progress';
import { 
  Workflow, 
  CheckCircle, 
  XCircle, 
  Clock, 
  User, 
  FileText,
  Play,
  Pause,
  RotateCcw,
  Settings,
  Eye,
  Edit,
  Trash2,
  Plus,
  ArrowRight,
  AlertTriangle
} from 'lucide-react';
import { cn } from '@/lib/utils';

export interface WorkflowStep {
  id: string;
  name: string;
  type: 'approval' | 'review' | 'notification' | 'automation';
  assignee?: string;
  assigneeRole?: string;
  status: 'pending' | 'in_progress' | 'completed' | 'rejected' | 'skipped';
  completedAt?: Date;
  comments?: string;
  order: number;
}

export interface WorkflowInstance {
  id: string;
  templateId: string;
  templateName: string;
  fileId: string;
  fileName: string;
  status: 'pending' | 'in_progress' | 'approved' | 'rejected' | 'cancelled';
  currentStep: number;
  totalSteps: number;
  startedBy: string;
  startedByName: string;
  startedAt: Date;
  completedAt?: Date;
  steps: WorkflowStep[];
}

export interface FileWorkflowProps {
  fileId: string;
  userId: string;
  onStartWorkflow?: (templateId: string) => Promise<void>;
  onApproveStep?: (instanceId: string, stepId: string, comments?: string) => Promise<void>;
  onRejectStep?: (instanceId: string, stepId: string, reason: string) => Promise<void>;
  onCancelWorkflow?: (instanceId: string) => Promise<void>;
  className?: string;
  theme?: 'default' | 'minimal' | 'modern' | 'dark';
  size?: 'sm' | 'md' | 'lg';
}

export default function GenericFileWorkflow({
  fileId,
  userId,
  onStartWorkflow,
  onApproveStep,
  onRejectStep,
  onCancelWorkflow,
  className,
  theme = 'default',
  size = 'md'
}: FileWorkflowProps) {
  const [workflows, setWorkflows] = useState<WorkflowInstance[]>([]);
  const [templates, setTemplates] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<'active' | 'templates' | 'history'>('active');
  const [isLoading, setIsLoading] = useState(false);
  const [showStartModal, setShowStartModal] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<string>('');

  // Theme classes
  const themeClasses = {
    default: 'bg-white border border-gray-200',
    minimal: 'bg-transparent border-0',
    modern: 'bg-gray-50 border border-gray-200 rounded-lg',
    dark: 'bg-gray-900 border border-gray-700'
  };

  // Size classes
  const sizeClasses = {
    sm: 'p-3',
    md: 'p-4',
    lg: 'p-6'
  };

  // Load workflows and templates
  useEffect(() => {
    loadWorkflows();
    loadTemplates();
  }, [fileId]);

  const loadWorkflows = async () => {
    try {
      // In a real implementation, fetch from API
      // const response = await fetch(`/api/files/${fileId}/workflows`);
      // const data = await response.json();
      // setWorkflows(data.workflows);
      
      // Mock data for demo
      setWorkflows([
        {
          id: '1',
          templateId: 'template-1',
          templateName: 'Document Approval',
          fileId,
          fileName: 'Project Proposal.pdf',
          status: 'in_progress',
          currentStep: 2,
          totalSteps: 4,
          startedBy: 'user-1',
          startedByName: 'John Doe',
          startedAt: new Date(Date.now() - 1000 * 60 * 60 * 2),
          steps: [
            {
              id: 'step-1',
              name: 'Initial Review',
              type: 'review',
              assignee: 'user-2',
              status: 'completed',
              completedAt: new Date(Date.now() - 1000 * 60 * 60),
              order: 1
            },
            {
              id: 'step-2',
              name: 'Manager Approval',
              type: 'approval',
              assignee: userId,
              status: 'in_progress',
              order: 2
            },
            {
              id: 'step-3',
              name: 'Final Review',
              type: 'review',
              assignee: 'user-3',
              status: 'pending',
              order: 3
            },
            {
              id: 'step-4',
              name: 'Publish',
              type: 'automation',
              status: 'pending',
              order: 4
            }
          ]
        }
      ]);
    } catch (error) {
      console.error('Failed to load workflows:', error);
    }
  };

  const loadTemplates = async () => {
    try {
      // In a real implementation, fetch from API
      // const response = await fetch('/api/workflow-templates');
      // const data = await response.json();
      // setTemplates(data.templates);
      
      // Mock data for demo
      setTemplates([
        {
          id: 'template-1',
          name: 'Document Approval',
          description: 'Standard document approval workflow',
          trigger: 'manual',
          steps: 4
        },
        {
          id: 'template-2',
          name: 'File Review',
          description: 'File review and feedback workflow',
          trigger: 'file_upload',
          steps: 3
        },
        {
          id: 'template-3',
          name: 'Compliance Check',
          description: 'Compliance and security review',
          trigger: 'manual',
          steps: 5
        }
      ]);
    } catch (error) {
      console.error('Failed to load templates:', error);
    }
  };

  const handleStartWorkflow = async () => {
    if (!selectedTemplate || !onStartWorkflow) return;
    
    setIsLoading(true);
    try {
      await onStartWorkflow(selectedTemplate);
      setShowStartModal(false);
      await loadWorkflows();
    } catch (error) {
      console.error('Failed to start workflow:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleApproveStep = async (instanceId: string, stepId: string) => {
    if (!onApproveStep) return;
    
    try {
      await onApproveStep(instanceId, stepId);
      await loadWorkflows();
    } catch (error) {
      console.error('Failed to approve step:', error);
    }
  };

  const handleRejectStep = async (instanceId: string, stepId: string) => {
    if (!onRejectStep) return;
    
    const reason = prompt('Please provide a reason for rejection:');
    if (!reason) return;
    
    try {
      await onRejectStep(instanceId, stepId, reason);
      await loadWorkflows();
    } catch (error) {
      console.error('Failed to reject step:', error);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800';
      case 'in_progress': return 'bg-blue-100 text-blue-800';
      case 'pending': return 'bg-gray-100 text-gray-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      case 'cancelled': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStepIcon = (type: string) => {
    switch (type) {
      case 'approval': return <CheckCircle className="h-4 w-4" />;
      case 'review': return <Eye className="h-4 w-4" />;
      case 'notification': return <Bell className="h-4 w-4" />;
      case 'automation': return <Settings className="h-4 w-4" />;
      default: return <Clock className="h-4 w-4" />;
    }
  };

  const formatTimeAgo = (date: Date): string => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    
    const minutes = Math.floor(diff / (1000 * 60));
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);
    
    if (days > 0) return `${days}d ago`;
    if (hours > 0) return `${hours}h ago`;
    if (minutes > 0) return `${minutes}m ago`;
    return 'Just now';
  };

  const activeWorkflows = workflows.filter(w => w.status === 'in_progress');
  const completedWorkflows = workflows.filter(w => ['approved', 'rejected', 'cancelled'].includes(w.status));

  return (
    <div className={cn(
      "w-full",
      themeClasses[theme],
      sizeClasses[size],
      className
    )}>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Workflow className="h-5 w-5" />
              File Workflows
            </CardTitle>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setActiveTab(activeTab === 'active' ? 'templates' : 'active')}
              >
                <Settings className="h-4 w-4" />
              </Button>
              <Button
                size="sm"
                onClick={() => setShowStartModal(true)}
              >
                <Plus className="h-4 w-4 mr-2" />
                Start Workflow
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {activeTab === 'active' ? (
            <div className="space-y-4">
              {activeWorkflows.length === 0 ? (
                <div className="text-center py-8">
                  <Workflow className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                  <p className="text-gray-600 mb-4">No active workflows</p>
                  <Button onClick={() => setShowStartModal(true)}>
                    <Plus className="h-4 w-4 mr-2" />
                    Start Workflow
                  </Button>
                </div>
              ) : (
                activeWorkflows.map((workflow) => (
                  <div key={workflow.id} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <h4 className="font-medium">{workflow.templateName}</h4>
                        <p className="text-sm text-gray-600">
                          Started by {workflow.startedByName} • {formatTimeAgo(workflow.startedAt)}
                        </p>
                      </div>
                      <Badge className={getStatusColor(workflow.status)}>
                        {workflow.status}
                      </Badge>
                    </div>

                    <div className="mb-3">
                      <div className="flex items-center justify-between text-sm mb-1">
                        <span>Progress</span>
                        <span>{workflow.currentStep} of {workflow.totalSteps}</span>
                      </div>
                      <Progress 
                        value={(workflow.currentStep / workflow.totalSteps) * 100} 
                        className="h-2"
                      />
                    </div>

                    <div className="space-y-2">
                      {workflow.steps.map((step, index) => (
                        <div key={step.id} className="flex items-center gap-3">
                          <div className={cn(
                            "p-1 rounded-full",
                            step.status === 'completed' ? "bg-green-100" :
                            step.status === 'in_progress' ? "bg-blue-100" :
                            "bg-gray-100"
                          )}>
                            {getStepIcon(step.type)}
                          </div>
                          <div className="flex-1">
                            <p className="text-sm font-medium">{step.name}</p>
                            <p className="text-xs text-gray-600 capitalize">
                              {step.type} • {step.status}
                            </p>
                          </div>
                          {step.status === 'in_progress' && step.assignee === userId && (
                            <div className="flex gap-1">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleApproveStep(workflow.id, step.id)}
                              >
                                <CheckCircle className="h-3 w-3" />
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleRejectStep(workflow.id, step.id)}
                              >
                                <XCircle className="h-3 w-3" />
                              </Button>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                ))
              )}
            </div>
          ) : (
            <div className="space-y-4">
              <h4 className="font-medium">Available Templates</h4>
              {templates.map((template) => (
                <div key={template.id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h5 className="font-medium">{template.name}</h5>
                      <p className="text-sm text-gray-600">{template.description}</p>
                      <p className="text-xs text-gray-500">
                        {template.steps} steps • Trigger: {template.trigger}
                      </p>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setSelectedTemplate(template.id);
                        setShowStartModal(true);
                      }}
                    >
                      <Play className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Start Workflow Modal */}
      {showStartModal && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/50">
          <div className="w-full max-w-md bg-white rounded-lg shadow-lg">
            <div className="p-6">
              <h3 className="text-lg font-semibold mb-4">Start Workflow</h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Select Template</label>
                  <select
                    value={selectedTemplate}
                    onChange={(e) => setSelectedTemplate(e.target.value)}
                    className="w-full p-2 border border-gray-300 rounded-md"
                  >
                    <option value="">Choose a template...</option>
                    {templates.map((template) => (
                      <option key={template.id} value={template.id}>
                        {template.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex gap-2 mt-6">
                <Button
                  onClick={handleStartWorkflow}
                  disabled={!selectedTemplate || isLoading}
                  className="flex-1"
                >
                  <Play className="h-4 w-4 mr-2" />
                  Start Workflow
                </Button>
                <Button
                  onClick={() => setShowStartModal(false)}
                  variant="outline"
                  disabled={isLoading}
                >
                  Cancel
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
