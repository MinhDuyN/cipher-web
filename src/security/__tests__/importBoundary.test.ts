import { describe, expect, it } from 'vitest';
import * as ClassificationDomain from '@/types/domain/classification';
import * as OwnerDomain from '@/types/domain/owner';
import {
  AUTHORITATIVE_ENTRY_POINT_REGISTRY,
  PLAYER_ALLOWED_MODULES,
  analyzeProjectImportBoundary,
  classifyImportSpecifier,
  discoverHtmlEntryPoints,
  extractImportSpecifiers,
  extractNpmPackageName,
  parseModuleImports,
  resolveModuleSpecifier,
  validateBuildEntryPoints,
  type EntryPointRegistry,
} from '@/security/importBoundaryAnalyzer';

describe('A6.1 R4 — Strict Player Module Boundary (Deny by Default)', () => {
  describe('1. Dependency boundary enforcement', () => {
    it('allows legitimate allowlisted Player dependency graph and static CSS assets', () => {
      const sourceFiles = new Map<string, string>([
        [
          'src/main.tsx',
          `
import '@/index.css';
import { StrictMode } from 'react';
import { App } from '@/App';
export const boot = [StrictMode, App];
`,
        ],
        [
          'src/App.tsx',
          `
import type { PublicCharacterProfile } from '@/types/domain/character';
import type { DataClassification } from '@/types/domain/classification';
import { getValidatedAssetDeliveryUrl } from '@/validation/playerAssetValidator';
import { validateMissionSubmissionRequest } from '@/validation/playerDtoValidator';
export const App = () => ({ getValidatedAssetDeliveryUrl, validateMissionSubmissionRequest });
export type { PublicCharacterProfile, DataClassification };
`,
        ],
        [
          'src/types/domain/character.ts',
          `export interface PublicCharacterProfile { id: string; }`,
        ],
        [
          'src/types/domain/classification.ts',
          `export type DataClassification = 'PUBLIC' | 'USER_PRIVATE';`,
        ],
        [
          'src/validation/playerAssetValidator.ts',
          `export function getValidatedAssetDeliveryUrl() { return null; }`,
        ],
        [
          'src/validation/playerDtoValidator.ts',
          `export function validateMissionSubmissionRequest() { return { valid: true, issues: [] }; }`,
        ],
      ]);

      const report = analyzeProjectImportBoundary(['src/main.tsx'], sourceFiles);
      expect(report.passed).toBe(true);
      expect(report.violations).toEqual([]);
      expect(report.scannedFileCount).toBe(6);
    });

    it('blocks direct Owner module import via alias, relative path, and import type', () => {
      const sourceFiles = new Map<string, string>([
        [
          'src/main.tsx',
          `
import { projectPublishedPublicSnapshot } from '@/validation/ownerDtoProjection';
import { validateAssetRecord } from './validation/assetValidator';
import type { OwnerCharacterProfile } from '@/types/domain/ownerContracts';
export const leaked = [projectPublishedPublicSnapshot, validateAssetRecord];
export type LeakedType = OwnerCharacterProfile;
`,
        ],
        [
          'src/validation/ownerDtoProjection.ts',
          `export function projectPublishedPublicSnapshot() { return {}; }`,
        ],
        [
          'src/validation/assetValidator.ts',
          `export function validateAssetRecord() { return { valid: true, issues: [] }; }`,
        ],
        [
          'src/types/domain/ownerContracts.ts',
          `export interface OwnerCharacterProfile { isCulprit: boolean; }`,
        ],
      ]);

      const report = analyzeProjectImportBoundary(['src/main.tsx'], sourceFiles);
      expect(report.passed).toBe(false);
      expect(report.violations).toHaveLength(3);
      expect(report.violations.map((v) => v.violationType)).toEqual([
        'FORBIDDEN_MODULE_IMPORT',
        'FORBIDDEN_MODULE_IMPORT',
        'FORBIDDEN_MODULE_IMPORT',
      ]);
      expect(report.violations.map((v) => v.importedModule)).toEqual([
        'src/validation/ownerDtoProjection.ts',
        'src/validation/assetValidator.ts',
        'src/types/domain/ownerContracts.ts',
      ]);
    });

    it('blocks re-exports and static dynamic imports of Owner modules (direct & transitive)', () => {
      const sourceFiles = new Map<string, string>([
        [
          'src/main.tsx',
          `
import { App } from '@/App';
export * from '@/types/domain/owner';
export const loadLazy = () => import('@/validation/publicationValidator');
export const boot = App;
`,
        ],
        [
          'src/App.tsx',
          `export type { OwnerMasterScript } from '@/types/domain/ownerScript';`,
        ],
        ['src/types/domain/owner.ts', `export const x = 1;`],
        ['src/validation/publicationValidator.ts', `export const y = 2;`],
        ['src/types/domain/ownerScript.ts', `export interface OwnerMasterScript { id: string; }`],
      ]);

      const report = analyzeProjectImportBoundary(['src/main.tsx'], sourceFiles);
      expect(report.passed).toBe(false);
      const moduleViolations = report.violations.filter(
        (v) => v.violationType === 'FORBIDDEN_MODULE_IMPORT',
      );
      expect(moduleViolations.map((v) => v.importedModule)).toEqual([
        'src/types/domain/owner.ts',
        'src/validation/publicationValidator.ts',
        'src/types/domain/ownerScript.ts',
      ]);
      expect(moduleViolations[2]?.chain).toEqual([
        'src/main.tsx',
        'src/App.tsx',
        'src/types/domain/ownerScript.ts',
      ]);
      expect(
        report.violations.some(
          (v) =>
            v.violationType === 'FORBIDDEN_PROVIDER_EXPORT' &&
            v.sourceFile === 'src/App.tsx' &&
            v.symbol === 'OwnerMasterScript',
        ),
      ).toBe(true);
    });

    it('DENY BY DEFAULT: blocks any newly added module not explicitly in PLAYER_ALLOWED_MODULES', () => {
      const sourceFiles = new Map<string, string>([
        [
          'src/main.tsx',
          `
import { secretFeature } from '@/features/new-secret/SecretTool';
import { evaluator } from '@/services/answerEvaluator';
import type { NewRule } from '@/types/domain/newOwnerRule';
export const x = [secretFeature, evaluator];
export type R = NewRule;
`,
        ],
        ['src/features/new-secret/SecretTool.tsx', `export const secretFeature = () => null;`],
        ['src/services/answerEvaluator.ts', `export const evaluator = () => true;`],
        ['src/types/domain/newOwnerRule.ts', `export interface NewRule { id: string; }`],
      ]);

      const report = analyzeProjectImportBoundary(['src/main.tsx'], sourceFiles);
      expect(report.passed).toBe(false);
      expect(report.violations).toHaveLength(3);
      expect(
        report.violations.every((v) => v.violationType === 'UNAPPROVED_MODULE_IMPORT'),
      ).toBe(true);
      expect(report.violations.map((v) => v.importedModule)).toEqual([
        'src/features/new-secret/SecretTool.tsx',
        'src/services/answerEvaluator.ts',
        'src/types/domain/newOwnerRule.ts',
      ]);
    });

    it('fails closed on unresolved local/alias specifiers and computed dynamic import(expr)', () => {
      const sourceFiles = new Map<string, string>([
        [
          'src/main.tsx',
          `
import { missing } from '@/does/not/exist';
const target = '@/types/domain/owner';
export const loadComputed = () => import(target);
export const loadTemplate = (name: string) => import(\`./features/\${name}\`);
export const ref = missing;
`,
        ],
      ]);

      const report = analyzeProjectImportBoundary(['src/main.tsx'], sourceFiles);
      expect(report.passed).toBe(false);
      expect(report.violations.map((v) => v.violationType)).toEqual([
        'COMPUTED_DYNAMIC_IMPORT',
        'COMPUTED_DYNAMIC_IMPORT',
        'UNRESOLVED_MODULE_SPECIFIER',
      ]);
    });

    it('handles cyclic dependencies safely for both clean allowlisted cycles and leaky cycles', () => {
      const customAllowlist = new Set(['src/main.tsx', 'src/a.ts', 'src/b.ts']);

      const cleanCycle = new Map<string, string>([
        ['src/main.tsx', `import { a } from './a'; export const x = a;`],
        ['src/a.ts', `import { b } from './b'; export const a = () => b();`],
        ['src/b.ts', `import { a } from './a'; export const b = () => a();`],
      ]);
      const cleanReport = analyzeProjectImportBoundary(['src/main.tsx'], cleanCycle, {
        allowedModules: customAllowlist,
      });
      expect(cleanReport.passed).toBe(true);
      expect(cleanReport.scannedFileCount).toBe(3);

      const leakyCycle = new Map<string, string>([
        ['src/main.tsx', `import { a } from './a'; export const x = a;`],
        ['src/a.ts', `import { b } from './b'; export const a = () => b();`],
        [
          'src/b.ts',
          `import { a } from './a'; import { AdminApp } from '@/features/admin/AdminApp'; export const b = () => [a, AdminApp];`,
        ],
        ['src/features/admin/AdminApp.tsx', `export const AdminApp = () => null;`],
      ]);
      const leakyReport = analyzeProjectImportBoundary(['src/main.tsx'], leakyCycle, {
        allowedModules: customAllowlist,
      });
      expect(leakyReport.passed).toBe(false);
      expect(leakyReport.violations[0]).toMatchObject({
        violationType: 'FORBIDDEN_MODULE_IMPORT',
        sourceFile: 'src/b.ts',
        importedModule: 'src/features/admin/AdminApp.tsx',
        chain: [
          'src/main.tsx',
          'src/a.ts',
          'src/b.ts',
          'src/features/admin/AdminApp.tsx',
        ],
      });
    });
  });

  describe('2. All historical alias/closure/hoisting/container bypasses blocked at module boundary', () => {
    const ownerModuleStub = `
export const DATA_CLASSIFICATION_MATRIX = {};
export function projectPublishedPublicSnapshot() { return {}; }
`;

    const bypassPatterns: ReadonlyArray<[string, string]> = [
      [
        'namespace alias (const)',
        `import * as Owner from '@/types/domain/ownerContracts';
         const boundary = Owner;
         export const leaked = boundary.DATA_CLASSIFICATION_MATRIX;`,
      ],
      [
        'multi-level namespace alias (let + const)',
        `import * as Owner from '@/types/domain/ownerContracts';
         const first = Owner;
         let second = first;
         const third = second;
         export const leaked = third.DATA_CLASSIFICATION_MATRIX;`,
      ],
      [
        'var alias inside block used outside block',
        `import * as Owner from '@/types/domain/ownerContracts';
         function load() { if (true) { var boundary = Owner; } return boundary.DATA_CLASSIFICATION_MATRIX; }
         export const leaked = load;`,
      ],
      [
        'closure reading var before declaration (post-R3 audit finding)',
        `import * as Owner from '@/types/domain/ownerContracts';
         function f() { function g() { return alias.DATA_CLASSIFICATION_MATRIX; } var alias = Owner; return g; }
         export const leaked = f;`,
      ],
      [
        'function hoisting reading const after declaration',
        `import * as Owner from '@/types/domain/ownerContracts';
         function g() { return alias.DATA_CLASSIFICATION_MATRIX; }
         const alias = Owner;
         export const leaked = g;`,
      ],
      [
        'nested closure',
        `import * as Owner from '@/types/domain/ownerContracts';
         function outer() { const a = Owner; return () => () => a.DATA_CLASSIFICATION_MATRIX; }
         export const leaked = outer;`,
      ],
      [
        'destructuring',
        `import * as Owner from '@/types/domain/ownerContracts';
         const { DATA_CLASSIFICATION_MATRIX } = Owner;
         export const leaked = DATA_CLASSIFICATION_MATRIX;`,
      ],
      [
        'object property wrapping',
        `import * as Owner from '@/types/domain/ownerContracts';
         const box = { ref: Owner };
         export const leaked = box.ref.DATA_CLASSIFICATION_MATRIX;`,
      ],
      [
        'array/tuple wrapping',
        `import * as Owner from '@/types/domain/ownerContracts';
         const [alias] = [Owner];
         export const leaked = alias.DATA_CLASSIFICATION_MATRIX;`,
      ],
      [
        'function pass-through',
        `import * as Owner from '@/types/domain/ownerContracts';
         const id = <T,>(v: T) => v;
         export const leaked = id(Owner).DATA_CLASSIFICATION_MATRIX;`,
      ],
      [
        'shadowing on forbidden module still blocked at import edge',
        `import * as Owner from '@/types/domain/ownerContracts';
         function test(Owner: object) { return Owner; }
         export const ref = test;`,
      ],
    ];

    it.each(bypassPatterns)('blocks %s at module boundary', (_label, code) => {
      const sourceFiles = new Map<string, string>([
        ['src/main.tsx', code],
        ['src/types/domain/ownerContracts.ts', ownerModuleStub],
      ]);

      const report = analyzeProjectImportBoundary(['src/main.tsx'], sourceFiles);
      expect(report.passed).toBe(false);
      expect(report.violations[0]).toMatchObject({
        violationType: 'FORBIDDEN_MODULE_IMPORT',
        sourceFile: 'src/main.tsx',
        importedModule: 'src/types/domain/ownerContracts.ts',
        chain: ['src/main.tsx', 'src/types/domain/ownerContracts.ts'],
      });
    });

    it('produces zero false positives for shadowing/aliasing on legitimate Player-safe modules', () => {
      const sourceFiles = new Map<string, string>([
        [
          'src/main.tsx',
          `
import * as PlayerDto from '@/validation/playerDtoValidator';
const a = PlayerDto;
const box = { ref: a };
function shadow(PlayerDto: { ok: boolean }) { return PlayerDto.ok; }
export const safe = [box.ref.validateMissionSubmissionRequest, shadow];
`,
        ],
        [
          'src/validation/playerDtoValidator.ts',
          `export function validateMissionSubmissionRequest() { return { valid: true, issues: [] }; }`,
        ],
      ]);

      const report = analyzeProjectImportBoundary(['src/main.tsx'], sourceFiles);
      expect(report.passed).toBe(true);
      expect(report.violations).toEqual([]);
    });
  });

  describe('3. Module export policy (Provider Export Invariant & classification.ts isolation)', () => {
    it('blocks an Owner-only symbol declared directly inside an allowlisted Player module', () => {
      const sourceFiles = new Map<string, string>([
        [
          'src/main.tsx',
          `import * as Classification from '@/types/domain/classification'; export const x = Classification;`,
        ],
        [
          'src/types/domain/classification.ts',
          `export type DataClassification = 'PUBLIC'; export const DATA_CLASSIFICATION_MATRIX = {};`,
        ],
      ]);

      const report = analyzeProjectImportBoundary(['src/main.tsx'], sourceFiles);
      expect(report.passed).toBe(false);
      expect(report.violations).toHaveLength(1);
      expect(report.violations[0]).toMatchObject({
        violationType: 'FORBIDDEN_PROVIDER_EXPORT',
        sourceFile: 'src/types/domain/classification.ts',
        importedModule: 'src/types/domain/classification.ts',
        symbol: 'DATA_CLASSIFICATION_MATRIX',
        chain: ['src/main.tsx', 'src/types/domain/classification.ts'],
      });
    });

    it('blocks an Owner-only symbol re-exported from an allowlisted Player module', () => {
      const sourceFiles = new Map<string, string>([
        [
          'src/main.tsx',
          `import { App } from '@/App'; export const boot = App;`,
        ],
        [
          'src/App.tsx',
          `export const App = () => null; export type { OwnerCharacterProfile } from '@/types/domain/character';`,
        ],
        [
          'src/types/domain/character.ts',
          `export interface PublicCharacterProfile { id: string; }`,
        ],
      ]);

      const report = analyzeProjectImportBoundary(['src/main.tsx'], sourceFiles);
      expect(report.passed).toBe(false);
      expect(report.violations[0]).toMatchObject({
        violationType: 'FORBIDDEN_PROVIDER_EXPORT',
        sourceFile: 'src/App.tsx',
        symbol: 'OwnerCharacterProfile',
      });
    });

    it('verifies actual repository classification.ts no longer exports DATA_CLASSIFICATION_MATRIX (moved to owner barrel)', () => {
      expect('DATA_CLASSIFICATION_MATRIX' in ClassificationDomain).toBe(false);
      expect(OwnerDomain.DATA_CLASSIFICATION_MATRIX).toBeDefined();
      expect(OwnerDomain.DATA_CLASSIFICATION_MATRIX.OWNER_ONLY.allowedInFrontendBundle).toBe(
        false,
      );
      expect(PLAYER_ALLOWED_MODULES.has('src/types/domain/classification.ts')).toBe(true);
      expect(PLAYER_ALLOWED_MODULES.has('src/types/domain/ownerContracts.ts')).toBe(false);
      expect(PLAYER_ALLOWED_MODULES.has('src/types/domain/owner.ts')).toBe(false);
    });
  });

  describe('4. AST correctness (comments, string literals, syntax variants)', () => {
    it('does NOT hide real imports after string literals containing "//" or "/* ... */"', () => {
      const code = `
const note = "literal // marker"; import type {
  OwnerCharacterProfile
} from "@/types/domain/ownerContracts";
const block = "/* fake comment";
import { projectPublishedPublicSnapshot } from "@/validation/ownerDtoProjection";
const end = "*/";
`;
      const specs = extractImportSpecifiers(code, 'src/main.tsx');
      expect(specs).toContain('@/types/domain/ownerContracts');
      expect(specs).toContain('@/validation/ownerDtoProjection');

      const sourceFiles = new Map<string, string>([
        ['src/main.tsx', code],
        ['src/types/domain/ownerContracts.ts', `export interface OwnerCharacterProfile { id: string; }`],
        ['src/validation/ownerDtoProjection.ts', `export function projectPublishedPublicSnapshot() { return {}; }`],
      ]);
      const report = analyzeProjectImportBoundary(['src/main.tsx'], sourceFiles);
      expect(report.passed).toBe(false);
      expect(report.violations).toHaveLength(2);
    });

    it('ignores fake imports inside line comments, block comments, and template literals', () => {
      const sourceFiles = new Map<string, string>([
        [
          'src/main.tsx',
          `
// import { OwnerMasterScript } from '@/types/domain/owner';
/*
 * import * as Owner from '@/validation/ownerDtoProjection';
 * export * from '@/validation/publicationValidator';
 */
const example = \`import { secret } from '@/types/domain/owner';\`;
import type { PublicCharacterProfile } from '@/types/domain/character';
export const doc = example;
export type Safe = PublicCharacterProfile;
`,
        ],
        [
          'src/types/domain/character.ts',
          `export interface PublicCharacterProfile { id: string; }`,
        ],
      ]);

      const report = analyzeProjectImportBoundary(['src/main.tsx'], sourceFiles);
      expect(report.passed).toBe(true);
      expect(report.violations).toEqual([]);
    });

    it('extracts multiline, default, named, aliased, side-effect, re-export, and static dynamic imports', () => {
      const code = `
        import './polyfill';
        import DefaultThing, {
          alpha as a1,
          type beta as b1,
        } from '@/shared/utils';
        export type { Gamma } from '../types/gamma';
        export const lazy = () => import('@/pages/HomePage');
      `;
      const parsed = parseModuleImports(code, 'src/pages/Test.tsx');
      expect(parsed.edges).toHaveLength(4);
      expect(parsed.edges[0]?.kind).toBe('side_effect_import');
      expect(parsed.edges[1]?.importedSymbols).toEqual([
        { exportedName: 'default', localName: 'DefaultThing', isTypeOnly: false },
        { exportedName: 'alpha', localName: 'a1', isTypeOnly: false },
        { exportedName: 'beta', localName: 'b1', isTypeOnly: true },
      ]);
      expect(parsed.edges[2]?.kind).toBe('export_from');
      expect(parsed.edges[3]?.kind).toBe('dynamic_import');

      const known = new Set(['src/shared/utils.ts', 'src/types/domain/index.ts']);
      expect(resolveModuleSpecifier('src/pages/Test.tsx', '@/shared/utils', known)).toBe(
        'src/shared/utils.ts',
      );
      expect(resolveModuleSpecifier('src/pages/Test.tsx', '@/types/domain', known)).toBe(
        'src/types/domain/index.ts',
      );
      expect(resolveModuleSpecifier('src/pages/Test.tsx', 'react', known)).toBeNull();
    });
  });

  describe('5. R5 — Root-Relative, baseUrl & Path Normalization Hardening', () => {
    const ownerStub = `export interface OwnerMasterScript { id: string; }\nexport interface OwnerScript { id: string; }\nexport const OwnerMasterScript = {};`;

    it('A. blocks direct and transitive root-relative /src/... imports of Owner modules (named, namespace, type, re-export, dynamic)', () => {
      const directVariants: ReadonlyArray<[string, string]> = [
        [
          'named import (exact audit bypass)',
          `import { OwnerMasterScript } from '/src/types/domain/owner';\nexport const leaked = OwnerMasterScript;`,
        ],
        [
          'namespace import',
          `import * as Owner from '/src/types/domain/owner';\nexport const leaked = Owner;`,
        ],
        [
          'import type',
          `import type { OwnerScript } from '/src/types/domain/owner';\nexport type L = OwnerScript;`,
        ],
        [
          'export * re-export',
          `export * from '/src/types/domain/owner';`,
        ],
        [
          'static dynamic import',
          `export const owner = () => import('/src/types/domain/owner');`,
        ],
      ];

      for (const [_label, code] of directVariants) {
        const sourceFiles = new Map<string, string>([
          ['src/main.tsx', code],
          ['src/types/domain/owner.ts', ownerStub],
        ]);
        const report = analyzeProjectImportBoundary(['src/main.tsx'], sourceFiles);
        expect(report.passed).toBe(false);
        expect(report.violations[0]).toMatchObject({
          violationType: 'FORBIDDEN_MODULE_IMPORT',
          sourceFile: 'src/main.tsx',
          importedModule: 'src/types/domain/owner.ts',
          chain: ['src/main.tsx', 'src/types/domain/owner.ts'],
        });
      }

      // Transitive root-relative import through an allowlisted Player module
      const transitiveFiles = new Map<string, string>([
        ['src/main.tsx', `import { App } from '/src/App'; export const boot = App;`],
        ['src/App.tsx', `import { OwnerMasterScript } from '/src/types/domain/owner'; export const App = () => OwnerMasterScript;`],
        ['src/types/domain/owner.ts', ownerStub],
      ]);
      const transReport = analyzeProjectImportBoundary(['src/main.tsx'], transitiveFiles);
      expect(transReport.passed).toBe(false);
      expect(transReport.violations[0]).toMatchObject({
        violationType: 'FORBIDDEN_MODULE_IMPORT',
        sourceFile: 'src/App.tsx',
        importedModule: 'src/types/domain/owner.ts',
        chain: ['src/main.tsx', 'src/App.tsx', 'src/types/domain/owner.ts'],
      });
    });

    it('B. blocks root-relative import of unapproved module with UNAPPROVED_MODULE_IMPORT', () => {
      const sourceFiles = new Map<string, string>([
        ['src/main.tsx', `import x from '/src/unapprovedModule'; export const ref = x;`],
        ['src/unapprovedModule.ts', `export default 42;`],
      ]);

      const report = analyzeProjectImportBoundary(['src/main.tsx'], sourceFiles);
      expect(report.passed).toBe(false);
      expect(report.violations).toHaveLength(1);
      expect(report.violations[0]).toMatchObject({
        violationType: 'UNAPPROVED_MODULE_IMPORT',
        sourceFile: 'src/main.tsx',
        importedModule: 'src/unapprovedModule.ts',
        chain: ['src/main.tsx', 'src/unapprovedModule.ts'],
      });
    });

    it('C. allows legitimate root-relative import of an allowlisted Player-safe module and root-relative CSS inside src/', () => {
      const sourceFiles = new Map<string, string>([
        [
          'src/main.tsx',
          `
import '/src/index.css';
import { App } from '/src/App';
import type { PublicCharacterProfile } from '/src/types/domain/character.ts';
export const boot = App;
export type C = PublicCharacterProfile;
`,
        ],
        ['src/App.tsx', `export const App = () => null;`],
        ['src/types/domain/character.ts', `export interface PublicCharacterProfile { id: string; }`],
      ]);

      const report = analyzeProjectImportBoundary(['src/main.tsx'], sourceFiles);
      expect(report.passed).toBe(true);
      expect(report.violations).toEqual([]);
      expect(report.scannedFileCount).toBe(3);
    });

    it('D. fails closed on unresolved root-relative import with UNRESOLVED_MODULE_SPECIFIER', () => {
      const sourceFiles = new Map<string, string>([
        ['src/main.tsx', `import x from '/src/nonExistingModule'; export const ref = x;`],
      ]);

      const report = analyzeProjectImportBoundary(['src/main.tsx'], sourceFiles);
      expect(report.passed).toBe(false);
      expect(report.violations).toHaveLength(1);
      expect(report.violations[0]).toMatchObject({
        violationType: 'UNRESOLVED_MODULE_SPECIFIER',
        sourceFile: 'src/main.tsx',
        importedModule: '/src/nonExistingModule',
        chain: ['src/main.tsx', '/src/nonExistingModule'],
      });
    });

    it('E. handles path normalization (extensions, index, .., duplicate slashes, query/hash, baseUrl src/) and fails closed on traversal/out-of-src/backslashes/schemes', () => {
      // 1. Normalization of valid & Owner-targeting paths
      const normalizedOwnerCases = [
        `import x from '/src/types/domain/owner.ts'; export const r = x;`,
        `import x from '/src//types///domain/owner'; export const r = x;`,
        `import x from '/src/pages/../types/domain/owner'; export const r = x;`,
        `import x from '/src/types/domain/owner?raw'; export const r = x;`,
        `import x from '@/types/domain/owner.ts#section'; export const r = x;`,
        `import x from 'src/types/domain/owner'; export const r = x;`,
      ];

      for (const code of normalizedOwnerCases) {
        const files = new Map<string, string>([
          ['src/main.tsx', code],
          ['src/types/domain/owner.ts', ownerStub],
        ]);
        const report = analyzeProjectImportBoundary(['src/main.tsx'], files);
        expect(report.passed).toBe(false);
        expect(report.violations[0]?.violationType).toBe('FORBIDDEN_MODULE_IMPORT');
        expect(report.violations[0]?.importedModule).toBe('src/types/domain/owner.ts');
      }

      // 2. Index module resolution via root-relative path
      const indexFiles = new Map<string, string>([
        ['src/main.tsx', `import type { PublicCharacterProfile } from '/src/types/domain'; export type C = PublicCharacterProfile;`],
        ['src/types/domain/index.ts', `export interface PublicCharacterProfile { id: string; }`],
      ]);
      expect(analyzeProjectImportBoundary(['src/main.tsx'], indexFiles).passed).toBe(true);

      // 3. Fail-closed on traversal outside src/, outside root, backslashes, URL schemes, Vite /@fs/, and non-package repo paths
      const unsupportedCases = [
        '/src/../private/secret',
        '../../../etc/passwd',
        '/private/master-script',
        '/private/leak.css',
        'private/master-script',
        'scripts/security/check-import-boundary.mjs',
        '@\\types\\domain\\owner',
        '.\\types\\domain\\owner',
        '/@fs/D:/Cipher/src/types/domain/owner.ts',
        'file:///D:/Cipher/src/types/domain/owner.ts',
        'D:/Cipher/src/types/domain/owner.ts',
      ];

      for (const spec of unsupportedCases) {
        expect(classifyImportSpecifier('src/main.tsx', spec).kind).toBe('unsupported');
        const files = new Map<string, string>([
          ['src/main.tsx', `import x from ${JSON.stringify(spec)}; export const r = x;`],
        ]);
        const report = analyzeProjectImportBoundary(['src/main.tsx'], files);
        expect(report.passed).toBe(false);
        expect(report.violations[0]?.violationType).toBe('UNSUPPORTED_MODULE_SPECIFIER');
      }

      // 4. Verified external npm packages remain classified as external_package
      expect(classifyImportSpecifier('src/main.tsx', 'react').kind).toBe('external_package');
      expect(classifyImportSpecifier('src/main.tsx', 'react-dom/client').kind).toBe(
        'external_package',
      );
      expect(classifyImportSpecifier('src/main.tsx', 'lucide-react').kind).toBe(
        'external_package',
      );
    });
  });

  describe('6. R6 — Final Vite Dependency Boundary (glob, Worker, SharedWorker, ImportTypeNode, URL, CJS)', () => {
    const ownerStub = `export interface OwnerMasterScript { id: string; }\nexport const OwnerMasterScript = {};`;

    it('blocks import.meta.glob with Owner-only target, wildcard target, Player-safe target, eager/lazy variants, globEager, and bracket/computed access', () => {
      const globCases: ReadonlyArray<[string, string]> = [
        [
          'Owner-only target (lazy default)',
          `export const mods = import.meta.glob('./types/domain/owner.ts');`,
        ],
        [
          'wildcard target (lazy explicit)',
          `export const mods = import.meta.glob('./types/domain/*.ts', { eager: false });`,
        ],
        [
          'Player-safe target (eager: true)',
          `export const mods = import.meta.glob('./pages/HomePage.tsx', { eager: true });`,
        ],
        [
          'legacy import.meta.globEager',
          `export const mods = import.meta.globEager('./pages/*.tsx');`,
        ],
        [
          'bracket access import.meta["glob"]',
          `export const mods = import.meta['glob']('./pages/*.tsx');`,
        ],
        [
          'standalone reference without immediate call',
          `const loader = import.meta.glob;\nexport const mods = loader('./pages/*.tsx');`,
        ],
        [
          'computed import.meta[key]',
          `const k = 'glob';\nexport const mods = import.meta[k]('./pages/*.tsx');`,
        ],
      ];

      for (const [_label, code] of globCases) {
        const files = new Map<string, string>([['src/main.tsx', code]]);
        const report = analyzeProjectImportBoundary(['src/main.tsx'], files);
        expect(report.passed).toBe(false);
        expect(report.violations).toHaveLength(1);
        expect(report.violations[0]).toMatchObject({
          violationType: 'FORBIDDEN_VITE_GLOB_IMPORT',
          sourceFile: 'src/main.tsx',
        });
      }
    });

    it('blocks Worker and SharedWorker targeting Owner-only or unapproved modules', () => {
      const ownerTargetCases: ReadonlyArray<[string, string, string]> = [
        [
          'Worker relative Owner target',
          `export const w = new Worker(new URL('./types/domain/owner.ts', import.meta.url), { type: 'module' });`,
          'src/types/domain/owner.ts',
        ],
        [
          'Worker root-relative Owner target',
          `export const w = new Worker(new URL('/src/types/domain/owner.ts', import.meta.url));`,
          'src/types/domain/owner.ts',
        ],
        [
          'SharedWorker relative Owner target',
          `export const w = new SharedWorker(new URL('./types/domain/owner.ts', import.meta.url));`,
          'src/types/domain/owner.ts',
        ],
        [
          'SharedWorker alias Owner target',
          `export const w = new SharedWorker(new URL('@/types/domain/owner.ts', import.meta.url));`,
          'src/types/domain/owner.ts',
        ],
      ];

      for (const [_label, code, expectedTarget] of ownerTargetCases) {
        const files = new Map<string, string>([
          ['src/main.tsx', code],
          ['src/types/domain/owner.ts', ownerStub],
        ]);
        const report = analyzeProjectImportBoundary(['src/main.tsx'], files);
        expect(report.passed).toBe(false);
        expect(report.violations[0]).toMatchObject({
          violationType: 'FORBIDDEN_MODULE_IMPORT',
          sourceFile: 'src/main.tsx',
          importedModule: expectedTarget,
          chain: ['src/main.tsx', expectedTarget],
        });
      }

      const unapprovedCases: ReadonlyArray<[string, string]> = [
        [
          'Worker unapproved module',
          `export const w = new Worker(new URL('./workers/unapprovedWorker.ts', import.meta.url));`,
        ],
        [
          'SharedWorker unapproved module',
          `export const w = new SharedWorker(new URL('/src/workers/unapprovedWorker.ts', import.meta.url));`,
        ],
      ];

      for (const [_label, code] of unapprovedCases) {
        const files = new Map<string, string>([
          ['src/main.tsx', code],
          ['src/workers/unapprovedWorker.ts', `self.postMessage('hi');`],
        ]);
        const report = analyzeProjectImportBoundary(['src/main.tsx'], files);
        expect(report.passed).toBe(false);
        expect(report.violations[0]).toMatchObject({
          violationType: 'UNAPPROVED_MODULE_IMPORT',
          sourceFile: 'src/main.tsx',
          importedModule: 'src/workers/unapprovedWorker.ts',
          chain: ['src/main.tsx', 'src/workers/unapprovedWorker.ts'],
        });
      }
    });

    it('fails closed on non-static or unverifiable Worker / SharedWorker / new URL(..., import.meta.url) / CJS / HMR constructs', () => {
      const unsupportedCases: ReadonlyArray<[string, string]> = [
        [
          'Worker with variable URL',
          `const url = '/src/types/domain/owner.ts';\nexport const w = new Worker(url);`,
        ],
        [
          'Worker with bare string literal',
          `export const w = new Worker('/src/types/domain/owner.ts');`,
        ],
        [
          'Worker with dynamic new URL(expr, import.meta.url)',
          `const p = './owner.ts';\nexport const w = new Worker(new URL(p, import.meta.url));`,
        ],
        [
          'SharedWorker with non-import.meta.url base',
          `export const w = new SharedWorker(new URL('./worker.ts', window.location.href));`,
        ],
        [
          'globalThis.Worker dynamic',
          `export const w = new globalThis.Worker(new URL(getPath(), import.meta.url));`,
        ],
        [
          'dynamic new URL(expr, import.meta.url)',
          `const f = './secret.ts';\nexport const u = new URL(f, import.meta.url);`,
        ],
        [
          'import.meta.hot.accept',
          `if (import.meta.hot) { import.meta.hot.accept('./types/domain/owner', () => {}); }`,
        ],
        [
          'CommonJS require()',
          `export const x = require('./types/domain/owner');`,
        ],
        [
          'Worker importScripts()',
          `importScripts('/src/types/domain/owner.ts');`,
        ],
        [
          'Worker pointing to fake static_asset extension',
          `export const w = new Worker(new URL('./index.css', import.meta.url));`,
        ],
      ];

      for (const [_label, code] of unsupportedCases) {
        const files = new Map<string, string>([['src/main.tsx', code]]);
        const report = analyzeProjectImportBoundary(['src/main.tsx'], files);
        expect(report.passed).toBe(false);
        expect(report.violations[0]).toMatchObject({
          violationType: 'UNSUPPORTED_VITE_DEPENDENCY_LOAD',
          sourceFile: 'src/main.tsx',
        });
      }
    });

    it('blocks inline TypeScript import().Type nodes, standalone new URL(owner, import.meta.url), import-equals, and ?worker query bypasses', () => {
      // 1. Inline TypeScript `import('...').Type`
      const inlineImportTypeFiles = new Map<string, string>([
        ['src/main.tsx', `export type Leaked = import('@/types/domain/owner').OwnerMasterScript;`],
        ['src/types/domain/owner.ts', ownerStub],
      ]);
      const inlineReport = analyzeProjectImportBoundary(['src/main.tsx'], inlineImportTypeFiles);
      expect(inlineReport.passed).toBe(false);
      expect(inlineReport.violations[0]).toMatchObject({
        violationType: 'FORBIDDEN_MODULE_IMPORT',
        sourceFile: 'src/main.tsx',
        importedModule: 'src/types/domain/owner.ts',
        chain: ['src/main.tsx', 'src/types/domain/owner.ts'],
      });

      // 2. Standalone new URL('@/types/domain/owner.ts', import.meta.url)
      const urlFiles = new Map<string, string>([
        ['src/main.tsx', `export const u = new URL('./types/domain/owner.ts', import.meta.url).href;`],
        ['src/types/domain/owner.ts', ownerStub],
      ]);
      const urlReport = analyzeProjectImportBoundary(['src/main.tsx'], urlFiles);
      expect(urlReport.passed).toBe(false);
      expect(urlReport.violations[0]).toMatchObject({
        violationType: 'FORBIDDEN_MODULE_IMPORT',
        importedModule: 'src/types/domain/owner.ts',
      });

      // 3. Vite ?worker query on a static-asset extension still fails closed (cannot skip as static_asset)
      const workerQueryFiles = new Map<string, string>([
        ['src/main.tsx', `import W from '@/index.css?worker'; export const w = W;`],
      ]);
      const workerQueryReport = analyzeProjectImportBoundary(['src/main.tsx'], workerQueryFiles);
      expect(workerQueryReport.passed).toBe(false);
      expect(workerQueryReport.violations[0]?.violationType).toBe('UNRESOLVED_MODULE_SPECIFIER');

      // 4. Vite ?worker query targeting Owner module is blocked
      const ownerWorkerQueryFiles = new Map<string, string>([
        ['src/main.tsx', `import W from '@/types/domain/owner?worker'; export const w = W;`],
        ['src/types/domain/owner.ts', ownerStub],
      ]);
      const ownerWorkerQueryReport = analyzeProjectImportBoundary(
        ['src/main.tsx'],
        ownerWorkerQueryFiles,
      );
      expect(ownerWorkerQueryReport.passed).toBe(false);
      expect(ownerWorkerQueryReport.violations[0]?.violationType).toBe('FORBIDDEN_MODULE_IMPORT');

      // 5. TypeScript `import x = require(...)` fails closed
      const importEqFiles = new Map<string, string>([
        ['src/main.tsx', `import x = require('@/types/domain/owner'); export const r = x;`],
        ['src/types/domain/owner.ts', ownerStub],
      ]);
      const importEqReport = analyzeProjectImportBoundary(['src/main.tsx'], importEqFiles);
      expect(importEqReport.passed).toBe(false);
      expect(importEqReport.violations.map((v) => v.violationType)).toContain(
        'UNSUPPORTED_VITE_DEPENDENCY_LOAD',
      );
      expect(importEqReport.violations.map((v) => v.violationType)).toContain(
        'FORBIDDEN_MODULE_IMPORT',
      );
    });

    it('still allows legitimate single-arg new URL() runtime validation without import.meta.url', () => {
      const files = new Map<string, string>([
        [
          'src/main.tsx',
          `import { validateSafeHttpsUrl } from '@/validation/primitives';\nexport const fn = validateSafeHttpsUrl;`,
        ],
        [
          'src/validation/primitives.ts',
          `export function validateSafeHttpsUrl(v: string) { return new URL(v).protocol === 'https:'; }`,
        ],
      ]);
      const report = analyzeProjectImportBoundary(['src/main.tsx'], files);
      expect(report.passed).toBe(true);
      expect(report.violations).toEqual([]);
    });
  });

  describe('7. R7 — Build Entry Point & External Dependency Closure', () => {
    const cleanIndexHtml = `<!doctype html>
<html lang="vi">
  <head>
    <!-- <script type="module" src="/src/types/domain/owner.ts"></script> -->
    <title><script src="/fake-in-title.js"></script></title>
  </head>
  <body>
    <div id="root" data-note="a > b"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>`;

    const cleanMainTsx = `
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { Shield } from 'lucide-react';
import { App } from '@/App';
export const boot = [StrictMode, createRoot, BrowserRouter, Shield, App];
`;

    it('1. passes current index.html referencing /src/main.tsx while ignoring HTML comments and <title> raw text', () => {
      const discovery = discoverHtmlEntryPoints('index.html', cleanIndexHtml);
      expect(discovery.violations).toEqual([]);
      expect(discovery.moduleEntrySpecifiers).toEqual(['/src/main.tsx']);

      const report = validateBuildEntryPoints({
        htmlFiles: new Map([['index.html', cleanIndexHtml]]),
        sourceFiles: new Map([
          ['src/main.tsx', cleanMainTsx],
          ['src/App.tsx', `export const App = () => null;`],
        ]),
      });

      expect(report.passed).toBe(true);
      expect(report.configuredHtmlInputs).toEqual(['index.html']);
      expect(report.discoveredPlayerEntries).toEqual(['src/main.tsx']);
      expect(report.discoveredOwnerEntries).toEqual([]);
      expect(report.violations).toEqual([]);
    });

    it('2. fails when index.html references an unapproved / unregistered local module entry', () => {
      const html = `<!doctype html><html><body><script type="module" src="/src/unapprovedEntry.tsx"></script></body></html>`;
      const report = validateBuildEntryPoints({
        htmlFiles: new Map([['index.html', html]]),
        sourceFiles: new Map([
          ['src/main.tsx', `export const ok = 1;`],
          ['src/unapprovedEntry.tsx', `export const bad = 2;`],
        ]),
      });

      expect(report.passed).toBe(false);
      expect(report.violations).toContainEqual(
        expect.objectContaining({
          violationType: 'UNREGISTERED_MODULE_ENTRY',
          sourceFile: 'index.html',
          importedModule: 'src/unapprovedEntry.tsx',
          chain: ['index.html', 'src/unapprovedEntry.tsx'],
        }),
      );
    });

    it('3. fails when HTML directly references an Owner-only module', () => {
      const html = `<!doctype html><html><body><script type="module" src="/src/types/domain/owner.ts"></script></body></html>`;
      const report = validateBuildEntryPoints({
        htmlFiles: new Map([['index.html', html]]),
        sourceFiles: new Map([
          ['src/main.tsx', `export const ok = 1;`],
          ['src/types/domain/owner.ts', `export const secret = 1;`],
        ]),
      });

      expect(report.passed).toBe(false);
      const types = report.violations.map((v) => v.violationType);
      expect(types).toContain('FORBIDDEN_MODULE_IMPORT');
      expect(types).toContain('UNREGISTERED_MODULE_ENTRY');
    });

    it('4. fails when an additional HTML file introduces an unregistered entry as a build input or workspace HTML file', () => {
      const extraHtml = `<!doctype html><html><body><script type="module" src="/src/extraMain.tsx"></script></body></html>`;
      const report = validateBuildEntryPoints({
        htmlFiles: new Map([
          ['index.html', cleanIndexHtml],
          ['extra.html', extraHtml],
        ]),
        sourceFiles: new Map([
          ['src/main.tsx', `export const ok = 1;`],
          ['src/extraMain.tsx', `export const extra = 1;`],
        ]),
        viteConfig: {
          rollupInput: ['index.html', 'extra.html'],
        },
      });

      expect(report.passed).toBe(false);
      expect(report.violations).toContainEqual(
        expect.objectContaining({
          violationType: 'UNREGISTERED_HTML_INPUT',
          importedModule: 'extra.html',
        }),
      );
      expect(report.violations).toContainEqual(
        expect.objectContaining({
          violationType: 'UNREGISTERED_MODULE_ENTRY',
          sourceFile: 'extra.html',
          importedModule: 'src/extraMain.tsx',
        }),
      );
    });

    it('5. fails when a registered entry is missing from source files or workspace HTML files', () => {
      const missingModuleReport = validateBuildEntryPoints({
        htmlFiles: new Map([['index.html', cleanIndexHtml]]),
        sourceFiles: new Map(), // src/main.tsx is missing
      });
      expect(missingModuleReport.passed).toBe(false);
      expect(missingModuleReport.violations).toContainEqual(
        expect.objectContaining({
          violationType: 'MISSING_REGISTERED_ENTRY',
          sourceFile: 'src/main.tsx',
          importedModule: 'src/main.tsx',
        }),
      );

      const missingHtmlReport = validateBuildEntryPoints({
        htmlFiles: new Map(), // index.html is missing
        sourceFiles: new Map([['src/main.tsx', `export const ok = 1;`]]),
      });
      expect(missingHtmlReport.passed).toBe(false);
      expect(missingHtmlReport.violations).toContainEqual(
        expect.objectContaining({
          violationType: 'MISSING_REGISTERED_ENTRY',
          sourceFile: 'index.html',
          importedModule: 'index.html',
        }),
      );
    });

    it('6. fails when Vite rollupOptions.input introduces an unregistered direct JS/TS entry', () => {
      const report = validateBuildEntryPoints({
        htmlFiles: new Map([['index.html', cleanIndexHtml]]),
        sourceFiles: new Map([
          ['src/main.tsx', `export const ok = 1;`],
          ['src/App.tsx', `export const App = () => null;`],
          ['src/secretBackdoor.ts', `export const backdoor = true;`],
        ]),
        viteConfig: {
          rollupInput: {
            main: 'index.html',
            backdoor: 'src/secretBackdoor.ts',
          },
        },
      });

      expect(report.passed).toBe(false);
      expect(report.violations).toContainEqual(
        expect.objectContaining({
          violationType: 'UNREGISTERED_MODULE_ENTRY',
          sourceFile: 'vite.config.ts',
          importedModule: 'src/secretBackdoor.ts',
          chain: ['vite.config.ts', 'src/secretBackdoor.ts'],
        }),
      );
    });

    it('7. fails closed on unsupported or ambiguous Vite build inputs and HTML script forms', () => {
      const baseHtml = new Map([['index.html', cleanIndexHtml]]);
      const baseSrc = new Map([
        ['src/main.tsx', `export const ok = 1;`],
      ]);

      // Vite config unsupported forms
      const badViteConfigs = [
        { buildLib: true },
        { buildSsr: true },
        { root: '../other-app' },
        { rollupInput: [] },
        { rollupInput: {} },
        { rollupInput: 123 },
        { rollupInput: { main: 'index.html', bad: 42 } },
        { rollupInput: 'scripts/outside.mjs' },
        { rollupInput: 'src/*.tsx' },
      ];

      for (const cfg of badViteConfigs) {
        const res = validateBuildEntryPoints({
          htmlFiles: baseHtml,
          sourceFiles: baseSrc,
          viteConfig: cfg,
        });
        expect(res.passed).toBe(false);
        expect(
          res.violations.some((v) => v.violationType === 'UNSUPPORTED_VITE_BUILD_INPUT'),
        ).toBe(true);
      }

      // HTML unsupported / ambiguous forms
      const badHtmlForms: ReadonlyArray<[string, string]> = [
        [
          'inline module script',
          `<html><body><script type="module">import '/src/types/domain/owner';</script></body></html>`,
        ],
        [
          'importmap script',
          `<html><head><script type="importmap">{"imports":{"react":"/src/types/domain/owner.ts"}}</script></head><body><script type="module" src="/src/main.tsx"></script></body></html>`,
        ],
        [
          'classic external script',
          `<html><body><script src="/legacy.js"></script><script type="module" src="/src/main.tsx"></script></body></html>`,
        ],
        [
          'external HTTPS module script',
          `<html><body><script type="module" src="https://evil.example/entry.js"></script></body></html>`,
        ],
        [
          'module script with both src and inline body',
          `<html><body><script type="module" src="/src/main.tsx">console.log(1);</script></body></html>`,
        ],
        [
          'unclosed HTML comment',
          `<html><body><!-- unclosed <script type="module" src="/src/main.tsx"></script></body></html>`,
        ],
      ];

      for (const [_label, html] of badHtmlForms) {
        const res = validateBuildEntryPoints({
          htmlFiles: new Map([['index.html', html]]),
          sourceFiles: baseSrc,
        });
        expect(res.passed).toBe(false);
        expect(
          res.violations.some((v) => v.violationType === 'UNSUPPORTED_HTML_ENTRY'),
        ).toBe(true);
      }

      // HTML with zero module entries
      const emptyHtmlRes = validateBuildEntryPoints({
        htmlFiles: new Map([['index.html', `<!doctype html><html><body><div id="root"></div></body></html>`]]),
        sourceFiles: baseSrc,
      });
      expect(emptyHtmlRes.passed).toBe(false);
      expect(emptyHtmlRes.violations[0]?.violationType).toBe('MISSING_HTML_MODULE_ENTRY');
    });

    it('8. analyzes multiple registered Player entries independently and reports each entry dependency chain', () => {
      const multiRegistry: EntryPointRegistry = {
        htmlInputs: {
          'index.html': 'player',
          'embed.html': 'player',
        },
        moduleEntries: {
          'src/main.tsx': {
            modulePath: 'src/main.tsx',
            audience: 'player',
            htmlDocuments: ['index.html'],
          },
          'src/App.tsx': {
            modulePath: 'src/App.tsx',
            audience: 'player',
            htmlDocuments: ['embed.html'],
          },
        },
      };

      const report = validateBuildEntryPoints({
        htmlFiles: new Map([
          ['index.html', `<html><body><script type="module" src="/src/main.tsx"></script></body></html>`],
          ['embed.html', `<html><body><script type="module" src="/src/App.tsx"></script></body></html>`],
        ]),
        sourceFiles: new Map([
          ['src/main.tsx', `import { HomePage } from '@/pages/HomePage'; export const a = HomePage;`],
          ['src/App.tsx', `import { HomePage } from '@/pages/HomePage'; export const b = HomePage;`],
          [
            'src/pages/HomePage.tsx',
            `import { projectPublishedPublicSnapshot } from '@/validation/ownerDtoProjection'; export const HomePage = projectPublishedPublicSnapshot;`,
          ],
          [
            'src/validation/ownerDtoProjection.ts',
            `export function projectPublishedPublicSnapshot() { return {}; }`,
          ],
        ]),
        viteConfig: {
          rollupInput: ['index.html', 'embed.html'],
        },
        registry: multiRegistry,
      });

      expect(report.passed).toBe(false);
      expect(report.discoveredPlayerEntries).toEqual(['src/main.tsx', 'src/App.tsx']);
      expect(report.playerBoundaryReport.entryReports).toHaveLength(2);
      expect(report.playerBoundaryReport.entryReports?.[0]?.violations[0]?.chain).toEqual([
        'src/main.tsx',
        'src/pages/HomePage.tsx',
        'src/validation/ownerDtoProjection.ts',
      ]);
      expect(report.playerBoundaryReport.entryReports?.[1]?.violations[0]?.chain).toEqual([
        'src/App.tsx',
        'src/pages/HomePage.tsx',
        'src/validation/ownerDtoProjection.ts',
      ]);
    });

    it('9. supports future Owner entry classification without treating Owner entry as Player, and blocks audience mismatch', () => {
      expect(Object.values(AUTHORITATIVE_ENTRY_POINT_REGISTRY.moduleEntries)).toHaveLength(1);
      expect(AUTHORITATIVE_ENTRY_POINT_REGISTRY.moduleEntries['src/main.tsx']?.audience).toBe(
        'player',
      );

      const futureRegistry: EntryPointRegistry = {
        htmlInputs: {
          'index.html': 'player',
          'owner-cms.html': 'owner',
        },
        moduleEntries: {
          'src/main.tsx': {
            modulePath: 'src/main.tsx',
            audience: 'player',
            htmlDocuments: ['index.html'],
          },
          'src/features/admin/ownerMain.tsx': {
            modulePath: 'src/features/admin/ownerMain.tsx',
            audience: 'owner',
            htmlDocuments: ['owner-cms.html'],
          },
        },
      };

      const separatedReport = validateBuildEntryPoints({
        htmlFiles: new Map([
          ['index.html', `<html><body><script type="module" src="/src/main.tsx"></script></body></html>`],
          ['owner-cms.html', `<html><body><script type="module" src="/src/features/admin/ownerMain.tsx"></script></body></html>`],
        ]),
        sourceFiles: new Map([
          ['src/main.tsx', `export const player = 1;`],
          [
            'src/features/admin/ownerMain.tsx',
            `import { projectPublishedPublicSnapshot } from '@/validation/ownerDtoProjection'; export const cms = projectPublishedPublicSnapshot;`,
          ],
          [
            'src/validation/ownerDtoProjection.ts',
            `export function projectPublishedPublicSnapshot() { return {}; }`,
          ],
        ]),
        viteConfig: {
          rollupInput: {
            player: 'index.html',
            ownerCms: 'owner-cms.html',
          },
        },
        registry: futureRegistry,
      });

      expect(separatedReport.passed).toBe(true);
      expect(separatedReport.discoveredPlayerEntries).toEqual(['src/main.tsx']);
      expect(separatedReport.discoveredOwnerEntries).toEqual([
        'src/features/admin/ownerMain.tsx',
      ]);

      // Audience mismatch: Player index.html trying to load Owner module entry MUST FAIL
      const mismatchReport = validateBuildEntryPoints({
        htmlFiles: new Map([
          ['index.html', `<html><body><script type="module" src="/src/features/admin/ownerMain.tsx"></script></body></html>`],
          ['owner-cms.html', `<html><body><script type="module" src="/src/features/admin/ownerMain.tsx"></script></body></html>`],
        ]),
        sourceFiles: new Map([
          ['src/main.tsx', `export const player = 1;`],
          ['src/features/admin/ownerMain.tsx', `export const cms = 1;`],
        ]),
        viteConfig: {
          rollupInput: ['index.html', 'owner-cms.html'],
        },
        registry: futureRegistry,
      });

      expect(mismatchReport.passed).toBe(false);
      expect(mismatchReport.violations).toContainEqual(
        expect.objectContaining({
          violationType: 'ENTRY_AUDIENCE_MISMATCH',
          sourceFile: 'index.html',
          importedModule: 'src/features/admin/ownerMain.tsx',
        }),
      );
    });

    it('10 & 11. blocks undeclared external packages (including pnpm transitive packages) while allowing declared runtime dependencies', () => {
      const okFiles = new Map<string, string>([
        [
          'src/main.tsx',
          `
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';
export const ok = [StrictMode, createRoot, Link, Search];
`,
        ],
      ]);
      expect(analyzeProjectImportBoundary(['src/main.tsx'], okFiles).passed).toBe(true);

      const undeclaredFiles = new Map<string, string>([
        [
          'src/main.tsx',
          `
import axios from 'axios';
import picomatch from 'picomatch';
export const bad = [axios, picomatch];
`,
        ],
      ]);
      const badReport = analyzeProjectImportBoundary(['src/main.tsx'], undeclaredFiles);
      expect(badReport.passed).toBe(false);
      expect(badReport.violations).toHaveLength(2);
      expect(badReport.violations[0]).toMatchObject({
        violationType: 'UNDECLARED_EXTERNAL_PACKAGE',
        sourceFile: 'src/main.tsx',
        importedModule: 'axios',
        symbol: 'axios',
      });
      expect(badReport.violations[1]).toMatchObject({
        violationType: 'UNDECLARED_EXTERNAL_PACKAGE',
        sourceFile: 'src/main.tsx',
        importedModule: 'picomatch',
        symbol: 'picomatch',
      });
    });

    it('12. validates scoped npm packages strictly and fails closed on malformed scoped specifiers', () => {
      expect(extractNpmPackageName('@cipher/ui')).toBe('@cipher/ui');
      expect(extractNpmPackageName('@cipher/ui/components/Button')).toBe('@cipher/ui');
      expect(extractNpmPackageName('react-dom/client')).toBe('react-dom');
      expect(extractNpmPackageName('@scope')).toBeNull();
      expect(extractNpmPackageName('@scope/')).toBeNull();
      expect(extractNpmPackageName('@Scope/Upper')).toBeNull();

      const scopedFiles = new Map<string, string>([
        [
          'src/main.tsx',
          `
import { Btn } from '@cipher/ui/button';
import { createClient } from '@supabase/supabase-js';
export const x = [Btn, createClient];
`,
        ],
      ]);

      const report = analyzeProjectImportBoundary(['src/main.tsx'], scopedFiles, {
        declaredRuntimeDependencies: ['react', '@cipher/ui'],
      });
      expect(report.passed).toBe(false);
      expect(report.violations).toHaveLength(1);
      expect(report.violations[0]).toMatchObject({
        violationType: 'UNDECLARED_EXTERNAL_PACKAGE',
        importedModule: '@supabase/supabase-js',
        symbol: '@supabase/supabase-js',
      });

      const malformedScoped = new Map<string, string>([
        ['src/main.tsx', `import x from '@broken'; export const r = x;`],
      ]);
      const malformedReport = analyzeProjectImportBoundary(['src/main.tsx'], malformedScoped);
      expect(malformedReport.passed).toBe(false);
      expect(malformedReport.violations[0]?.violationType).toBe(
        'UNSUPPORTED_MODULE_SPECIFIER',
      );
    });

    it('13. rejects dev/test/tooling-only dependencies when imported from Player runtime code', () => {
      const devLeakFiles = new Map<string, string>([
        [
          'src/main.tsx',
          `
import ts from 'typescript';
import { describe } from 'vitest';
import reactPlugin from '@vitejs/plugin-react';
export const bad = [ts, describe, reactPlugin];
`,
        ],
      ]);

      const report = analyzeProjectImportBoundary(['src/main.tsx'], devLeakFiles);
      expect(report.passed).toBe(false);
      expect(report.violations).toHaveLength(3);
      for (const v of report.violations) {
        expect(v.violationType).toBe('UNDECLARED_EXTERNAL_PACKAGE');
        expect(v.message).toContain('dev/test/build-only dependency');
      }
    });
  });
});
