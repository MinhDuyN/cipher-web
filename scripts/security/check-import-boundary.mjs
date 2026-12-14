import fs from 'node:fs';
import path from 'node:path';
import { resolveConfig } from 'vite';
import {
  AUTHORITATIVE_ENTRY_POINT_REGISTRY,
  PLAYER_ALLOWED_MODULES,
  validateBuildEntryPoints,
} from '../../src/security/importBoundaryAnalyzer.ts';

const repoRoot = process.cwd();
const srcRoot = path.join(repoRoot, 'src');

function collectSourceFiles(dir, out) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === '__tests__') continue;
      collectSourceFiles(full, out);
    } else if (/\.(ts|tsx|mts|js|jsx)$/.test(entry.name)) {
      const rel = path.relative(repoRoot, full).replace(/\\/g, '/');
      out.push(rel);
    }
  }
}

const IGNORED_WORKSPACE_DIRS = new Set(['.git', 'node_modules', 'dist']);

function collectWorkspaceHtmlFiles(dir, out) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (IGNORED_WORKSPACE_DIRS.has(entry.name)) continue;
      collectWorkspaceHtmlFiles(full, out);
    } else if (/\.html$/i.test(entry.name)) {
      const rel = path.relative(repoRoot, full).replace(/\\/g, '/');
      out.push(rel);
    }
  }
}

function normalizeRollupInputValue(rawVal) {
  if (typeof rawVal !== 'string') return rawVal;
  if (path.isAbsolute(rawVal)) {
    const rel = path.relative(repoRoot, rawVal);
    if (!rel.startsWith('..') && !path.isAbsolute(rel)) {
      return rel.replace(/\\/g, '/');
    }
  }
  return rawVal;
}

function normalizeRollupInput(input) {
  if (input === undefined || input === null) return undefined;
  if (typeof input === 'string') return normalizeRollupInputValue(input);
  if (Array.isArray(input)) return input.map(normalizeRollupInputValue);
  if (typeof input === 'object') {
    const out = {};
    for (const [k, v] of Object.entries(input)) {
      out[k] = normalizeRollupInputValue(v);
    }
    return out;
  }
  return input;
}

const pkgJson = JSON.parse(
  fs.readFileSync(path.join(repoRoot, 'package.json'), 'utf8'),
);
const declaredRuntimeDependencies = Object.keys(pkgJson.dependencies ?? {});
const knownDevDependencies = Object.keys(pkgJson.devDependencies ?? {});

const resolvedVite = await resolveConfig(
  { configFile: path.join(repoRoot, 'vite.config.ts') },
  'build',
  'production',
);

const relViteRoot = path
  .relative(repoRoot, resolvedVite.root)
  .replace(/\\/g, '/');

const viteConfig = {
  root: relViteRoot,
  buildLib: Boolean(resolvedVite.build?.lib),
  buildSsr: resolvedVite.build?.ssr ?? false,
  rollupInput: normalizeRollupInput(resolvedVite.build?.rollupOptions?.input),
};

const srcFileList = [];
collectSourceFiles(srcRoot, srcFileList);
const sourceFiles = new Map();
for (const relFile of srcFileList) {
  sourceFiles.set(relFile, fs.readFileSync(path.join(repoRoot, relFile), 'utf8'));
}

const htmlFileList = [];
collectWorkspaceHtmlFiles(repoRoot, htmlFileList);
const htmlFiles = new Map();
for (const relHtml of htmlFileList) {
  htmlFiles.set(relHtml, fs.readFileSync(path.join(repoRoot, relHtml), 'utf8'));
}

const report = validateBuildEntryPoints({
  htmlFiles,
  sourceFiles,
  viteConfig,
  registry: AUTHORITATIVE_ENTRY_POINT_REGISTRY,
  boundaryOptions: {
    declaredRuntimeDependencies,
    knownDevDependencies,
  },
});

if (!report.passed) {
  console.error(
    `[SECURITY:IMPORTS] FAILED — ${report.violations.length} build entry / Player module boundary violation(s):`,
  );
  for (const v of report.violations) {
    console.error(`  - [${v.violationType}] ${v.message}`);
    console.error(`    Source file: ${v.sourceFile}`);
    console.error(`    Imported module: ${v.importedModule}`);
    if (v.symbol) {
      console.error(`    Symbol: ${v.symbol}`);
    }
    console.error(`    Chain: ${v.chain.join(' -> ')}`);
  }
  process.exit(1);
}

console.log(
  `[SECURITY:IMPORTS] PASS — HTML inputs [${report.configuredHtmlInputs.join(', ')}] -> Player entries [${report.discoveredPlayerEntries.join(', ')}] (Owner entries: [${report.discoveredOwnerEntries.join(', ') || 'none'}]); ${report.playerBoundaryReport.scannedFileCount}/${PLAYER_ALLOWED_MODULES.size} allowlisted Player modules & ${declaredRuntimeDependencies.length} declared runtime packages verified; 0 violations.`,
);
