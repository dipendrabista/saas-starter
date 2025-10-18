/**
 * Enhanced Consistency Fix Script
 *
 * Fixes remaining font, color, and spacing inconsistencies
 * that the previous script might have missed.
 */

import fs from 'fs';
import path from 'path';

const ENHANCED_FIXES = [
  // More specific font fixes
  {
    pattern: /<h1[^>]*className="[^"]*text-3xl[^"]*"[^>]*>/g,
    replacement: (match: string) => {
      // Extract content and other attributes
      const contentMatch = match.match(/>([^<]+)</);
      const content = contentMatch ? contentMatch[1] : '';
      const otherAttrs = match
        .replace(/className="[^"]*"/, '')
        .replace(/<h1/, '')
        .replace(/>.*/, '');
      return `<H1${otherAttrs}>${content}</H1>`;
    },
    description: 'Replace h1 with text-3xl with H1 component',
  },
  {
    pattern: /<h2[^>]*className="[^"]*text-2xl[^"]*"[^>]*>/g,
    replacement: (match: string) => {
      const contentMatch = match.match(/>([^<]+)</);
      const content = contentMatch ? contentMatch[1] : '';
      const otherAttrs = match
        .replace(/className="[^"]*"/, '')
        .replace(/<h2/, '')
        .replace(/>.*/, '');
      return `<H2${otherAttrs}>${content}</H2>`;
    },
    description: 'Replace h2 with text-2xl with H2 component',
  },
  {
    pattern: /<h3[^>]*className="[^"]*text-xl[^"]*"[^>]*>/g,
    replacement: (match: string) => {
      const contentMatch = match.match(/>([^<]+)</);
      const content = contentMatch ? contentMatch[1] : '';
      const otherAttrs = match
        .replace(/className="[^"]*"/, '')
        .replace(/<h3/, '')
        .replace(/>.*/, '');
      return `<H3${otherAttrs}>${content}</H3>`;
    },
    description: 'Replace h3 with text-xl with H3 component',
  },

  // Fix remaining hardcoded colors
  {
    pattern: /text-red-600(?![^"]*dark:text-red-400)/g,
    replacement: 'text-destructive',
    description: 'Replace remaining text-red-600 with text-destructive',
  },
  {
    pattern: /text-blue-600(?![^"]*dark:text-blue-400)/g,
    replacement: 'text-blue-600 dark:text-blue-400',
    description: 'Make remaining text-blue-600 theme-aware',
  },
  {
    pattern: /text-green-600(?![^"]*dark:text-green-400)/g,
    replacement: 'text-green-600 dark:text-green-400',
    description: 'Make remaining text-green-600 theme-aware',
  },

  // Fix remaining spacing issues
  {
    pattern: /mb-1(?![^"]*mb-[2-9])/g,
    replacement: 'mb-2',
    description: 'Fix remaining mb-1 to mb-2',
  },
  {
    pattern: /mt-1(?![^"]*mt-[2-9])/g,
    replacement: 'mt-2',
    description: 'Fix remaining mt-1 to mt-2',
  },
  {
    pattern: /p-3(?![^"]*p-[4-9])/g,
    replacement: 'p-4',
    description: 'Fix remaining p-3 to p-4',
  },
  {
    pattern: /gap-1(?![^"]*gap-[2-9])/g,
    replacement: 'gap-2',
    description: 'Fix remaining gap-1 to gap-2',
  },

  // Fix remaining background issues
  {
    pattern: /bg-gray-50(?![^"]*dark:bg-gray-900)/g,
    replacement: 'bg-muted',
    description: 'Replace remaining bg-gray-50 with bg-muted',
  },
  {
    pattern: /bg-gray-100(?![^"]*dark:bg-gray-800)/g,
    replacement: 'bg-muted',
    description: 'Replace remaining bg-gray-100 with bg-muted',
  },
  {
    pattern: /bg-white(?![^"]*dark:bg-gray-900)/g,
    replacement: 'bg-background',
    description: 'Replace remaining bg-white with bg-background',
  },
];

const DIRECTORIES_TO_FIX = ['app', 'components'];

const FILE_EXTENSIONS = ['.tsx', '.ts', '.jsx', '.js'];

function getAllFiles(dir: string, extensions: string[]): string[] {
  const files: string[] = [];

  function traverse(currentDir: string) {
    const items = fs.readdirSync(currentDir);

    for (const item of items) {
      const fullPath = path.join(currentDir, item);
      const stat = fs.statSync(fullPath);

      if (
        stat.isDirectory() &&
        !item.startsWith('.') &&
        item !== 'node_modules'
      ) {
        traverse(fullPath);
      } else if (
        stat.isFile() &&
        extensions.some((ext) => item.endsWith(ext))
      ) {
        files.push(fullPath);
      }
    }
  }

  traverse(dir);
  return files;
}

function applyEnhancedFixes(filePath: string): {
  applied: number;
  changes: string[];
} {
  let content = fs.readFileSync(filePath, 'utf8');
  let applied = 0;
  const changes: string[] = [];

  for (const fix of ENHANCED_FIXES) {
    const matches = content.match(fix.pattern);
    if (matches) {
      if (typeof fix.replacement === 'function') {
        content = content.replace(fix.pattern, fix.replacement);
      } else {
        content = content.replace(fix.pattern, fix.replacement);
      }
      applied += matches.length;
      changes.push(`${fix.description}: ${matches.length} instances`);
    }
  }

  if (applied > 0) {
    fs.writeFileSync(filePath, content, 'utf8');
  }

  return { applied, changes };
}

function main() {
  console.log('🔧 Starting Enhanced Consistency Fix Script...\n');

  let totalFiles = 0;
  let totalFixes = 0;
  const summary: { [key: string]: { files: number; fixes: number } } = {};

  for (const dir of DIRECTORIES_TO_FIX) {
    if (!fs.existsSync(dir)) {
      console.log(`⚠️  Directory ${dir} not found, skipping...`);
      continue;
    }

    console.log(`📁 Processing directory: ${dir}`);
    const files = getAllFiles(dir, FILE_EXTENSIONS);
    let dirFixes = 0;
    let dirFiles = 0;

    for (const file of files) {
      const result = applyEnhancedFixes(file);
      if (result.applied > 0) {
        dirFixes += result.applied;
        dirFiles++;
        console.log(`  ✅ ${file}: ${result.applied} fixes applied`);
        result.changes.forEach((change) => {
          console.log(`     - ${change}`);
        });
      }
    }

    summary[dir] = { files: dirFiles, fixes: dirFixes };
    totalFiles += dirFiles;
    totalFixes += dirFixes;

    console.log(`📊 ${dir}: ${dirFiles} files, ${dirFixes} fixes\n`);
  }

  console.log('🎊 Enhanced Consistency Fix Summary:');
  console.log('===================================');
  for (const [dir, stats] of Object.entries(summary)) {
    console.log(`${dir}: ${stats.files} files, ${stats.fixes} fixes`);
  }
  console.log(`\nTotal: ${totalFiles} files, ${totalFixes} fixes applied`);

  if (totalFixes > 0) {
    console.log('\n✅ Enhanced consistency fixes completed successfully!');
    console.log('💡 Run "npm run lint" to check for any issues.');
  } else {
    console.log('\n✨ No additional consistency issues found!');
  }
}

if (require.main === module) {
  main();
}

export { main as fixRemainingConsistency };
