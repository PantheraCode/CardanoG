#!/usr/bin/env node

/**
 * Script to update theme colors from purple/dark to Cardano blue/light theme
 * Run with: node scripts/update-theme-colors.js
 */

const fs = require('fs');
const path = require('path');
const { glob } = require('glob');

// Color mappings
const colorReplacements = [
  // Purple to primary (Cardano blue)
  { from: /purple-600/g, to: 'primary' },
  { from: /purple-700/g, to: 'primary' },
  { from: /purple-500/g, to: 'primary' },
  { from: /purple-400/g, to: 'primary' },
  { from: /purple-300/g, to: 'primary' },
  
  // Background colors
  { from: /bg-black(?!\w)/g, to: 'bg-background' },
  { from: /text-white(?!\w)/g, to: 'text-foreground' },
  { from: /text-gray-400/g, to: 'text-muted-foreground' },
  { from: /text-gray-500/g, to: 'text-muted-foreground' },
  
  // Gradient text
  { from: /from-purple-400 via-purple-500 to-purple-600/g, to: 'from-primary via-primary to-primary' },
  { from: /from-purple-600 to-purple-500/g, to: 'from-primary to-primary' },
  { from: /from-purple-600 to-purple-700/g, to: 'from-primary to-primary' },
  
  // Border colors
  { from: /border-purple-500/g, to: 'border-primary' },
  { from: /border-purple-600/g, to: 'border-primary' },
];

async function updateFile(filePath) {
  try {
    let content = fs.readFileSync(filePath, 'utf8');
    let modified = false;

    for (const { from, to } of colorReplacements) {
      if (from.test(content)) {
        content = content.replace(from, to);
        modified = true;
      }
    }

    if (modified) {
      fs.writeFileSync(filePath, content, 'utf8');
      console.log(`✓ Updated: ${filePath}`);
      return true;
    }
    return false;
  } catch (error) {
    console.error(`✗ Error updating ${filePath}:`, error.message);
    return false;
  }
}

async function main() {
  console.log('🎨 Updating theme colors to Cardano branding...\n');

  const patterns = [
    'frontend/app/**/*.{tsx,ts}',
    'frontend/components/**/*.{tsx,ts}',
  ];

  let totalUpdated = 0;

  for (const pattern of patterns) {
    const files = await glob(pattern, {
      ignore: ['**/node_modules/**', '**/dist/**', '**/.next/**'],
    });

    for (const file of files) {
      const updated = await updateFile(file);
      if (updated) totalUpdated++;
    }
  }

  console.log(`\n✨ Complete! Updated ${totalUpdated} files.`);
}

main().catch(console.error);
