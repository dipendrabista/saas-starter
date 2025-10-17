#!/usr/bin/env node

/**
 * Audit System Setup Script
 *
 * This script helps you set up the audit system for Full Saas Starter
 */

const fs = require('fs');
const path = require('path');
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

function question(query) {
  return new Promise((resolve) => rl.question(query, resolve));
}

async function setupAudit() {
  console.log('🔍 Full Saas Starter - Audit System Setup\n');

  console.log('This script will help you configure the audit system.');
  console.log(
    'You can get your Retraced credentials from: https://retraced.io\n'
  );

  // Check if .env.local exists
  const envPath = path.join(process.cwd(), '.env.local');
  const envExamplePath = path.join(process.cwd(), 'env.example');

  let envContent = '';
  if (fs.existsSync(envPath)) {
    envContent = fs.readFileSync(envPath, 'utf8');
  } else if (fs.existsSync(envExamplePath)) {
    envContent = fs.readFileSync(envExamplePath, 'utf8');
    console.log('📄 Using env.example as template...\n');
  } else {
    console.log('❌ No .env.local or env.example found!');
    process.exit(1);
  }

  // Get Retraced credentials
  console.log('📝 Please provide your Retraced credentials:');

  const retracedToken = await question('Retraced API Token: ');
  const retracedProjectId = await question('Retraced Project ID: ');
  const retracedEndpoint =
    (await question(
      'Retraced Endpoint (default: https://api.retraced.io): '
    )) || 'https://api.retraced.io';

  // Get audit provider selection
  console.log('\n🔧 Audit Provider Selection:');
  console.log('1. prisma - Use your existing database (Recommended, Free)');
  console.log('2. custom - Raw SQL with custom database operations');
  console.log('3. retraced - External Retraced service (Paid)');

  const providerChoice =
    (await question('Choose provider (1-3, default: 1): ')) || '1';
  const provider =
    providerChoice === '1'
      ? 'prisma'
      : providerChoice === '2'
        ? 'custom'
        : providerChoice === '3'
          ? 'retraced'
          : 'prisma';

  // Get audit configuration preferences
  console.log('\n⚙️  Audit Configuration:');

  const enableAudit =
    (await question('Enable audit logging? (y/n, default: y): ')) || 'y';
  const logRequests =
    (await question('Log API requests? (y/n, default: y): ')) || 'y';
  const logErrors = (await question('Log errors? (y/n, default: y): ')) || 'y';
  const logInteractions =
    (await question('Log user interactions? (y/n, default: y): ')) || 'y';
  const enableAlerts =
    (await question('Enable alerting? (y/n, default: y): ')) || 'y';
  const debugMode =
    (await question('Enable debug mode? (y/n, default: n): ')) || 'n';

  // Update environment variables
  let updatedContent = envContent;

  // Update audit provider
  updatedContent = updatedContent.replace(
    /AUDIT_PROVIDER=.*/,
    `AUDIT_PROVIDER="${provider}"`
  );

  // Update Retraced credentials (only if using Retraced)
  if (provider === 'retraced') {
    updatedContent = updatedContent.replace(
      /RETRACED_API_TOKEN=.*/,
      `RETRACED_API_TOKEN="${retracedToken}"`
    );
    updatedContent = updatedContent.replace(
      /RETRACED_PROJECT_ID=.*/,
      `RETRACED_PROJECT_ID="${retracedProjectId}"`
    );
    updatedContent = updatedContent.replace(
      /RETRACED_ENDPOINT=.*/,
      `RETRACED_ENDPOINT="${retracedEndpoint}"`
    );
  }

  // Update audit configuration
  updatedContent = updatedContent.replace(
    /ENABLE_AUDIT_LOGGING=.*/,
    `ENABLE_AUDIT_LOGGING=${enableAudit.toLowerCase() === 'y'}`
  );
  updatedContent = updatedContent.replace(
    /AUDIT_LOG_REQUESTS=.*/,
    `AUDIT_LOG_REQUESTS=${logRequests.toLowerCase() === 'y'}`
  );
  updatedContent = updatedContent.replace(
    /AUDIT_LOG_ERRORS=.*/,
    `AUDIT_LOG_ERRORS=${logErrors.toLowerCase() === 'y'}`
  );
  updatedContent = updatedContent.replace(
    /AUDIT_LOG_INTERACTIONS=.*/,
    `AUDIT_LOG_INTERACTIONS=${logInteractions.toLowerCase() === 'y'}`
  );
  updatedContent = updatedContent.replace(
    /AUDIT_ALERTING_ENABLED=.*/,
    `AUDIT_ALERTING_ENABLED=${enableAlerts.toLowerCase() === 'y'}`
  );
  updatedContent = updatedContent.replace(
    /AUDIT_DEBUG=.*/,
    `AUDIT_DEBUG=${debugMode.toLowerCase() === 'y'}`
  );

  // Write updated .env.local
  fs.writeFileSync(envPath, updatedContent);

  console.log('\n✅ Audit system configuration saved to .env.local');

  // Create test script
  const testScript = `
// Test audit system configuration
import { isAuditEnabled, validateAuditConfig, audit } from './lib/audit';

console.log('🔍 Testing audit system configuration...');

if (validateAuditConfig()) {
  console.log('✅ Audit system is properly configured');
  
  if (isAuditEnabled()) {
    console.log('✅ Audit logging is enabled');
    console.log('📊 Provider:', audit.getProvider());
    
    // Test audit logging
    const testContext = {
      userId: 'test-user',
      userName: 'Test User',
      userEmail: 'test@example.com',
      userRole: 'member',
      ipAddress: '127.0.0.1',
      userAgent: 'Test Agent',
      sessionId: 'test-session',
      tenantId: 'test-tenant',
    };
    
    try {
      await audit.logSystem(testContext, 'audit.test_setup', { test: true });
      console.log('✅ Test audit event logged successfully');
    } catch (error) {
      console.log('⚠️  Test audit event failed:', error.message);
    }
  } else {
    console.log('⚠️  Audit logging is disabled');
  }
} else {
  console.log('❌ Audit system configuration issues found');
  console.log('Please check your .env.local file');
}
`;

  fs.writeFileSync(path.join(process.cwd(), 'test-audit.js'), testScript);

  console.log('\n📋 Next Steps:');
  console.log('1. Run database migration: npm run db:push');
  console.log('2. Restart your development server');
  console.log('3. Run: node test-audit.js (to test configuration)');
  console.log('4. Check the audit dashboard at /admin/audit-logs');
  console.log('5. Review the CUSTOM_AUDIT_SYSTEM.md for detailed information');

  if (provider === 'prisma') {
    console.log('\n🎉 Using Prisma-based audit system (Free & Robust!)');
  } else if (provider === 'custom') {
    console.log('\n🎉 Using custom database audit system (Free!)');
  } else {
    console.log('\n💰 Using Retraced service (Paid)');
  }

  console.log('\n🎉 Audit system setup complete!');

  rl.close();
}

// Handle errors
process.on('unhandledRejection', (error) => {
  console.error('❌ Setup failed:', error.message);
  process.exit(1);
});

// Run setup
setupAudit().catch(console.error);
