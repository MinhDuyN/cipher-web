import { describe, expect, it } from 'vitest';
import {
  scanBundleArtifacts,
  verifyProductionBuildArtifacts,
} from '@/security/bundleLeakAnalyzer';
import type { EntryPointRegistry } from '@/security/importBoundaryAnalyzer';

describe('A6.2 — Production Bundle Leak Scanner', () => {
  it('1. passes a clean bundle containing harmless public Cipher content', () => {
    const report = scanBundleArtifacts([
      {
        filePath: 'dist/index.html',
        content: '<!doctype html><title>Cipher — Nền tảng Điều tra Trinh thám</title>',
      },
      {
        filePath: 'dist/assets/index-abc123.js',
        content:
          'const c={code:"CASE_001",title:"NGƯỜI ĐƯỢC MỞ CỬA",subtitle:"THE UNLOCKED DOOR",status:"preview",evidence:"EV001"};',
      },
    ]);

    expect(report.passed).toBe(true);
    expect(report.scannedArtifactCount).toBe(2);
    expect(report.findings).toEqual([]);
  });

  it('2. fails when a bundle contains known Owner-only markers or Owner validator code', () => {
    const report = scanBundleArtifacts([
      {
        filePath: 'dist/assets/index-leaky.js',
        content:
          'const data={masterScriptMarkdown:"secret",expectedSuspectIds:["c1"],isCulprit:true}; function validateCaseVersionForPublish(){}',
      },
    ]);

    expect(report.passed).toBe(false);
    const ruleIds = report.findings.map((f) => f.ruleId);
    expect(ruleIds).toContain('OWNER_MASTER_SCRIPT_MARKER');
    expect(ruleIds).toContain('OWNER_ANSWER_KEY_MARKER');
    expect(ruleIds).toContain('OWNER_CHARACTER_SECRET_MARKER');
    expect(ruleIds).toContain('OWNER_PUBLICATION_VALIDATOR_LEAK');
  });

  it('3. fails when a bundle contains fake secrets and redacts secret previews', () => {
    // Assemble synthetic fixture tokens at runtime so static VCS secret scanners
    // (e.g. GitHub Push Protection) are not triggered by test source literals,
    // while keeping 100% identical runtime detection and redaction coverage.
    const fakeKey = ['sk', 'live', '000000000000000000000000'].join('_');
    const fakeJwt = [
      'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9',
      'eyJyb2xlIjoic2VydmljZV9yb2xlIn0',
      'signature1234567890',
    ].join('.');
    const fakePg = [
      'postgresql://fixture_user',
      'fixture_pass@db.example.invalid:5432/cipher',
    ].join(':');

    const report = scanBundleArtifacts([
      {
        filePath: 'dist/assets/index-secrets.js',
        content: `const a="${fakeKey}"; const b="${fakeJwt}"; const c="${fakePg}";`,
      },
    ]);

    expect(report.passed).toBe(false);
    expect(report.findings).toHaveLength(3);
    const ruleIds = report.findings.map((f) => f.ruleId);
    expect(ruleIds).toContain('SECRET_PROVIDER_API_KEY');
    expect(ruleIds).toContain('SECRET_EMBEDDED_JWT');
    expect(ruleIds).toContain('SECRET_POSTGRES_CREDENTIALS_URI');
    expect(
      report.findings.every(
        (f) =>
          f.matchPreview.includes('[REDACTED]') &&
          !f.matchPreview.includes('0000000000000000') &&
          !f.matchPreview.includes('fixture_pass'),
      ),
    ).toBe(true);
  });

  it('4. does not cause false positives on generic Player runtime identifiers', () => {
    const report = scanBundleArtifacts([
      {
        filePath: 'dist/assets/index-player.js',
        content:
          'function validateMissionSubmissionRequest(req){return req.clientRequestId && req.evidenceIds.length>0;} const status="LOCKED"; const label="Chứng cứ chưa mở khóa";',
      },
    ]);

    expect(report.passed).toBe(true);
    expect(report.findings).toEqual([]);
  });

  it('5. R7: verifies emitted dist/ HTML entries, attributes Player vs Owner chunks, and rejects unexpected HTML or orphan JS/worker chunks', () => {
    const cleanDist = verifyProductionBuildArtifacts([
      {
        filePath: 'dist/index.html',
        content:
          '<!doctype html><html><head><script type="module" crossorigin src="/assets/index-abc.js"></script><link rel="stylesheet" href="/assets/index-abc.css"></head><body><div id="root"></div></body></html>',
      },
      {
        filePath: 'dist/assets/index-abc.js',
        content: 'import "./chunk-ui.js"; console.log("CASE_001");',
      },
      {
        filePath: 'dist/assets/chunk-ui.js',
        content: 'export const ui = "Cipher";',
      },
      {
        filePath: 'dist/assets/index-abc.css',
        content: 'body{background:#0B0D10}',
      },
      {
        filePath: 'dist/_headers',
        content: '/*\n  X-Frame-Options: DENY\n',
      },
    ]);
    expect(cleanDist.passed).toBe(true);
    expect(cleanDist.ownerArtifacts).toEqual([]);
    expect(cleanDist.playerArtifacts).toHaveLength(5);

    // Rejects unexpected HTML & orphan worker chunk
    const leakyDist = verifyProductionBuildArtifacts([
      {
        filePath: 'dist/index.html',
        content:
          '<!doctype html><html><head><script type="module" src="/assets/index-abc.js"></script></head><body></body></html>',
      },
      {
        filePath: 'dist/secret-admin.html',
        content:
          '<!doctype html><html><head><script type="module" src="/assets/index-abc.js"></script></head><body></body></html>',
      },
      {
        filePath: 'dist/assets/index-abc.js',
        content: 'console.log("ok");',
      },
      {
        filePath: 'dist/assets/orphan.worker-999.js',
        content: 'self.onmessage = () => {};',
      },
    ]);
    expect(leakyDist.passed).toBe(false);
    expect(leakyDist.entryViolations.map((v) => v.violationType)).toEqual([
      'UNEXPECTED_DIST_HTML_ENTRY',
      'UNATTRIBUTED_DIST_JS_CHUNK',
    ]);

    // Future Owner entry attribution remains distinct from Player artifacts
    const futureRegistry: EntryPointRegistry = {
      htmlInputs: {
        'index.html': 'player',
        'owner.html': 'owner',
      },
      moduleEntries: {
        'src/main.tsx': {
          modulePath: 'src/main.tsx',
          audience: 'player',
          htmlDocuments: ['index.html'],
        },
        'src/features/admin/main.tsx': {
          modulePath: 'src/features/admin/main.tsx',
          audience: 'owner',
          htmlDocuments: ['owner.html'],
        },
      },
    };
    const dualDist = verifyProductionBuildArtifacts(
      [
        {
          filePath: 'dist/index.html',
          content:
            '<!doctype html><html><head><script type="module" src="/assets/player.js"></script></head><body></body></html>',
        },
        {
          filePath: 'dist/owner.html',
          content:
            '<!doctype html><html><head><script type="module" src="/assets/owner.js"></script></head><body></body></html>',
        },
        {
          filePath: 'dist/assets/player.js',
          content: 'console.log("player");',
        },
        {
          filePath: 'dist/assets/owner.js',
          content: 'console.log("owner");',
        },
      ],
      futureRegistry,
    );
    expect(dualDist.passed).toBe(true);
    expect(dualDist.playerArtifacts).toEqual(['dist/index.html', 'dist/assets/player.js']);
    expect(dualDist.ownerArtifacts).toEqual(['dist/owner.html', 'dist/assets/owner.js']);
  });
});
