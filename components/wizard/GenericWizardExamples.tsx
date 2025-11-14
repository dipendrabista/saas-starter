/**
 * Generic Modal Wizard Usage Guide
 * 
 * A comprehensive guide for using the GenericModalWizard component
 * in any project. This component is designed to be reusable across
 * different projects and use cases.
 */

import React, { useState } from 'react';
import { 
  GenericModalWizard, 
  GenericWizardSteps, 
  PresetWizardTemplates,
  createWizardStep,
  createFormStep,
  createWelcomeStep,
  createConfirmationStep,
  useWizard
} from '@/components/wizard/GenericModalWizard';

// ============================================================================
// BASIC USAGE EXAMPLES
// ============================================================================

// Example 1: Using Preset Templates
export function BasicUsageExample() {
  const [isOpen, setIsOpen] = useState(false);
  const [wizardData, setWizardData] = useState({});

  const handleComplete = (data: any) => {
    console.log('Wizard completed with data:', data);
    setWizardData(data);
    setIsOpen(false);
  };

  return (
    <div>
      <button onClick={() => setIsOpen(true)}>
        Start User Onboarding
      </button>

      <GenericModalWizard
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        title={PresetWizardTemplates.userOnboarding.title}
        description={PresetWizardTemplates.userOnboarding.description}
        steps={PresetWizardTemplates.userOnboarding.steps}
        onComplete={handleComplete}
        size="lg"
        theme="onboarding"
        showProgress={true}
        showStepNumbers={true}
        allowSkip={true}
        allowBack={true}
        autoSave={true}
        persistData={true}
      />
    </div>
  );
}

// Example 2: Custom Wizard with Generic Steps
export function CustomWizardExample() {
  const [isOpen, setIsOpen] = useState(false);

  const customSteps = [
    createWelcomeStep(
      'welcome',
      'Welcome to Our Service',
      'Let\'s get you started with our amazing service',
      '🚀'
    ),
    createFormStep(
      'contact-info',
      'Contact Information',
      [
        { name: 'name', label: 'Full Name', type: 'text', required: true },
        { name: 'email', label: 'Email', type: 'email', required: true },
        { name: 'phone', label: 'Phone', type: 'tel' },
        { name: 'company', label: 'Company', type: 'text' }
      ]
    ),
    createFormStep(
      'preferences',
      'Preferences',
      [
        { 
          name: 'newsletter', 
          label: 'Newsletter Subscription', 
          type: 'checkbox', 
          options: [
            { value: 'weekly', label: 'Weekly Newsletter' },
            { value: 'monthly', label: 'Monthly Newsletter' },
            { value: 'promotions', label: 'Promotional Emails' }
          ]
        },
        { 
          name: 'theme', 
          label: 'Theme Preference', 
          type: 'radio', 
          options: [
            { value: 'light', label: 'Light Theme' },
            { value: 'dark', label: 'Dark Theme' },
            { value: 'auto', label: 'Auto (System)' }
          ]
        }
      ]
    ),
    createConfirmationStep(
      'confirmation',
      'Review & Submit',
      'Please review your information before submitting',
      [
        { key: 'contact', label: 'Contact Information', fields: ['name', 'email', 'phone', 'company'] },
        { key: 'preferences', label: 'Preferences', fields: ['newsletter', 'theme'] }
      ]
    )
  ];

  return (
    <GenericModalWizard
      isOpen={isOpen}
      onClose={() => setIsOpen(false)}
      title="Custom Service Setup"
      description="Set up your account with our service"
      steps={customSteps}
      onComplete={(data) => {
        console.log('Custom wizard completed:', data);
        setIsOpen(false);
      }}
      size="lg"
      theme="modern"
      showProgress={true}
      showStepNumbers={true}
      allowSkip={false}
      allowBack={true}
      autoSave={true}
      persistData={true}
      storageKey="custom-service-wizard"
    />
  );
}

