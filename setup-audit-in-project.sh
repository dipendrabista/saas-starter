#!/bin/bash

# Audit System Setup Script
# Easily copy and configure audit system in any Next.js project

echo "🚀 Audit System Setup Script"
echo "=============================="
echo ""

# Check if target directory is provided
if [ -z "$1" ]; then
    echo "❌ Error: Please provide target project directory"
    echo ""
    echo "Usage: ./setup-audit-in-project.sh /path/to/your/project"
    echo ""
    exit 1
fi

TARGET_DIR="$1"
SOURCE_DIR="$(pwd)/lib/audit"

# Validate source directory
if [ ! -d "$SOURCE_DIR" ]; then
    echo "❌ Error: Source audit directory not found: $SOURCE_DIR"
    exit 1
fi

# Validate target directory
if [ ! -d "$TARGET_DIR" ]; then
    echo "❌ Error: Target directory not found: $TARGET_DIR"
    exit 1
fi

echo "📁 Source: $SOURCE_DIR"
echo "📁 Target: $TARGET_DIR/lib/audit"
echo ""

# Create lib directory if it doesn't exist
mkdir -p "$TARGET_DIR/lib"

# Copy audit system
echo "📦 Copying audit system..."
cp -r "$SOURCE_DIR" "$TARGET_DIR/lib/"

if [ $? -eq 0 ]; then
    echo "✅ Audit system copied successfully!"
else
    echo "❌ Failed to copy audit system"
    exit 1
fi

# Create .env example
echo ""
echo "📝 Creating environment configuration..."

ENV_CONFIG="
# Audit System Configuration
AUDIT_PROVIDER=prisma
ENABLE_AUDIT_LOGGING=true

# Optional: Audit Logging Features
AUDIT_LOG_REQUESTS=false
AUDIT_LOG_RESPONSES=false
AUDIT_LOG_ERRORS=true
AUDIT_LOG_INTERACTIONS=true

# Optional: Audit Performance
AUDIT_BATCH_SIZE=100
AUDIT_FLUSH_INTERVAL=5000
AUDIT_MAX_RETRIES=3
"

echo "$ENV_CONFIG" >> "$TARGET_DIR/.env.example"

# Check if .env exists
if [ -f "$TARGET_DIR/.env" ]; then
    echo ""
    read -p "⚠️  .env file exists. Append audit config? (y/n): " -n 1 -r
    echo ""
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        echo "$ENV_CONFIG" >> "$TARGET_DIR/.env"
        echo "✅ Audit config appended to .env"
    fi
else
    echo "$ENV_CONFIG" > "$TARGET_DIR/.env"
    echo "✅ .env file created with audit config"
fi

# Create Prisma schema snippet
echo ""
echo "📋 Creating Prisma schema snippet..."

SCHEMA_SNIPPET="$TARGET_DIR/prisma-audit-schema.prisma"

cat > "$SCHEMA_SNIPPET" << 'EOF'
// ============================================
// AUDIT SYSTEM - Add this to your schema.prisma
// ============================================

model AuditLog {
  id             String   @id @default(cuid())
  
  // Event Information
  action         String
  resource       String
  resourceId     String?
  
  // Actor Information (optional for system/anonymous logs)
  actorId        String?
  actorName      String
  actorEmail     String?
  actorRole      String?
  
  // Target Information (optional)
  targetId       String?
  targetName     String?
  targetType     String?
  
  // Event Metadata
  metadata       String?  // JSON string for SQLite compatibility
  severity       String   @default("LOW")
  category       String   @default("DATA_ACCESS")
  
  // Request Information
  ipAddress      String?
  userAgent      String?
  sessionId      String?
  
  // Multi-tenancy
  tenantId       String?
  projectId      String?
  organizationId String?
  
  // Timestamps
  timestamp      DateTime @default(now())
  createdAt      DateTime @default(now())
  updatedAt      DateTime @updatedAt

  // Relationships (optional)
  actor          User?    @relation("AuditActor", fields: [actorId], references: [id], onDelete: Cascade)
  tenant         Tenant?  @relation(fields: [tenantId], references: [id])
  
  // Indexes for performance
  @@index([action])
  @@index([resource])
  @@index([actorId])
  @@index([tenantId])
  @@index([timestamp])
  @@index([severity])
  @@index([category])
  @@index([resourceId])
  @@index([targetId])
}

// ============================================
// INSTRUCTIONS:
// 1. Copy the AuditLog model above to your schema.prisma
// 2. Run: npx prisma db push
// 3. Run: npx prisma generate
// ============================================
EOF

echo "✅ Prisma schema snippet created: $SCHEMA_SNIPPET"

# Create setup instructions
echo ""
echo "📄 Creating setup instructions..."

INSTRUCTIONS="$TARGET_DIR/AUDIT_SETUP_INSTRUCTIONS.md"

cat > "$INSTRUCTIONS" << 'EOF'
# Audit System Setup Instructions

## ✅ What Was Installed

The audit system has been copied to: `lib/audit/`

## 🚀 Complete Setup (3 Steps)

### Step 1: Add to Prisma Schema

Open `prisma/schema.prisma` and add the AuditLog model.
See `prisma-audit-schema.prisma` for the complete model.

### Step 2: Run Migrations

```bash
npx prisma db push
npx prisma generate
```

### Step 3: Configure Environment

Check `.env` for audit configuration variables.
Default provider is `prisma` (recommended).

## 📝 Usage Examples

### Example 1: Basic Audit Logging

```typescript
import { audit, createAuditContextFromHeaders } from '@/lib/audit';

export async function POST(request: NextRequest) {
  const context = createAuditContextFromHeaders(request, user);
  
  // Your logic here
  
  await audit.logAuth(context, 'user.login', {
    success: true,
    userId: user.id
  });
}
```

### Example 2: User Management

```typescript
await audit.logUser(
  context,
  'user.created',
  user.id,
  user.name,
  { email: user.email, role: user.role }
);
```

### Example 3: Data Modification

```typescript
await audit.logDataModification(
  context,
  'profile.updated',
  {
    userId: user.id,
    changes: ['name', 'email'],
    oldValues: { name: 'Old Name' },
    newValues: { name: 'New Name' }
  }
);
```

## 🔍 View Audit Logs

Create an admin page to view logs:

```typescript
// app/admin/audit/page.tsx
import { AuditLogsTable } from '@/components/audit/AuditLogsTable';

export default function AuditPage() {
  return <AuditLogsTable />;
}
```

## 📚 Full Documentation

See `lib/audit/README.md` for complete documentation.

## ✅ You're All Set!

The audit system is ready to use in your project! 🎉
EOF

echo "✅ Setup instructions created: $INSTRUCTIONS"

# Summary
echo ""
echo "=========================================="
echo "✅ AUDIT SYSTEM SETUP COMPLETE!"
echo "=========================================="
echo ""
echo "📁 Files created:"
echo "   • lib/audit/ (full audit system)"
echo "   • .env (audit configuration)"
echo "   • prisma-audit-schema.prisma (schema snippet)"
echo "   • AUDIT_SETUP_INSTRUCTIONS.md (setup guide)"
echo ""
echo "🚀 Next Steps:"
echo "   1. Add AuditLog model to prisma/schema.prisma"
echo "   2. Run: npx prisma db push"
echo "   3. Run: npx prisma generate"
echo "   4. Start using: import { audit } from '@/lib/audit'"
echo ""
echo "📖 Read: AUDIT_SETUP_INSTRUCTIONS.md for details"
echo ""
echo "🎉 Happy auditing!"

