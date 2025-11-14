/**
 * Modal Wizard Examples
 * 
 * Examples showing how to use the ModalWizard component for different use cases
 */

'use client';

import React, { useState } from 'react';
import { ModalWizard, useWizard, CommonWizardSteps, WizardStep } from '@/components/common/ModalWizard';
import { Button } from '@/components/common/Button';
import { Input } from '@/components/common/Input';
import { Textarea } from '@/components/common/Textarea';
import { Select } from '@/components/common/Select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/common/Card';
import { Badge } from '@/components/common/Badge';
import { 
  User, 
  Mail, 
  Building, 
  Settings, 
  CheckCircle, 
  Sparkles,
  FileText,
  CreditCard,
  Shield,
  Zap
} from 'lucide-react';

// Example 1: User Onboarding Wizard
export function UserOnboardingExample() {
  const [isOpen, setIsOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    company: '',
    role: '',
    preferences: {}
  });

  const steps: WizardStep[] = [
    {
      id: 'welcome',
      title: 'Welcome to Our Platform',
      description: 'Let\'s get you set up in just a few steps',
      icon: Sparkles,
      component: ({ onNext }) => (
        <CommonWizardSteps.Welcome
          onNext={onNext}
          title="Welcome to Our Platform!"
          description="We're excited to have you here. Let's get you set up with everything you need to get started."
          icon="🎉"
        />
      )
    },
    {
      id: 'personal-info',
      title: 'Personal Information',
      description: 'Tell us a bit about yourself',
      icon: User,
      component: ({ data, setData, onNext, onPrevious, isFirstStep }) => (
        <CommonWizardSteps.Form onNext={onNext} onPrevious={onPrevious} isFirstStep={isFirstStep}>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Full Name *
              </label>
              <Input
                value={data.name || ''}
                onChange={(e) => setData({ ...data, name: e.target.value })}
                placeholder="Enter your full name"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Email Address *
              </label>
              <Input
                type="email"
                value={data.email || ''}
                onChange={(e) => setData({ ...data, email: e.target.value })}
                placeholder="Enter your email"
                required
              />
            </div>
          </div>
        </CommonWizardSteps.Form>
      ),
      validation: (data) => data.name && data.email
    },
    {
      id: 'company-info',
      title: 'Company Information',
      description: 'Tell us about your organization',
      icon: Building,
      component: ({ data, setData, onNext, onPrevious }) => (
        <CommonWizardSteps.Form onNext={onNext} onPrevious={onPrevious}>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Company Name
              </label>
              <Input
                value={data.company || ''}
                onChange={(e) => setData({ ...data, company: e.target.value })}
                placeholder="Enter your company name"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Your Role
              </label>
              <Select
                value={data.role || ''}
                onValueChange={(value) => setData({ ...data, role: value })}
              >
                <option value="">Select your role</option>
                <option value="admin">Administrator</option>
                <option value="manager">Manager</option>
                <option value="user">User</option>
                <option value="viewer">Viewer</option>
              </Select>
            </div>
          </div>
        </CommonWizardSteps.Form>
      )
    },
    {
      id: 'preferences',
      title: 'Preferences',
      description: 'Customize your experience',
      icon: Settings,
      component: ({ data, setData, onNext, onPrevious }) => (
        <CommonWizardSteps.Form onNext={onNext} onPrevious={onPrevious}>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Notification Preferences
              </label>
              <div className="space-y-2">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    className="mr-2"
                    checked={data.preferences?.emailNotifications || false}
                    onChange={(e) => setData({
                      ...data,
                      preferences: {
                        ...data.preferences,
                        emailNotifications: e.target.checked
                      }
                    })}
                  />
                  <span className="text-sm text-foreground">Email notifications</span>
                </label>
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    className="mr-2"
                    checked={data.preferences?.pushNotifications || false}
                    onChange={(e) => setData({
                      ...data,
                      preferences: {
                        ...data.preferences,
                        pushNotifications: e.target.checked
                      }
                    })}
                  />
                  <span className="text-sm text-foreground">Push notifications</span>
                </label>
              </div>
            </div>
          </div>
        </CommonWizardSteps.Form>
      )
    },
    {
      id: 'confirmation',
      title: 'Review & Complete',
      description: 'Review your information before completing',
      icon: CheckCircle,
      component: ({ data, onComplete, onPrevious }) => (
        <CommonWizardSteps.Confirmation
          data={data}
          onComplete={onComplete}
          onPrevious={onPrevious}
        />
      )
    }
  ];

  const handleComplete = (data: any) => {
    console.log('Onboarding completed:', data);
    // Here you would typically save the data to your backend
    alert('Onboarding completed successfully!');
    setIsOpen(false);
  };

  return (
    <div>
      <Button onClick={() => setIsOpen(true)}>
        <User className="h-4 w-4 mr-2" />
        Start User Onboarding
      </Button>

      <ModalWizard
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        title="User Onboarding"
        description="Complete your profile setup"
        steps={steps}
        initialData={formData}
        onComplete={handleComplete}
        size="lg"
        theme="onboarding"
        showProgress={true}
        showStepNumbers={true}
        allowBack={true}
        closeOnComplete={true}
      />
    </div>
  );
}

