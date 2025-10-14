# @your-org/audit-system

A comprehensive, reusable audit logging system for Next.js applications with Retraced integration.

## Features

- 🔍 **Comprehensive Event Tracking** - 60+ predefined audit events
- 🎯 **Severity Levels** - Low, Medium, High, Critical
- 📊 **Categories** - Authentication, Authorization, Data Access, etc.
- 🔐 **Retraced Integration** - Professional audit logging service
- 🏢 **Multi-tenant Support** - Tenant isolation and context
- 🎨 **React Components** - Ready-to-use audit dashboard
- 📱 **TypeScript Support** - Full type safety
- 🚀 **Easy Integration** - Simple setup and configuration

## Installation

```bash
npm install @your-org/audit-system
```

## Quick Start

### 1. Environment Setup

```env
# .env.local
RETRACED_API_TOKEN=your_retraced_api_token
RETRACED_PROJECT_ID=your_retraced_project_id
RETRACED_ENDPOINT=https://api.retraced.io
```

### 2. Basic Usage

```typescript
import { audit, createAuditContextFromHeaders } from '@your-org/audit-system';
import { AUDIT_EVENTS } from '@your-org/audit-system/types';

// In your API route
export async function POST(request: NextRequest) {
  const auditContext = createAuditContextFromHeaders(request);

  // Log user creation
  await audit.logUser(
    auditContext,
    AUDIT_EVENTS.USER.CREATED,
    'user-123',
    'John Doe',
    { email: 'john@example.com' }
  );

  return NextResponse.json({ success: true });
}
```

### 3. React Component Usage

```tsx
import { AuditDashboard } from '@your-org/audit-system/components';

export default function AdminPage() {
  return (
    <div>
      <h1>Audit Logs</h1>
      <AuditDashboard />
    </div>
  );
}
```

## API Reference

### Audit Service

```typescript
// Log general events
await audit.log(context, eventData, metadata);

// Log authentication events
await audit.logAuth(context, action, success, metadata);

// Log user events
await audit.logUser(context, action, userId, userName, metadata);

// Log tenant events
await audit.logTenant(context, action, tenantId, tenantName, metadata);

// Log file events
await audit.logFile(context, action, fileId, fileName, metadata);
```

### Event Types

```typescript
import { AUDIT_EVENTS } from '@your-org/audit-system/types';

// Authentication Events
AUDIT_EVENTS.AUTH.LOGIN;
AUDIT_EVENTS.AUTH.LOGOUT;
AUDIT_EVENTS.AUTH.PASSWORD_RESET_REQUEST;

// User Management Events
AUDIT_EVENTS.USER.CREATED;
AUDIT_EVENTS.USER.UPDATED;
AUDIT_EVENTS.USER.DELETED;

// File Management Events
AUDIT_EVENTS.FILE.UPLOADED;
AUDIT_EVENTS.FILE.DOWNLOADED;
AUDIT_EVENTS.FILE.DELETED;

// And many more...
```

## Components

### AuditDashboard

A comprehensive audit logging dashboard with search, filtering, and pagination.

```tsx
import { AuditDashboard } from '@your-org/audit-system/components';

<AuditDashboard showFilters={true} showExport={true} pageSize={50} />;
```

## Configuration

### Retraced Setup

1. Sign up at [Retraced](https://retraced.io)
2. Create a new project
3. Get your API token and project ID
4. Add to environment variables

### Custom Configuration

```typescript
import { AuditService } from '@your-org/audit-system';

const auditService = new AuditService({
  retracedToken: 'your-token',
  retracedProjectId: 'your-project-id',
  retracedEndpoint: 'https://api.retraced.io',
});
```

## Examples

See the `examples/` directory for complete usage examples:

- Basic API route logging
- React component integration
- Custom event types
- Multi-tenant setup

## License

MIT

## Support

- 📧 Email: support@your-org.com
- 📖 Documentation: [Full docs](./docs/)
- 🐛 Issues: [GitHub Issues](https://github.com/your-org/audit-system/issues)
