# Audit System Setup Script for Windows PowerShell
# Easily copy and configure audit system in any Next.js project

param(
    [Parameter(Mandatory=$true)]
    [string]$TargetDir
)

Write-Host "🚀 Audit System Setup Script" -ForegroundColor Cyan
Write-Host "==============================" -ForegroundColor Cyan
Write-Host ""

$SourceDir = Join-Path $PSScriptRoot "lib\audit"

# Validate source directory
if (-not (Test-Path $SourceDir)) {
    Write-Host "❌ Error: Source audit directory not found: $SourceDir" -ForegroundColor Red
    exit 1
}

# Validate target directory
if (-not (Test-Path $TargetDir)) {
    Write-Host "❌ Error: Target directory not found: $TargetDir" -ForegroundColor Red
    exit 1
}

Write-Host "📁 Source: $SourceDir" -ForegroundColor Yellow
Write-Host "📁 Target: $TargetDir\lib\audit" -ForegroundColor Yellow
Write-Host ""

# Create lib directory if it doesn't exist
$LibDir = Join-Path $TargetDir "lib"
if (-not (Test-Path $LibDir)) {
    New-Item -ItemType Directory -Path $LibDir | Out-Null
}

# Copy audit system
Write-Host "📦 Copying audit system..." -ForegroundColor Yellow
Copy-Item -Path $SourceDir -Destination $LibDir -Recurse -Force

if ($?) {
    Write-Host "✅ Audit system copied successfully!" -ForegroundColor Green
} else {
    Write-Host "❌ Failed to copy audit system" -ForegroundColor Red
    exit 1
}

# Create .env configuration
Write-Host ""
Write-Host "📝 Creating environment configuration..." -ForegroundColor Yellow

$EnvConfig = @"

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
"@

# Add to .env.example
Add-Content -Path (Join-Path $TargetDir ".env.example") -Value $EnvConfig

# Check if .env exists
$EnvFile = Join-Path $TargetDir ".env"
if (Test-Path $EnvFile) {
    $Response = Read-Host "⚠️  .env file exists. Append audit config? (y/n)"
    if ($Response -eq "y" -or $Response -eq "Y") {
        Add-Content -Path $EnvFile -Value $EnvConfig
        Write-Host "✅ Audit config appended to .env" -ForegroundColor Green
    }
} else {
    Set-Content -Path $EnvFile -Value $EnvConfig
    Write-Host "✅ .env file created with audit config" -ForegroundColor Green
}

# Create Prisma schema snippet
Write-Host ""
Write-Host "📋 Creating Prisma schema snippet..." -ForegroundColor Yellow

$SchemaSnippet = Join-Path $TargetDir "prisma-audit-schema.prisma"

$SchemaContent = @'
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
'@

Set-Content -Path $SchemaSnippet -Value $SchemaContent
Write-Host "✅ Prisma schema snippet created: $SchemaSnippet" -ForegroundColor Green

# Create setup instructions
Write-Host ""
Write-Host "📄 Creating setup instructions..." -ForegroundColor Yellow

$Instructions = Join-Path $TargetDir "AUDIT_SETUP_INSTRUCTIONS.md"

$InstructionsContent = @'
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
'@

Set-Content -Path $Instructions -Value $InstructionsContent
Write-Host "✅ Setup instructions created: $Instructions" -ForegroundColor Green

# Summary
Write-Host ""
Write-Host "==========================================" -ForegroundColor Cyan
Write-Host "✅ AUDIT SYSTEM SETUP COMPLETE!" -ForegroundColor Green
Write-Host "==========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "📁 Files created:" -ForegroundColor Yellow
Write-Host "   • lib\audit\ (full audit system)"
Write-Host "   • .env (audit configuration)"
Write-Host "   • prisma-audit-schema.prisma (schema snippet)"
Write-Host "   • AUDIT_SETUP_INSTRUCTIONS.md (setup guide)"
Write-Host ""
Write-Host "🚀 Next Steps:" -ForegroundColor Yellow
Write-Host "   1. Add AuditLog model to prisma\schema.prisma"
Write-Host "   2. Run: npx prisma db push"
Write-Host "   3. Run: npx prisma generate"
Write-Host "   4. Start using: import { audit } from '@/lib/audit'"
Write-Host ""
Write-Host "📖 Read: AUDIT_SETUP_INSTRUCTIONS.md for details" -ForegroundColor Cyan
Write-Host ""
Write-Host "🎉 Happy auditing!" -ForegroundColor Green

