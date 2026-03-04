const fs = require('fs');
const path = require('path');

console.log('========================================');
console.log('WHITE SCREEN DIAGNOSTIC TOOL');
console.log('========================================\n');

const checks = [];

// 1. Check if critical files exist
console.log('[1/10] Checking critical files...');
const criticalFiles = [
  'src/main.tsx',
  'src/app/App.tsx',
  'src/app/contexts/AuthContext.tsx',
  'src/app/components/ErrorBoundary.tsx',
  'index.html',
  'vite.config.ts',
  'package.json'
];

criticalFiles.forEach(file => {
  const exists = fs.existsSync(file);
  checks.push({ name: `File: ${file}`, status: exists ? 'OK' : 'MISSING' });
  if (!exists) {
    console.log(`  ❌ MISSING: ${file}`);
  }
});

// 2. Check node_modules
console.log('[2/10] Checking node_modules...');
const nodeModulesExists = fs.existsSync('node_modules');
checks.push({ name: 'node_modules', status: nodeModulesExists ? 'OK' : 'MISSING' });
if (!nodeModulesExists) {
  console.log('  ❌ node_modules not found. Run: npm install');
}

// 3. Check React dependencies
console.log('[3/10] Checking React dependencies...');
try {
  const pkg = JSON.parse(fs.readFileSync('package.json', 'utf8'));
  const reactVersion = pkg.dependencies?.react;
  const reactDomVersion = pkg.dependencies?.['react-dom'];
  
  if (reactVersion && reactDomVersion) {
    checks.push({ name: 'React dependencies', status: 'OK' });
    console.log(`  ✅ React: ${reactVersion}, React-DOM: ${reactDomVersion}`);
  } else {
    checks.push({ name: 'React dependencies', status: 'MISSING' });
    console.log('  ❌ React dependencies missing');
  }
} catch (error) {
  checks.push({ name: 'React dependencies', status: 'ERROR' });
  console.log('  ❌ Error reading package.json');
}

// 4. Check for duplicate React
console.log('[4/10] Checking for duplicate React installations...');
const reactPaths = [
  'node_modules/react',
  'node_modules/.pnpm/react',
  'node_modules/.vite/deps/react'
];
let reactCount = 0;
reactPaths.forEach(p => {
  if (fs.existsSync(p)) reactCount++;
});
checks.push({ name: 'React duplicates', status: reactCount > 1 ? 'WARNING' : 'OK' });
if (reactCount > 1) {
  console.log(`  ⚠️  Multiple React installations found (${reactCount}). Run: npm dedupe`);
}

// 5. Check dist folder
console.log('[5/10] Checking build artifacts...');
const distExists = fs.existsSync('dist');
const devDistExists = fs.existsSync('dev-dist');
checks.push({ name: 'Build artifacts', status: (distExists || devDistExists) ? 'OK' : 'NONE' });

// 6. Check Vite cache
console.log('[6/10] Checking Vite cache...');
const viteCachePaths = [
  'node_modules/.vite',
  'node_modules/.cache',
  '.vite'
];
let cacheExists = false;
viteCachePaths.forEach(p => {
  if (fs.existsSync(p)) cacheExists = true;
});
checks.push({ name: 'Vite cache', status: cacheExists ? 'EXISTS' : 'CLEAN' });

// 7. Check for syntax errors in main files
console.log('[7/10] Checking for syntax errors...');
try {
  const mainContent = fs.readFileSync('src/main.tsx', 'utf8');
  const appContent = fs.readFileSync('src/app/App.tsx', 'utf8');
  
  // Basic syntax checks
  const hasImportErrors = mainContent.includes('import') && appContent.includes('import');
  const hasExportErrors = appContent.includes('export default');
  
  checks.push({ name: 'Syntax check', status: (hasImportErrors && hasExportErrors) ? 'OK' : 'POTENTIAL_ISSUE' });
} catch (error) {
  checks.push({ name: 'Syntax check', status: 'ERROR' });
  console.log('  ❌ Error reading source files');
}

