# @saas-starter/feature-flags

A comprehensive feature flag system for multi-tenant SaaS applications with React support.

## Features

- 🚀 **Multi-level Control**: Global, tenant, and user-level feature flags
- 📊 **Gradual Rollouts**: Percentage-based feature rollouts (0-100%)
- 🎯 **Advanced Conditions**: JSON-based conditions for complex logic
- ⚡ **Real-time Evaluation**: Client-side caching with API-based evaluation
- 🔐 **RBAC Integration**: Permission-based access control
- 🎨 **React Components**: Ready-to-use React hooks and components
- 📱 **TypeScript Support**: Full TypeScript definitions included

## Installation

```bash
npm install @saas-starter/feature-flags
# or
yarn add @saas-starter/feature-flags
```

## Quick Start

### 1. Configure the Client

```tsx
import { configureFeatureFlagClient } from '@saas-starter/feature-flags';

// Configure the client
configureFeatureFlagClient({
  apiBaseUrl: '/api/feature-flags',
  cacheTtl: 5 * 60 * 1000, // 5 minutes
  retryAttempts: 3,
  retryDelay: 1000,
});
```

### 2. Use Feature Flags in React

```tsx
import { useFeatureFlag, FeatureGate } from '@saas-starter/feature-flags';

function MyComponent() {
  const { isEnabled, isLoading, error } = useFeatureFlag('new_dashboard');

  if (isLoading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <div>
      {isEnabled ? <NewDashboard /> : <OldDashboard />}
    </div>
  );
}

// Or use the FeatureGate component
function App() {
  return (
    <FeatureGate
      flag="beta_features"
      fallbackContent={<div>Feature coming soon!</div>}
    >
      <BetaFeatures />
    </FeatureGate>
  );
}
```

### 3. Server-side Usage

```tsx
import { FeatureFlagService } from '@saas-starter/feature-flags';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
const featureFlagService = new FeatureFlagService({
  prismaClient: prisma,
  logger: console, // Optional logger
});

// Check if feature is enabled
const isEnabled = await featureFlagService.isFeatureEnabled('new_api', {
  userId: user.id,
  tenantId: user.tenantId,
  userRole: user.role,
  tenantSubscription: user.tenant.subscription,
});
```

## API Reference

### Hooks

#### `useFeatureFlag(flagName, options?)`

Check if a feature flag is enabled.

```tsx
const { isEnabled, isLoading, error, lastChecked } = useFeatureFlag('new_dashboard', {
  fallback: false,
  refetchInterval: 30000, // 30 seconds
  context: {
    userRole: 'admin',
    tenantSubscription: 'pro',
  },
});
```

#### `useFeatureFlags(flagNames, options?)`

Check multiple feature flags at once.

```tsx
const flags = useFeatureFlags(['feature_a', 'feature_b', 'feature_c']);
// flags.feature_a.isEnabled, flags.feature_b.isEnabled, etc.
```

#### `useEnabledFeatures(options?)`

Get all enabled features for the current context.

```tsx
const { features, isLoading, error, refetch } = useEnabledFeatures();
// features: ['new_dashboard', 'beta_features', ...]
```

### Components

#### `FeatureGate`

Conditionally render content based on feature flags.

```tsx
<FeatureGate
  flag="new_dashboard"
  fallback={false}
  context={{ userRole: 'admin' }}
  fallbackContent={<div>Feature not available</div>}
  loadingContent={<div>Loading...</div>}
  errorContent={<div>Error loading feature</div>}
  showLoading={true}
  showError={true}
>
  <NewDashboard />
</FeatureGate>
```

#### `FeatureGateWithStates`

FeatureGate with built-in loading and error states.

```tsx
<FeatureGateWithStates
  flag="new_dashboard"
  fallbackContent={<div>Feature not available</div>}
>
  <NewDashboard />
</FeatureGateWithStates>
```

#### `FeatureGateDebug`

Development-only component that shows debug information.

```tsx
<FeatureGateDebug flag="new_dashboard">
  <NewDashboard />
</FeatureGateDebug>
```

### Service

#### `FeatureFlagService`

Server-side service for managing feature flags.

```tsx
const service = new FeatureFlagService({
  prismaClient: prisma,
  logger: console,
});

// Create a feature flag
await service.createFeatureFlag({
  name: 'new_dashboard',
  description: 'New dashboard interface',
  isEnabled: true,
  scope: 'global',
  rolloutPercentage: 50,
  conditions: [
    {
      type: 'user_role',
      operator: 'equals',
      value: 'admin',
    },
  ],
});

// Check if feature is enabled
const isEnabled = await service.isFeatureEnabled('new_dashboard', {
  userId: 'user123',
  tenantId: 'tenant456',
  userRole: 'admin',
});
```

### Utilities

#### Condition Helpers