// Example 3: Advanced Custom Step
export function AdvancedCustomStepExample() {
  const [isOpen, setIsOpen] = useState(false);

  const CustomFileUploadStep = ({ data, setData, onNext, onPrevious, isFirstStep }: any) => {
    const [uploading, setUploading] = useState(false);
    const [uploadedFiles, setUploadedFiles] = useState<any[]>([]);

    const handleFileUpload = async (files: FileList) => {
      setUploading(true);
      // Simulate file upload
      setTimeout(() => {
        const newFiles = Array.from(files).map(file => ({
          name: file.name,
          size: file.size,
          type: file.type,
          url: URL.createObjectURL(file)
        }));
        setUploadedFiles([...uploadedFiles, ...newFiles]);
        setData({ ...data, files: [...uploadedFiles, ...newFiles] });
        setUploading(false);
      }, 2000);
    };

    return (
      <div className="space-y-6">
        <div className="text-center">
          <h3 className="text-xl font-semibold text-foreground mb-2">Upload Documents</h3>
          <p className="text-muted-foreground">Upload your required documents</p>
        </div>

        <div className="border-2 border-dashed border-border rounded-lg p-8 text-center">
          <input
            type="file"
            multiple
            onChange={(e) => e.target.files && handleFileUpload(e.target.files)}
            className="hidden"
            id="file-upload"
          />
          <label htmlFor="file-upload" className="cursor-pointer">
            <div className="space-y-2">
              <div className="text-4xl">📁</div>
              <div className="text-lg font-medium text-foreground">
                {uploading ? 'Uploading...' : 'Click to upload files'}
              </div>
              <div className="text-sm text-muted-foreground">
                Drag and drop files here, or click to select
              </div>
            </div>
          </label>
        </div>

        {uploadedFiles.length > 0 && (
          <div className="space-y-2">
            <h4 className="font-medium text-foreground">Uploaded Files:</h4>
            {uploadedFiles.map((file, index) => (
              <div key={index} className="flex items-center justify-between p-2 bg-muted rounded">
                <span className="text-sm text-foreground">{file.name}</span>
                <span className="text-xs text-muted-foreground">
                  {(file.size / 1024).toFixed(1)} KB
                </span>
              </div>
            ))}
          </div>
        )}

        <div className="flex justify-between">
          {!isFirstStep && (
            <button
              onClick={onPrevious}
              className="px-4 py-2 border border-border rounded-md text-foreground hover:bg-muted"
            >
              Previous
            </button>
          )}
          <button
            onClick={onNext}
            disabled={uploadedFiles.length === 0}
            className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 disabled:opacity-50"
          >
            Next
          </button>
        </div>
      </div>
    );
  };

  const steps = [
    createWelcomeStep('welcome', 'Document Upload', 'Upload your required documents'),
    createWizardStep('file-upload', 'Upload Files', CustomFileUploadStep),
    createConfirmationStep('confirmation', 'Review Documents', 'Review your uploaded documents')
  ];

  return (
    <GenericModalWizard
      isOpen={isOpen}
      onClose={() => setIsOpen(false)}
      title="Document Upload Wizard"
      description="Upload your required documents"
      steps={steps}
      onComplete={(data) => {
        console.log('Document upload completed:', data);
        setIsOpen(false);
      }}
      size="lg"
      theme="card"
    />
  );
}

// Example 4: Using the useWizard Hook
export function UseWizardHookExample() {
  const [isOpen, setIsOpen] = useState(false);

  const CustomStepWithHook = () => {
    const { currentStep, totalSteps, data, setData, nextStep, previousStep } = useWizard();

    return (
      <div className="space-y-4">
        <div className="text-center">
          <h3 className="text-xl font-semibold text-foreground mb-2">
            Step {currentStep + 1} of {totalSteps}
          </h3>
          <p className="text-muted-foreground">Using the useWizard hook</p>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Current Data Preview:
            </label>
            <pre className="p-3 bg-muted rounded text-sm text-foreground overflow-auto">
              {JSON.stringify(data, null, 2)}
            </pre>
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Add some data:
            </label>
            <input
              type="text"
              value={data.customField || ''}
              onChange={(e) => setData({ ...data, customField: e.target.value })}
              placeholder="Enter some data"
              className="w-full px-3 py-2 border border-border rounded-md bg-background text-foreground"
            />
          </div>
        </div>

        <div className="flex justify-between">
          <button
            onClick={previousStep}
            className="px-4 py-2 border border-border rounded-md text-foreground hover:bg-muted"
          >
            Previous
          </button>
          <button
            onClick={nextStep}
            className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90"
          >
            Next
          </button>
        </div>
      </div>
    );
  };

  const steps = [
    createWizardStep('hook-example', 'Hook Example', CustomStepWithHook)
  ];

  return (
    <GenericModalWizard
      isOpen={isOpen}
      onClose={() => setIsOpen(false)}
      title="useWizard Hook Example"
      description="Demonstrating the useWizard hook"
      steps={steps}
      onComplete={(data) => {
        console.log('Hook example completed:', data);
        setIsOpen(false);
      }}
    />
  );
}

// ============================================================================
// FIELD VALIDATION EXAMPLES
// ============================================================================

