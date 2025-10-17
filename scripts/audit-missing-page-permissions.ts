/**
 * Audit Missing Page Permissions
 *
 * Checks all pages and identifies which ones need permission implementation
 */

import * as fs from 'fs';
import * as path from 'path';

interface PageInfo {
  path: string;
  hasUsePermissions: boolean;
  hasPermissionCheck: boolean;
  hasAuthCheck: boolean;
  hasLegacyRoleGuard: boolean;
  needsImplementation: boolean;
}

const pages: PageInfo[] = [];

function checkFile(filePath: string) {
  try {
    const content = fs.readFileSync(filePath, 'utf-8');
    const relativePath = path.relative(process.cwd(), filePath);

    // Skip if not a page.tsx or layout.tsx
    if (!filePath.includes('page.tsx') && !filePath.includes('layout.tsx')) {
      return;
    }

    // Skip node_modules and .next
    if (filePath.includes('node_modules') || filePath.includes('.next')) {
      return;
    }

    const hasUsePermissions = content.includes('usePermissions');
    const hasPermissionCheck =
      content.includes('hasPermission(') ||
      content.includes('canView') ||
      content.includes('canCreate');
    const hasAuthCheck = content.includes('useAuth');
    const hasLegacyRoleGuard =
      content.includes('AdminOnly') ||
      content.includes('OwnerOnly') ||
      content.includes('SuperAdminOnly');

    const needsImplementation =
      !hasUsePermissions &&
      !hasPermissionCheck &&
      !hasLegacyRoleGuard &&
      hasAuthCheck; // Has auth but no permissions

    pages.push({
      path: relativePath,
      hasUsePermissions,
      hasPermissionCheck,
      hasAuthCheck,
      hasLegacyRoleGuard,
      needsImplementation,
    });
  } catch (error) {
    // Ignore errors
  }
}

function scanDirectory(dirPath: string) {
  try {
    const entries = fs.readdirSync(dirPath, { withFileTypes: true });

    for (const entry of entries) {
      const fullPath = path.join(dirPath, entry.name);

      if (entry.isDirectory()) {
        if (
          !['node_modules', '.next', '.git', 'dist', 'build'].includes(
            entry.name
          )
        ) {
          scanDirectory(fullPath);
        }
      } else if (entry.isFile()) {
        if (entry.name === 'page.tsx' || entry.name === 'layout.tsx') {
          checkFile(fullPath);
        }
      }
    }
  } catch (error) {
    // Ignore errors
  }
}

console.log('🔍 Auditing Page Permissions...\n');
console.log('='.repeat(80));

scanDirectory(path.join(process.cwd(), 'app'));

console.log('\n📊 AUDIT RESULTS:\n');
console.log('='.repeat(80));

// Pages with permissions
const withPermissions = pages.filter(
  (p) => p.hasUsePermissions || p.hasPermissionCheck
);
console.log(`\n✅ Pages with Permissions (${withPermissions.length}):\n`);
withPermissions.forEach((p) => {
  console.log(`   ✓ ${p.path}`);
});

// Pages with legacy guards
const withLegacy = pages.filter((p) => p.hasLegacyRoleGuard);
if (withLegacy.length > 0) {
  console.log(`\n⚠️  Pages with Legacy Role Guards (${withLegacy.length}):\n`);
  withLegacy.forEach((p) => {
    console.log(`   ! ${p.path}`);
  });
}

// Pages needing implementation
const needsImpl = pages.filter((p) => p.needsImplementation);
if (needsImpl.length > 0) {
  console.log(
    `\n❌ Pages Needing Permission Implementation (${needsImpl.length}):\n`
  );
  needsImpl.forEach((p) => {
    console.log(`   → ${p.path}`);
  });
}

// Pages without auth (public pages)
const noAuth = pages.filter((p) => !p.hasAuthCheck);
if (noAuth.length > 0) {
  console.log(`\n📖 Public Pages (No Auth) (${noAuth.length}):\n`);
  noAuth.forEach((p) => {
    console.log(`   • ${p.path}`);
  });
}

console.log('\n' + '='.repeat(80));
console.log('\n📈 SUMMARY:\n');
console.log(`   Total Pages Scanned:           ${pages.length}`);
console.log(`   ✅ With Permissions:           ${withPermissions.length}`);
console.log(`   ⚠️  With Legacy Guards:         ${withLegacy.length}`);
console.log(`   ❌ Need Implementation:        ${needsImpl.length}`);
console.log(`   📖 Public (No Auth):           ${noAuth.length}`);

const coverage = (
  (withPermissions.length / (pages.length - noAuth.length)) *
  100
).toFixed(1);
console.log(`\n   Coverage: ${coverage}% of protected pages\n`);

if (needsImpl.length > 0) {
  console.log('💡 RECOMMENDATION:\n');
  console.log('   Create permissions for the pages listed above.');
  console.log('   Each page should have a main permission like:');
  console.log('     - subscription:view_page');
  console.log('     - profile:view_page');
  console.log('     - billing:view_page\n');
}

console.log('');
