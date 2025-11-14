# Database-Driven Modal Wizard System

## Overview

The Modal Wizard system now uses a **hybrid approach** that combines the best of both worlds:

- **Frontend Templates**: Reusable wizard templates stored as React components
- **Database Storage**: User input data and wizard instances stored in database

## Architecture

### Frontend Templates
- Templates are stored as reusable React components in `components/wizard/WizardTemplates.tsx`
- Generic step components in `components/wizard/WizardTemplates.tsx` (GenericSteps)
- Easy to customize, maintain, and version control
- Fast loading and performance

### Database Storage
- User input data automatically saved to database as they progress
- Wizard instances track completion status and progress
- Step completion tracking for analytics
- Multi-tenant support with proper access control

## Key Components

### 1. DatabaseWizard Component
```typescript
import { DatabaseWizard } from '@/components/wizard/DatabaseWizard';
import { WizardTemplates } from '@/components/wizard/WizardTemplates';

<DatabaseWizard
  templateId="user-onboarding"
  template={WizardTemplates.userOnboarding}
  onComplete={(instance) => console.log('Completed:', instance)}
/>
```

### 2. Generic Step Components
```typescript
import { GenericSteps } from '@/components/wizard/WizardTemplates';

// Available generic steps:
- GenericSteps.Welcome
- GenericSteps.PersonalInfo
- GenericSteps.CompanyInfo
- GenericSteps.Preferences
- GenericSteps.Confirmation
```

### 3. Pre-defined Templates
```typescript
import { WizardTemplates } from '@/components/wizard/WizardTemplates';

// Available templates:
- WizardTemplates.userOnboarding
- WizardTemplates.projectSetup
```

## Database Schema

### WizardInstance
- Stores user-specific wizard sessions
- Tracks current step and completion status
- Contains all user input data as JSON

### WizardInstanceStep
- Tracks individual step completion
- Stores step-specific data
- Records completion/skip timestamps

## API Endpoints

### Create Wizard Instance
```http
POST /api/wizard/instances
Content-Type: application/json

{
  "templateId": "user-onboarding",
  "status": "active",
  "currentStep": 0,
  "data": {}
}
```

### Update Instance (Auto-save)
```http
PUT /api/wizard/instances/[id]
Content-Type: application/json

{
  "currentStep": 2,
  "data": {
    "step_0": { "name": "John Doe" },
    "step_1": { "email": "john@example.com" }
  }
}
```

### Complete Step
```http
POST /api/wizard/instances/[id]/complete-step
Content-Type: application/json

{
  "stepId": "personal-info",
  "data": { "name": "John Doe", "email": "john@example.com" }
}
```

### Get User Instances
```http
GET /api/wizard/instances
```

## Features

### ✅ Auto-Save
- User data automatically saved as they progress through steps
- No data loss if user closes browser or navigates away
- Resume functionality for incomplete wizards

### ✅ Progress Tracking
- Track completion status per wizard instance
- Step-by-step completion tracking
- Analytics and reporting capabilities

### ✅ Multi-tenant Support
- Wizard instances scoped to tenants
- Proper access control and permissions
- Tenant-specific analytics

### ✅ Theme Integration
- Full theme support with semantic tokens
- Consistent styling across all wizard steps
- Dark/light mode compatibility

### ✅ TypeScript Support
- Fully typed components and APIs
- Type safety for wizard data
- IntelliSense support

## Usage Examples

### Basic Usage
```typescript
import { DatabaseWizard } from '@/components/wizard/DatabaseWizard';
import { WizardTemplates } from '@/components/wizard/WizardTemplates';

function MyComponent() {
  const handleComplete = (instance) => {
    console.log('Wizard completed:', instance.data);
    // Process the completed wizard data
  };

  return (
    <DatabaseWizard
      templateId="user-onboarding"
      template={WizardTemplates.userOnboarding}
      onComplete={handleComplete}
    />
  );
}
```

### Custom Template
```typescript
const customTemplate = {
  id: 'custom-wizard',
  name: 'custom-wizard',
  title: 'Custom Wizard',
  description: 'My custom wizard',
  category: 'custom',
  theme: 'default',
  size: 'lg',
  steps: [
    {
      id: 'step1',
      title: 'Step 1',
      description: 'First step',
      icon: User,
      component: GenericSteps.PersonalInfo
    },
    {
      id: 'step2',
      title: 'Step 2',
      description: 'Second step',
      icon: CheckCircle,
      component: GenericSteps.Confirmation
    }
  ],
  metadata: {
    showProgress: true,
    showStepNumbers: true,
    allowSkip: false,
    allowBack: true,
    closeOnComplete: true
  }
};
```

## Benefits

### Performance
- Fast loading with frontend templates
- Efficient database operations
- Minimal API calls

### Maintainability
- Templates version controlled with code
- Easy to customize and extend
- Clear separation of concerns

### User Experience
- Auto-save prevents data loss
- Resume functionality
- Progress tracking
- Theme consistency

### Developer Experience
- TypeScript support
- Reusable components
- Clear API structure
- Comprehensive documentation

## Migration from Old System

If you were using the old ModalWizard component directly:

### Before
```typescript
<ModalWizard
  isOpen={isOpen}
  onClose={() => setIsOpen(false)}
  title="My Wizard"
  steps={hardcodedSteps}
  onComplete={(data) => console.log(data)}
/>
```

### After
```typescript
<DatabaseWizard
  templateId="user-onboarding"
  template={WizardTemplates.userOnboarding}
  onComplete={(instance) => console.log(instance.data)}
/>
```

## Best Practices

1. **Use Generic Steps**: Leverage the pre-built generic step components
2. **Template Reusability**: Create reusable templates for common workflows
3. **Data Validation**: Implement proper validation in step components
4. **Error Handling**: Handle API errors gracefully
5. **Progress Feedback**: Show users their progress through the wizard
6. **Auto-save Indicators**: Let users know their data is being saved

## Conclusion

This hybrid approach provides the perfect balance between:
- **Performance**: Fast frontend templates
- **Persistence**: Database storage for user data
- **Flexibility**: Easy to customize and extend
- **Reliability**: Auto-save and resume functionality

The system is production-ready and provides a solid foundation for any multi-step form or onboarding flow in your SaaS application.
