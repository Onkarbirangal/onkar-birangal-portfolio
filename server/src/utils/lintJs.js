import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import esbuild from 'esbuild';

const __dir = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dir, '../../..');

function collectFiles(dir, results = []) {
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name === 'dist' || entry.name.startsWith('.')) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) collectFiles(full, results);
    else if (entry.name.endsWith('.js') || entry.name.endsWith('.jsx')) results.push(full);
  }
  return results;
}

const files = [
  path.join(ROOT, 'server.js'),
  path.join(ROOT, 'client', 'vite.config.js'),
  ...collectFiles(path.join(ROOT, 'server', 'src')),
  ...collectFiles(path.join(ROOT, 'server', 'api')),
  ...collectFiles(path.join(ROOT, 'client', 'src')),
].filter((file) => fs.existsSync(file));

let errorCount = 0;

function findLeftoverTs(dir, found = []) {
  if (!fs.existsSync(dir)) return found;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name === 'dist' || entry.name.startsWith('.')) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) findLeftoverTs(full, found);
    else if (entry.name.endsWith('.ts') || entry.name.endsWith('.tsx')) found.push(full);
  }
  return found;
}

const leftoverTs = findLeftoverTs(ROOT);
if (leftoverTs.length > 0) {
  console.error('[Lint] Unexpected TypeScript files remain:', leftoverTs.map((f) => path.relative(ROOT, f)));
  errorCount += leftoverTs.length;
}

const IMPORT_RE = /^\s*(?:import|export)\s+(?:[^'"]*?\s+from\s+)?['"](\.\.?\/[^'"]+)['"]/gm;

for (const file of files) {
  const code = fs.readFileSync(file, 'utf8');
  const loader = file.endsWith('.jsx') ? 'jsx' : 'js';
  try {
    esbuild.transformSync(code, {
      loader,
      format: 'esm',
      target: 'esnext',
      sourcefile: path.relative(ROOT, file),
    });
  } catch (err) {
    console.error(`[Lint] Syntax error in ${path.relative(ROOT, file)}:`, err.message);
    errorCount++;
  }

  const dir = path.dirname(file);
  let match;
  IMPORT_RE.lastIndex = 0;
  while ((match = IMPORT_RE.exec(code)) !== null) {
    const spec = match[1];
    if (
      spec.endsWith('.css') ||
      spec.endsWith('.svg') ||
      spec.endsWith('.png') ||
      spec.endsWith('.jpg') ||
      spec.endsWith('.json')
    ) {
      const assetPath = path.resolve(dir, spec);
      if (!fs.existsSync(assetPath)) {
        console.error(`[Lint] Missing asset import "${spec}" in ${path.relative(ROOT, file)}`);
        errorCount++;
      }
      continue;
    }
    const base = path.resolve(dir, spec);
    const candidates = [
      base,
      `${base}.js`,
      `${base}.jsx`,
      path.join(base, 'index.js'),
      path.join(base, 'index.jsx'),
    ];
    if (!candidates.some((c) => fs.existsSync(c) && fs.statSync(c).isFile())) {
      console.error(`[Lint] Unresolved relative import "${spec}" in ${path.relative(ROOT, file)}`);
      errorCount++;
    }
  }
}

if (errorCount > 0) {
  console.error(`[Lint] Failed with ${errorCount} issue(s).`);
  process.exit(1);
}

console.log(`[Lint] Passed: ${files.length} JavaScript/JSX files validated with zero errors and zero TypeScript files.`);