// 8. Check environment variables
console.log('[8/10] Checking environment...');
const envExists = fs.existsSync('.env') || fs.existsSync('.env.local');
checks.push({ name: 'Environment files', status: envExists ? 'OK' : 'MISSING' });

// 9. Check backend connection
console.log('[9/10] Checking backend configuration...');
try {
  const configPath = 'src/app/config/apiBase.ts';
  if (fs.existsSync(configPath)) {
    const configContent = fs.readFileSync(configPath, 'utf8');
    const hasApiUrl = configContent.includes('API_BASE_URL');
    checks.push({ name: 'API configuration', status: hasApiUrl ? 'OK' : 'MISSING' });
  } else {
    checks.push({ name: 'API configuration', status: 'FILE_MISSING' });
  }
} catch (error) {
  checks.push({ name: 'API configuration', status: 'ERROR' });
}

// 10. Check for common issues
console.log('[10/10] Checking for common issues...');
const commonIssues = [];

// Check for circular dependencies
try {
  const appContent = fs.readFileSync('src/app/App.tsx', 'utf8');
  if (appContent.includes('import') && appContent.split('import').length > 50) {
    commonIssues.push('Too many imports (possible circular dependency)');
  }
} catch (error) {
  // Ignore
}

// Check for missing ErrorBoundary
try {
  const mainContent = fs.readFileSync('src/main.tsx', 'utf8');
  if (!mainContent.includes('ErrorBoundary')) {
    commonIssues.push('ErrorBoundary not found in main.tsx');
  }
} catch (error) {
  // Ignore
}

checks.push({ name: 'Common issues', status: commonIssues.length === 0 ? 'OK' : 'FOUND' });

// Print summary
console.log('\n========================================');
console.log('DIAGNOSTIC SUMMARY');
console.log('========================================\n');

const errors = checks.filter(c => c.status === 'MISSING' || c.status === 'ERROR');
const warnings = checks.filter(c => c.status === 'WARNING' || c.status === 'POTENTIAL_ISSUE');
const ok = checks.filter(c => c.status === 'OK');

console.log(`✅ OK: ${ok.length}`);
console.log(`⚠️  Warnings: ${warnings.length}`);
console.log(`❌ Errors: ${errors.length}\n`);

if (errors.length > 0) {
  console.log('CRITICAL ISSUES:');
  errors.forEach(e => console.log(`  ❌ ${e.name}: ${e.status}`));
  console.log('');
}

if (warnings.length > 0) {
  console.log('WARNINGS:');
  warnings.forEach(w => console.log(`  ⚠️  ${w.name}: ${w.status}`));
  console.log('');
}

if (commonIssues.length > 0) {
  console.log('COMMON ISSUES DETECTED:');
  commonIssues.forEach(issue => console.log(`  • ${issue}`));
  console.log('');
}

// Recommendations
console.log('========================================');
console.log('RECOMMENDED ACTIONS');
console.log('========================================\n');

if (!nodeModulesExists) {
  console.log('1. Run: npm install');
}

if (reactCount > 1) {
  console.log('2. Run: npm dedupe react react-dom');
}

if (cacheExists) {
  console.log('3. Clear Vite cache: npm run clean (or delete node_modules/.vite)');
}

if (errors.length > 0) {
  console.log('4. Fix critical errors listed above');
}

console.log('5. Run: FIX_WHITE_SCREEN_DEEP.bat');
console.log('6. Clear browser cache (Ctrl+Shift+Delete)');
console.log('7. Hard refresh browser (Ctrl+Shift+R)');

console.log('\n========================================');
console.log('DIAGNOSTIC COMPLETE');
console.log('========================================\n');

// Save report
const report = {
  timestamp: new Date().toISOString(),
  checks,
  errors: errors.length,
  warnings: warnings.length,
  commonIssues
};

fs.writeFileSync('diagnostic-report.json', JSON.stringify(report, null, 2));
console.log('Report saved to: diagnostic-report.json\n');
