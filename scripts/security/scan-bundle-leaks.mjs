import fs from 'node:fs';
import path from 'node:path';
import { verifyProductionBuildArtifacts } from '../../src/security/bundleLeakAnalyzer.ts';
import { AUTHORITATIVE_ENTRY_POINT_REGISTRY } from '../../src/security/importBoundaryAnalyzer.ts';

const repoRoot = process.cwd();
const distRoot = path.join(repoRoot, 'dist');

if (!fs.existsSync(distRoot)) {
  console.error(
    '[SECURITY:BUNDLE] FAILED — dist/ directory does not exist. Run "pnpm run build" first.',
  );
  process.exit(1);
}

const SCANNABLE_EXTENSIONS = new Set([
  '.js',
  '.mjs',
  '.cjs',
  '.css',
  '.html',
  '.json',
  '.map',
  '.txt',
]);

function collectArtifacts(dir, out) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      collectArtifacts(full, out);
    } else {
      const ext = path.extname(entry.name).toLowerCase();
      if (SCANNABLE_EXTENSIONS.has(ext) || entry.name === '_headers') {
        out.push({
          filePath: path.relative(repoRoot, full).replace(/\\/g, '/'),
          content: fs.readFileSync(full, 'utf8'),
        });
      }
    }
  }
}

const artifacts = [];
collectArtifacts(distRoot, artifacts);

if (artifacts.length === 0) {
  console.error('[SECURITY:BUNDLE] FAILED — No built artifacts found in dist/.');
  process.exit(1);
}

const report = verifyProductionBuildArtifacts(
  artifacts,
  AUTHORITATIVE_ENTRY_POINT_REGISTRY,
  'dist',
);

if (!report.passed) {
  console.error(
    `[SECURITY:BUNDLE] FAILED — ${report.entryViolations.length} entry/artifact violation(s) and ${report.leakReport.findings.length} leak finding(s):`,
  );
  for (const v of report.entryViolations) {
    console.error(`  - [${v.violationType}] ${v.filePath}: ${v.message}`);
  }
  for (const finding of report.leakReport.findings) {
    console.error(
      `  - [${finding.category}] ${finding.ruleId} in ${finding.filePath}: ${finding.matchPreview}`,
    );
    console.error(`    ${finding.description}`);
  }
  process.exit(1);
}

console.log(
  `[SECURITY:BUNDLE] PASS — ${report.playerArtifacts.length} Player artifact(s) [${report.playerArtifacts.join(', ')}] & ${report.ownerArtifacts.length} Owner artifact(s) verified against registered HTML entries; 0 orphan chunks, 0 Owner-only or secret leaks detected.`,
);