// Example 2: Multi-step Form Wizard
export function MultiStepFormExample() {
  const { isOpen, openWizard, closeWizard, steps, data, setData } = useWizard([
    {
      id: 'step1',
      title: 'Basic Information',
      component: ({ data, setData, onNext }) => (
        <div className="space-y-4">
          <Input
            placeholder="Enter your name"
            value={data.name || ''}
            onChange={(e) => setData({ ...data, name: e.target.value })}
          />
          <Button onClick={onNext}>Next</Button>
        </div>
      )
    },
    {
      id: 'step2',
      title: 'Additional Details',
      component: ({ data, setData, onNext, onPrevious }) => (
        <div className="space-y-4">
          <Textarea
            placeholder="Enter additional information"
            value={data.details || ''}
            onChange={(e) => setData({ ...data, details: e.target.value })}
          />
          <div className="flex justify-between">
            <Button variant="outline" onClick={onPrevious}>Previous</Button>
            <Button onClick={onNext}>Next</Button>
          </div>
        </div>
      )
    }
  ]);

  return (
    <div>
      <Button onClick={() => openWizard()}>
        <FileText className="h-4 w-4 mr-2" />
        Multi-step Form
      </Button>

      <ModalWizard
        isOpen={isOpen}
        onClose={closeWizard}
        title="Multi-step Form"
        steps={steps}
        data={data}
        onComplete={(data) => {
          console.log('Form completed:', data);
          closeWizard();
        }}
        size="md"
        theme="card"
      />
    </div>
  );
}

// Example 3: Settings Configuration Wizard
export function SettingsWizardExample() {
  const [isOpen, setIsOpen] = useState(false);

  const steps: WizardStep[] = [
    {
      id: 'security',
      title: 'Security Settings',
      description: 'Configure your security preferences',
      icon: Shield,
      component: ({ data, setData, onNext }) => (
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Enable Two-Factor Authentication
            </label>
            <input
              type="checkbox"
              checked={data.twoFactor || false}
              onChange={(e) => setData({ ...data, twoFactor: e.target.checked })}
              className="mr-2"
            />
            <span className="text-sm text-muted-foreground">
              Add an extra layer of security to your account
            </span>
          </div>
          <Button onClick={onNext}>Continue</Button>
        </div>
      )
    },
    {
      id: 'billing',
      title: 'Billing Information',
      description: 'Set up your payment method',
      icon: CreditCard,
      component: ({ data, setData, onNext, onPrevious }) => (
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Payment Method
            </label>
            <Select
              value={data.paymentMethod || ''}
              onValueChange={(value) => setData({ ...data, paymentMethod: value })}
            >
              <option value="">Select payment method</option>
              <option value="card">Credit Card</option>
              <option value="paypal">PayPal</option>
              <option value="bank">Bank Transfer</option>
            </Select>
          </div>
          <div className="flex justify-between">
            <Button variant="outline" onClick={onPrevious}>Previous</Button>
            <Button onClick={onNext}>Next</Button>
          </div>
        </div>
      )
    }
  ];

  return (
    <div>
      <Button onClick={() => setIsOpen(true)}>
        <Settings className="h-4 w-4 mr-2" />
        Configure Settings
      </Button>

      <ModalWizard
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        title="Settings Configuration"
        description="Configure your account settings"
        steps={steps}
        onComplete={(data) => {
          console.log('Settings configured:', data);
          setIsOpen(false);
        }}
        size="lg"
        theme="default"
        allowSkip={true}
      />
    </div>
  );
}

// Example 4: Quick Setup Wizard
export function QuickSetupExample() {
  const [isOpen, setIsOpen] = useState(false);

  const steps: WizardStep[] = [
    {
      id: 'quick-setup',
      title: 'Quick Setup',
      description: 'Get started in seconds',
      icon: Zap,
      component: ({ onNext }) => (
        <div className="text-center py-8">
          <div className="text-6xl mb-4">⚡</div>
          <h3 className="text-2xl font-bold text-foreground mb-4">
            Quick Setup Complete!
          </h3>
          <p className="text-muted-foreground mb-8">
            You're all set! You can always change these settings later.
          </p>
          <Button onClick={onNext} size="lg">
            <CheckCircle className="h-4 w-4 mr-2" />
            Finish Setup
          </Button>
        </div>
      )
    }
  ];

  return (
    <div>
      <Button onClick={() => setIsOpen(true)}>
        <Zap className="h-4 w-4 mr-2" />
        Quick Setup
      </Button>

      <ModalWizard
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        title="Quick Setup"
        steps={steps}
        onComplete={() => {
          console.log('Quick setup completed');
          setIsOpen(false);
        }}
        size="sm"
        theme="minimal"
        showProgress={false}
        showStepNumbers={false}
        allowBack={false}
      />
    </div>
  );
}

// Main Examples Component
export function ModalWizardExamples() {
  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-foreground mb-4">
          Modal Wizard Examples
        </h2>
        <p className="text-muted-foreground mb-6">
          Examples showing different ways to use the ModalWizard component for various use cases.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <User className="h-5 w-5 mr-2" />
              User Onboarding
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">
              Complete user onboarding flow with multiple steps, validation, and confirmation.
            </p>
            <UserOnboardingExample />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <FileText className="h-5 w-5 mr-2" />
              Multi-step Form
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">
              Dynamic multi-step form using the useWizard hook for state management.
            </p>
            <MultiStepFormExample />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Settings className="h-5 w-5 mr-2" />
              Settings Configuration
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">
              Settings configuration wizard with optional steps and skip functionality.
            </p>
            <SettingsWizardExample />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Zap className="h-5 w-5 mr-2" />
              Quick Setup
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">
              Minimal quick setup wizard with simplified interface.
            </p>
            <QuickSetupExample />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Features</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <h4 className="font-medium text-foreground">Core Features</h4>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Multi-step navigation</li>
                <li>• Progress tracking</li>
                <li>• Step validation</li>
                <li>• Custom themes</li>
                <li>• Responsive design</li>
              </ul>
            </div>
            <div className="space-y-2">
              <h4 className="font-medium text-foreground">Advanced Features</h4>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Optional steps</li>
                <li>• Skip functionality</li>
                <li>• Custom step components</li>
                <li>• State management hook</li>
                <li>• Theme integration</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default ModalWizardExamples;