export function ValidationExample() {
  const [isOpen, setIsOpen] = useState(false);

  const steps = [
    createFormStep(
      'validation-example',
      'Validation Example',
      [
        {
          name: 'email',
          label: 'Email Address',
          type: 'email',
          required: true,
          placeholder: 'Enter your email',
          validation: (value: string) => {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            return emailRegex.test(value);
          },
          errorMessage: 'Please enter a valid email address'
        },
        {
          name: 'password',
          label: 'Password',
          type: 'password',
          required: true,
          placeholder: 'Enter your password',
          validation: (value: string) => value.length >= 8,
          errorMessage: 'Password must be at least 8 characters long'
        },
        {
          name: 'age',
          label: 'Age',
          type: 'number',
          required: true,
          min: 18,
          max: 100,
          validation: (value: number) => value >= 18 && value <= 100,
          errorMessage: 'Age must be between 18 and 100'
        }
      ]
    )
  ];

  return (
    <GenericModalWizard
      isOpen={isOpen}
      onClose={() => setIsOpen(false)}
      title="Validation Example"
      description="Form with custom validation"
      steps={steps}
      onComplete={(data) => {
        console.log('Validation example completed:', data);
        setIsOpen(false);
      }}
    />
  );
}

// ============================================================================
// THEME EXAMPLES
// ============================================================================

export function ThemeExamples() {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedTheme, setSelectedTheme] = useState<'default' | 'minimal' | 'card' | 'onboarding' | 'modern'>('default');

  const steps = [
    createWelcomeStep('welcome', 'Theme Example', 'Choose your preferred theme'),
    createFormStep(
      'theme-selection',
      'Theme Selection',
      [
        {
          name: 'theme',
          label: 'Select Theme',
          type: 'radio',
          options: [
            { value: 'default', label: 'Default' },
            { value: 'minimal', label: 'Minimal' },
            { value: 'card', label: 'Card' },
            { value: 'onboarding', label: 'Onboarding' },
            { value: 'modern', label: 'Modern' }
          ]
        }
      ]
    )
  ];

  return (
    <div className="space-y-4">
      <div className="flex space-x-2">
        {(['default', 'minimal', 'card', 'onboarding', 'modern'] as const).map((theme) => (
          <button
            key={theme}
            onClick={() => {
              setSelectedTheme(theme);
              setIsOpen(true);
            }}
            className="px-4 py-2 border border-border rounded-md text-foreground hover:bg-muted capitalize"
          >
            {theme} Theme
          </button>
        ))}
      </div>

      <GenericModalWizard
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        title={`${selectedTheme.charAt(0).toUpperCase() + selectedTheme.slice(1)} Theme Example`}
        description="Demonstrating different theme options"
        steps={steps}
        onComplete={(data) => {
          console.log('Theme example completed:', data);
          setIsOpen(false);
        }}
        theme={selectedTheme}
        size="lg"
      />
    </div>
  );
}

// ============================================================================
// SIZE EXAMPLES
// ============================================================================

export function SizeExamples() {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedSize, setSelectedSize] = useState<'sm' | 'md' | 'lg' | 'xl' | 'full'>('lg');

  const steps = [
    createWelcomeStep('welcome', 'Size Example', 'Different modal sizes'),
    createFormStep(
      'size-selection',
      'Size Selection',
      [
        {
          name: 'size',
          label: 'Select Size',
          type: 'radio',
          options: [
            { value: 'sm', label: 'Small' },
            { value: 'md', label: 'Medium' },
            { value: 'lg', label: 'Large' },
            { value: 'xl', label: 'Extra Large' },
            { value: 'full', label: 'Full Screen' }
          ]
        }
      ]
    )
  ];

  return (
    <div className="space-y-4">
      <div className="flex space-x-2">
        {(['sm', 'md', 'lg', 'xl', 'full'] as const).map((size) => (
          <button
            key={size}
            onClick={() => {
              setSelectedSize(size);
              setIsOpen(true);
            }}
            className="px-4 py-2 border border-border rounded-md text-foreground hover:bg-muted capitalize"
          >
            {size} Size
          </button>
        ))}
      </div>

      <GenericModalWizard
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        title={`${selectedSize.charAt(0).toUpperCase() + selectedSize.slice(1)} Size Example`}
        description="Demonstrating different modal sizes"
        steps={steps}
        onComplete={(data) => {
          console.log('Size example completed:', data);
          setIsOpen(false);
        }}
        size={selectedSize}
        theme="modern"
      />
    </div>
  );
}

// ============================================================================
// EXPORT ALL EXAMPLES
// ============================================================================

export const GenericWizardExamples = {
  BasicUsageExample,
  CustomWizardExample,
  AdvancedCustomStepExample,
  UseWizardHookExample,
  ValidationExample,
  ThemeExamples,
  SizeExamples
};

export default GenericWizardExamples;
