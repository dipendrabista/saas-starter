/**
 * Database-Driven Wizard Component
 * 
 * A wrapper around ModalWizard that stores user input data in the database
 * Templates remain as reusable frontend components
 */

'use client';

import React, { useState, useEffect } from 'react';
import { ModalWizard, WizardStep } from '@/components/common/ModalWizard';
import { Button } from '@/components/common/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/common/Card';
import { Badge } from '@/components/common/Badge';
import { 
  Database, 
  Save, 
  CheckCircle, 
  AlertCircle,
  Loader2,
  Play,
  BarChart3,
  Users,
  Clock
} from 'lucide-react';

interface WizardTemplate {
  id: string;
  name: string;
  title: string;
  description: string;
  category: string;
  theme: string;
  size: string;
  steps: WizardStep[];
  metadata: any;
}

interface WizardInstance {
  id: string;
  templateId: string;
  userId: string;
  tenantId?: string;
  status: string;
  currentStep: number;
  data: any;
  completedAt?: string;
  createdAt: string;
  updatedAt: string;
}

interface DatabaseWizardProps {
  templateId: string;
  template: WizardTemplate;
  onComplete?: (instance: WizardInstance) => void;
  onCancel?: () => void;
  className?: string;
}

export function DatabaseWizard({ 
  templateId, 
  template, 
  onComplete, 
  onCancel,
  className 
}: DatabaseWizardProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [instance, setInstance] = useState<WizardInstance | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  // Create or resume wizard instance
  const initializeInstance = async () => {
    try {
      setIsLoading(true);
      setError(null);

      // Check if user has an existing instance for this template
      const existingResponse = await fetch('/api/wizard/instances');
      const existingData = await existingResponse.json();
      
      const existingInstance = existingData.success 
        ? existingData.data.find((inst: WizardInstance) => inst.templateId === templateId)
        : null;

      if (existingInstance && existingInstance.status === 'active') {
        // Resume existing instance
        setInstance(existingInstance);
        setIsOpen(true);
      } else {
        // Create new instance
        const response = await fetch('/api/wizard/instances', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            templateId,
            status: 'active',
            currentStep: 0,
            data: {}
          })
        });

        const data = await response.json();
        
        if (data.success) {
          setInstance(data.data);
          setIsOpen(true);
        } else {
          setError(data.error || 'Failed to create wizard instance');
        }
      }
    } catch (err) {
      setError('Failed to initialize wizard');
      console.error('Wizard initialization error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  // Save step data to database
  const saveStepData = async (stepIndex: number, stepData: any) => {
    if (!instance) return;

    try {
      setIsSaving(true);
      
      // Update instance data
      const updatedData = {
        ...instance.data,
        [`step_${stepIndex}`]: stepData,
        lastUpdated: new Date().toISOString()
      };

      const response = await fetch(`/api/wizard/instances/${instance.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          currentStep: stepIndex + 1,
          data: updatedData
        })
      });

      const data = await response.json();
      
      if (data.success) {
        setInstance(data.data);
      } else {
        console.error('Failed to save step data:', data.error);
      }
    } catch (err) {
      console.error('Error saving step data:', err);
    } finally {
      setIsSaving(false);
    }
  };

  // Complete step
  const completeStep = async (stepId: string, stepData: any) => {
    if (!instance) return;

    try {
      const response = await fetch(`/api/wizard/instances/${instance.id}/complete-step`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          stepId,
          data: stepData
        })
      });

      const data = await response.json();
      
      if (data.success) {
        // Update instance with completed step
        const updatedInstance = {
          ...instance,
          data: {
            ...instance.data,
            [`step_${stepId}`]: stepData
          }
        };
        setInstance(updatedInstance);
      }
    } catch (err) {
      console.error('Error completing step:', err);
    }
  };

  // Complete entire wizard
  const completeWizard = async (finalData: any) => {
    if (!instance) return;

    try {
      setIsLoading(true);
      
      const response = await fetch(`/api/wizard/instances/${instance.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          status: 'completed',
          data: finalData,
          completedAt: new Date().toISOString()
        })
      });

      const data = await response.json();
      
      if (data.success) {
        setInstance(data.data);
        setIsOpen(false);
        onComplete?.(data.data);
      } else {
        setError(data.error || 'Failed to complete wizard');
      }
    } catch (err) {
      setError('Failed to complete wizard');
      console.error('Wizard completion error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  // Cancel wizard
  const cancelWizard = async () => {
    if (!instance) return;

    try {
      await fetch(`/api/wizard/instances/${instance.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          status: 'cancelled'
        })
      });

      setIsOpen(false);
      onCancel?.();
    } catch (err) {
      console.error('Error cancelling wizard:', err);
    }
  };

  // Enhanced steps with database integration
  const enhancedSteps: WizardStep[] = template.steps.map((step, index) => ({
    ...step,
    component: ({ data, setData, onNext, onPrevious, onComplete, onSkip, ...props }) => {
      const StepComponent = step.component;
      
      return (
        <div className="space-y-4">
          <StepComponent
            data={data}
            setData={setData}
            onNext={async () => {
              // Save step data before moving to next
              await saveStepData(index, data);
              onNext();
            }}
            onPrevious={onPrevious}
            onComplete={async () => {
              // Save final step data
              await completeStep(step.id, data);
              onComplete();
            }}
            onSkip={async () => {
              // Mark step as skipped
              await saveStepData(index, { ...data, skipped: true });
              onSkip();
            }}
            {...props}
          />
          
          {/* Save indicator */}
          {isSaving && (
            <div className="flex items-center justify-center text-sm text-muted-foreground">
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              Saving progress...
            </div>
          )}
        </div>
      );
    }
  }));

  return (
    <div className={className}>
      {/* Wizard Trigger Button */}
      <Button 
        onClick={initializeInstance}
        disabled={isLoading}
        className="w-full"
      >
        {isLoading ? (
          <>
            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            Loading...
          </>
        ) : (
          <>
            <Play className="h-4 w-4 mr-2" />
            Start {template.title}
          </>
        )}
      </Button>

      {/* Error Display */}
      {error && (
        <div className="mt-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
          <div className="flex items-center">
            <AlertCircle className="h-4 w-4 text-red-600 mr-2" />
            <span className="text-sm text-red-600">{error}</span>
          </div>
        </div>
      )}

      {/* Database Wizard Modal */}
      <ModalWizard
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        title={template.title}
        description={template.description}
        steps={enhancedSteps}
        initialData={instance?.data || {}}
        onComplete={completeWizard}
        onCancel={cancelWizard}
        showProgress={template.metadata?.showProgress !== false}
        showStepNumbers={template.metadata?.showStepNumbers !== false}
        allowSkip={template.metadata?.allowSkip || false}
        allowBack={template.metadata?.allowBack !== false}
        closeOnComplete={template.metadata?.closeOnComplete !== false}
        size={template.size as any}
        theme={template.theme as any}
      />

      {/* Instance Info */}
      {instance && (
        <Card className="mt-4">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center">
              <Database className="h-4 w-4 mr-2" />
              Database Instance
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Status:</span>
                <Badge variant={instance.status === 'completed' ? 'default' : 'secondary'}>
                  {instance.status}
                </Badge>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Current Step:</span>
                <span className="font-medium">{instance.currentStep}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Created:</span>
                <span className="font-medium">
                  {new Date(instance.createdAt).toLocaleDateString()}
                </span>
              </div>
              {instance.completedAt && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Completed:</span>
                  <span className="font-medium">
                    {new Date(instance.completedAt).toLocaleDateString()}
                  </span>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

// Hook for managing wizard instances
export function useWizardInstances() {
  const [instances, setInstances] = useState<WizardInstance[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchInstances = async () => {
    try {
      const response = await fetch('/api/wizard/instances');
      const data = await response.json();
      
      if (data.success) {
        setInstances(data.data);
      }
    } catch (error) {
      console.error('Failed to fetch wizard instances:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInstances();
  }, []);

  return {
    instances,
    loading,
    refetch: fetchInstances
  };
}

export default DatabaseWizard;
