/**
 * Complete Audit System Setup Script
 *
 * Sets up and tests the audit system
 */

import { PrismaClient } from '@prisma/client';
import { audit, prismaAudit } from '../lib/audit';

const prisma = new PrismaClient();

async function setupAuditSystem() {
  console.log('🔍 Setting up Audit System...\n');

  try {
    // 1. Check database connection
    console.log('1️⃣ Checking database connection...');
    await prisma.$connect();
    console.log('✅ Database connected\n');

    // 2. Check if AuditLog table exists
    console.log('2️⃣ Checking AuditLog table...');
    try {
      const count = await prisma.auditLog.count();
      console.log(`✅ AuditLog table exists with ${count} records\n`);
    } catch (error) {
      console.log('❌ AuditLog table not found');
      console.log('Run: npm run db:push\n');
      process.exit(1);
    }

    // 3. Test audit logging
    console.log('3️⃣ Testing audit logging...');
    const testContext = {
      userId: 'test-user',
      userName: 'Test User',
      userEmail: 'test@example.com',
      userRole: 'tenant_admin',
      ipAddress: '127.0.0.1',
      userAgent: 'Test Script',
      sessionId: 'test-session',
      tenantId: 'test-tenant',
    };

    // Test authentication log
    await audit.logAuth(testContext, 'system.test', {
      test: true,
      message: 'Audit system setup test',
    });
    console.log('✅ Authentication audit log created');

    // Test data access log
    await audit.logDataAccess(testContext, 'system.test', {
      resource: 'Test',
      action: 'read',
    });
    console.log('✅ Data access audit log created');

    // Test data modification log
    await audit.logDataModification(testContext, 'system.test', {
      resource: 'Test',
      action: 'create',
    });
    console.log('✅ Data modification audit log created');

    // Test error log
    await audit.logError(testContext, 'system.test', new Error('Test error'), {
      test: true,
    });
    console.log('✅ Error audit log created\n');

    // 4. Test querying
    console.log('4️⃣ Testing audit queries...');
    const logs = await prismaAudit.getAuditTrail({
      userId: 'test-user',
      limit: 10,
    });
    console.log(`✅ Retrieved ${logs.length} audit logs\n`);

    // 5. Test search
    console.log('5️⃣ Testing audit search...');
    const searchResults = await prismaAudit.searchAuditEvents({
      action: 'system.test',
      limit: 5,
    });
    console.log(`✅ Found ${searchResults.length} matching logs\n`);

    // 6. Display audit provider
    console.log('6️⃣ Audit configuration:');
    console.log(`   Provider: ${audit.getProvider()}`);
    console.log(`   Enabled: ${audit.isEnabled()}`);
    console.log();

    // 7. Display sample logs
    console.log('7️⃣ Sample audit logs:');
    if (logs.length > 0) {
      console.log('   Latest log:');
      console.log(`   - Action: ${logs[0].action}`);
      console.log(`   - Category: ${logs[0].category}`);
      console.log(`   - Actor: ${logs[0].actorName} (${logs[0].actorEmail})`);
      console.log(`   - Time: ${logs[0].timestamp.toISOString()}`);
      console.log();
    }

    // 8. Success message
    console.log('✅ Audit system is fully configured and working!\n');
    console.log('📚 Next steps:');
    console.log('   1. Audit logs are being created in database');
    console.log('   2. Check logs in Prisma Studio: npm run db:studio');
    console.log('   3. Query logs using prismaAudit.getAuditTrail()');
    console.log('   4. View logs in admin dashboard (coming soon)');
    console.log();
  } catch (error) {
    console.error('❌ Setup failed:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

// Run setup
setupAuditSystem();