```tsx
import {
  createUserRoleCondition,
  createTenantSubscriptionCondition,
  createDateCondition,
  createCustomCondition,
} from '@saas-starter/feature-flags';

// Create conditions
const adminCondition = createUserRoleCondition('admin');
const proCondition = createTenantSubscriptionCondition(['pro', 'enterprise']);
const dateCondition = createDateCondition('user_created_after', new Date('2024-01-01'));
const customCondition = createCustomCondition('region', 'equals', 'US');
```

#### Context Builder

```tsx
import { buildEvaluationContext } from '@saas-starter/feature-flags';

const context = buildEvaluationContext({
  id: 'user123',
  tenantId: 'tenant456',
  role: 'admin',
  tenant: {
    subscription: 'pro',
    createdAt: '2024-01-01T00:00:00Z',
  },
  createdAt: '2024-01-01T00:00:00Z',
  customData: {
    region: 'US',
    plan: 'enterprise',
  },
});
```

## Advanced Usage

### Custom Conditions

```tsx
const conditions = [
  {
    type: 'user_role' as const,
    operator: 'equals' as const,
    value: 'admin',
  },
  {
    type: 'tenant_subscription' as const,
    operator: 'in' as const,
    value: ['pro', 'enterprise'],
  },
  {
    type: 'custom' as const,
    operator: 'equals' as const,
    value: 'US',
    field: 'region',
  },
];
```

### Gradual Rollouts

```tsx
// Set rollout to 25% in admin UI
// Only 25% of users will see the feature
const { isEnabled } = useFeatureFlag('new_feature');
```

### A/B Testing

```tsx
function ABTestComponent() {
  const { isEnabled } = useFeatureFlag('new_checkout_flow');

  return (
    <div>
      {isEnabled ? <NewCheckoutFlow /> : <OldCheckoutFlow />}
    </div>
  );
}
```

## Database Schema

The package requires the following Prisma models:

```prisma
model FeatureFlag {
  id          String   @id @default(cuid())
  name        String   @unique
  description String?
  isEnabled   Boolean  @default(false)
  scope       String   @default("global")
  rolloutPercentage Int @default(0)
  conditions  String?
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
  
  tenantFlags TenantFeatureFlag[]
  userFlags   UserFeatureFlag[]
  
  @@index([name])
  @@index([scope])
  @@index([isEnabled])
}

model TenantFeatureFlag {
  id            String      @id @default(cuid())
  featureFlagId String
  tenantId      String
  isEnabled     Boolean     @default(false)
  rolloutPercentage Int     @default(0)
  conditions    String?
  createdAt     DateTime    @default(now())
  updatedAt     DateTime    @updatedAt
  
  featureFlag   FeatureFlag @relation(fields: [featureFlagId], references: [id], onDelete: Cascade)
  tenant        Tenant      @relation(fields: [tenantId], references: [id], onDelete: Cascade)
  
  @@unique([featureFlagId, tenantId])
  @@index([tenantId])
  @@index([featureFlagId])
}

model UserFeatureFlag {
  id            String      @id @default(cuid())
  featureFlagId String
  userId        String
  isEnabled     Boolean     @default(false)
  conditions    String?
  createdAt     DateTime    @default(now())
  updatedAt     DateTime    @updatedAt
  
  featureFlag   FeatureFlag @relation(fields: [featureFlagId], references: [id], onDelete: Cascade)
  user          User        @relation(fields: [userId], references: [id], onDelete: Cascade)
  
  @@unique([featureFlagId, userId])
  @@index([userId])
  @@index([featureFlagId])
}
```

## API Endpoints

The package expects the following API endpoints:

- `POST /api/feature-flags/check` - Check if flag is enabled
- `POST /api/feature-flags/enabled` - Get all enabled features
- `GET /api/feature-flags` - List all flags
- `POST /api/feature-flags` - Create new flag
- `PUT /api/feature-flags/[id]` - Update flag
- `DELETE /api/feature-flags/[id]` - Delete flag

## Configuration

### Client Configuration

```tsx
configureFeatureFlagClient({
  apiBaseUrl: '/api/feature-flags', // API base URL
  cacheTtl: 5 * 60 * 1000,         // Cache TTL in milliseconds
  retryAttempts: 3,                 // Number of retry attempts
  retryDelay: 1000,                 // Delay between retries in milliseconds
});
```

### Service Configuration

```tsx
const service = new FeatureFlagService({
  prismaClient: prisma,             // Prisma client instance
  logger: {                         // Optional logger
    info: console.log,
    error: console.error,
    warn: console.warn,
    debug: console.debug,
  },
});
```

## TypeScript Support

The package includes full TypeScript definitions:

```tsx
import type {
  FeatureFlagCondition,
  FeatureFlagEvaluationContext,
  FeatureFlagResult,
  UseFeatureFlagOptions,
} from '@saas-starter/feature-flags';
```

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

MIT © SaaS Starter Team

## Support

For support, email support@saas-starter.com or join our Slack channel.
