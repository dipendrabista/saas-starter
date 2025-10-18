/**
 * Consistency Fix Script
 *
 * Automatically fixes font, color, background, and spacing inconsistencies
 * across all pages and components.
 */

import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';

const FIXES = [
  // Font consistency fixes
  {
    pattern: /className="text-3xl font-bold"/g,
    replacement: 'className="text-3xl font-bold text-foreground"',
    description: 'Add text-foreground to text-3xl font-bold',
  },
  {
    pattern: /className="text-2xl font-bold"/g,
    replacement: 'className="text-2xl font-bold text-foreground"',
    description: 'Add text-foreground to text-2xl font-bold',
  },
  {
    pattern: /className="text-xl font-bold"/g,
    replacement: 'className="text-xl font-bold text-foreground"',
    description: 'Add text-foreground to text-xl font-bold',
  },
  {
    pattern: /className="text-lg font-bold"/g,
    replacement: 'className="text-lg font-bold text-foreground"',
    description: 'Add text-foreground to text-lg font-bold',
  },

  // Color consistency fixes
  {
    pattern: /text-red-600(?![^"]*dark:text-red-400)/g,
    replacement: 'text-destructive',
    description: 'Replace text-red-600 with text-destructive',
  },
  {
    pattern: /text-blue-600(?![^"]*dark:text-blue-400)/g,
    replacement: 'text-blue-600 dark:text-blue-400',
    description: 'Make text-blue-600 theme-aware',
  },
  {
    pattern: /text-green-600(?![^"]*dark:text-green-400)/g,
    replacement: 'text-green-600 dark:text-green-400',
    description: 'Make text-green-600 theme-aware',
  },
  {
    pattern: /text-yellow-600(?![^"]*dark:text-yellow-400)/g,
    replacement: 'text-yellow-600 dark:text-yellow-400',
    description: 'Make text-yellow-600 theme-aware',
  },

  // Spacing consistency fixes
  {
    pattern: /mb-1(?![^"]*mb-[2-9])/g,
    replacement: 'mb-2',
    description: 'Standardize mb-1 to mb-2',
  },
  {
    pattern: /mb-3(?![^"]*mb-[4-9])/g,
    replacement: 'mb-4',
    description: 'Standardize mb-3 to mb-4',
  },
  {
    pattern: /mb-5(?![^"]*mb-[6-9])/g,
    replacement: 'mb-6',
    description: 'Standardize mb-5 to mb-6',
  },
  {
    pattern: /mt-1(?![^"]*mt-[2-9])/g,
    replacement: 'mt-2',
    description: 'Standardize mt-1 to mt-2',
  },
  {
    pattern: /mt-3(?![^"]*mt-[4-9])/g,
    replacement: 'mt-4',
    description: 'Standardize mt-3 to mt-4',
  },
  {
    pattern: /mt-5(?![^"]*mt-[6-9])/g,
    replacement: 'mt-6',
    description: 'Standardize mt-5 to mt-6',
  },
  {
    pattern: /p-3(?![^"]*p-[4-9])/g,
    replacement: 'p-4',
    description: 'Standardize p-3 to p-4',
  },
  {
    pattern: /p-5(?![^"]*p-[6-9])/g,
    replacement: 'p-6',
    description: 'Standardize p-5 to p-6',
  },
  {
    pattern: /gap-1(?![^"]*gap-[2-9])/g,
    replacement: 'gap-2',
    description: 'Standardize gap-1 to gap-2',
  },
  {
    pattern: /gap-3(?![^"]*gap-[4-9])/g,
    replacement: 'gap-4',
    description: 'Standardize gap-3 to gap-4',
  },
  {
    pattern: /gap-5(?![^"]*gap-[6-9])/g,
    replacement: 'gap-6',
    description: 'Standardize gap-5 to gap-6',
  },

  // Background consistency fixes
  {
    pattern: /bg-gray-50(?![^"]*dark:bg-gray-900)/g,
    replacement: 'bg-muted',
    description: 'Replace bg-gray-50 with bg-muted',
  },
  {
    pattern: /bg-gray-100(?![^"]*dark:bg-gray-800)/g,
    replacement: 'bg-muted',
    description: 'Replace bg-gray-100 with bg-muted',
  },
  {
    pattern: /bg-white(?![^"]*dark:bg-gray-900)/g,
    replacement: 'bg-background',
    description: 'Replace bg-white with bg-background',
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

function applyFixes(filePath: string): { applied: number; changes: string[] } {
  let content = fs.readFileSync(filePath, 'utf8');
  let applied = 0;
  const changes: string[] = [];

  for (const fix of FIXES) {
    const matches = content.match(fix.pattern);
    if (matches) {
      content = content.replace(fix.pattern, fix.replacement);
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
  console.log('🔧 Starting Consistency Fix Script...\n');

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
      const result = applyFixes(file);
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

  console.log('🎊 Consistency Fix Summary:');
  console.log('========================');
  for (const [dir, stats] of Object.entries(summary)) {
    console.log(`${dir}: ${stats.files} files, ${stats.fixes} fixes`);
  }
  console.log(`\nTotal: ${totalFiles} files, ${totalFixes} fixes applied`);

  if (totalFixes > 0) {
    console.log('\n✅ Consistency fixes completed successfully!');
    console.log('💡 Run "npm run lint" to check for any issues.');
  } else {
    console.log('\n✨ No consistency issues found!');
  }
}

if (require.main === module) {
  main();
}

export { main as fixConsistency };
