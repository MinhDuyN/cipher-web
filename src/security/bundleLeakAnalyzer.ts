import {
  AUTHORITATIVE_ENTRY_POINT_REGISTRY,
  parseModuleImports,
  tokenizeHtmlDocument,
  type EntryPointAudience,
  type EntryPointRegistry,
} from './importBoundaryAnalyzer.ts';

/**
 * Production Bundle Leak & Build Artifact Entry Verifier (Task A6.2 / Hardened in A6.1 R7).
 *
 * Pure TypeScript analyzer scanning built production artifacts (dist/) for:
 * - Registered HTML entry correspondence and absence of unexpected HTML/JS/worker chunks
 * - Explicit distinction between Player production artifacts and any future Owner artifacts
 * - Owner-only domain/authoring markers derived from A1-A5 contracts
 * - Owner-only publication/unlock validator implementation leaks
 * - Credential, private key, JWT, and database connection secret patterns
 *
 * Architectural note:
 * - Separating a future Owner bundle into its own chunk inside a public static `dist/`
 *   directory does NOT make it private. Any future Owner assets or data MUST be protected
 */

export type LeakCategory =
  | 'owner_only_marker'
  | 'owner_validator_leak'
  | 'secret_pattern';

export interface BundleLeakRule {
  readonly id: string;
  readonly category: LeakCategory;
  readonly description: string;
  readonly pattern: RegExp;
}

export interface BundleArtifact {
  readonly filePath: string;
  readonly content: string;
}

export interface BundleLeakFinding {
  readonly filePath: string;
  readonly ruleId: string;
  readonly category: LeakCategory;
  readonly description: string;
  readonly matchPreview: string;
}

export interface BundleScanReport {
  readonly passed: boolean;
  readonly scannedArtifactCount: number;
  readonly findings: readonly BundleLeakFinding[];
}

export const BUNDLE_LEAK_RULES: readonly BundleLeakRule[] = [
  // 1. Owner-only data & schema markers (derived from A1-A5)
  {
    id: 'OWNER_MASTER_SCRIPT_MARKER',
    category: 'owner_only_marker',
    description: 'Owner Master Script field or contract marker detected in production bundle.',
    pattern: /\b(masterScriptMarkdown|timelineTruthMarkdown|endingLogicSummary|OwnerMasterScript)\b/,
  },
  {
    id: 'OWNER_ANSWER_KEY_MARKER',
    category: 'owner_only_marker',
    description: 'Owner mission answer key marker detected in production bundle.',
    pattern: /\b(expectedSuspectIds|expectedEvidenceCodes|expectedConclusionId|ownerSolutionNotes|OwnerMissionAnswerKey)\b/,
  },
  {
    id: 'OWNER_CHARACTER_SECRET_MARKER',
    category: 'owner_only_marker',
    description: 'Owner character truth field marker detected in production bundle.',
    pattern: /\b(isCulprit|hiddenMotive|alibiTruth|secretRelationships|ownerNotes)\b/,
  },
  {
    id: 'OWNER_RUNTIME_SNAPSHOT_MARKER',
    category: 'owner_only_marker',
    description: 'Server runtime snapshot or forbidden-field list marker detected in production bundle.',
    pattern: /\b(serverRuntimePayload|OWNER_FORBIDDEN_FIELDS)\b/,
  },

  // 2. Owner-only validator implementation markers
  {
    id: 'OWNER_PUBLICATION_VALIDATOR_LEAK',
    category: 'owner_validator_leak',
    description: 'Publication lifecycle validator implementation leaked into Player bundle.',
    pattern: /\b(validateCaseVersionForPublish|PUBLICATION_LIFECYCLE_RULES|CLONE_TO_DRAFT_POLICY)\b/,
  },
  {
    id: 'OWNER_UNLOCK_VALIDATOR_LEAK',
    category: 'owner_validator_leak',
    description: 'Unlock rule graph validator implementation leaked into Player bundle.',
    pattern: /\b(validateUnlockRulesForCaseVersion|UNLOCK_DEPENDENCY_CYCLE)\b/,
  },

  // 3. Secrets & credential patterns (targeted to avoid false positives)
  {
    id: 'SECRET_PRIVATE_KEY_PEM',
    category: 'secret_pattern',
    description: 'PEM private key header detected in production bundle.',
    pattern: /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/,
  },
  {
    id: 'SECRET_SUPABASE_SERVICE_ROLE',
    category: 'secret_pattern',
    description: 'Supabase service-role secret identifier detected in production bundle.',
    pattern: /\bSUPABASE_SERVICE_ROLE(?:_KEY)?\b/,
  },
  {
    id: 'SECRET_PROVIDER_API_KEY',
    category: 'secret_pattern',
    description: 'High-confidence provider API secret key pattern detected in production bundle.',
    pattern: /\b(?:sk_(?:live|test)_[A-Za-z0-9]{16,}|ghp_[A-Za-z0-9]{36}|AKIA[0-9A-Z]{16})\b/,
  },
  {
    id: 'SECRET_EMBEDDED_JWT',
    category: 'secret_pattern',
    description: 'Hardcoded JWT token detected in production bundle.',
    pattern: /\beyJhbGciOi[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\b/,
  },
  {
    id: 'SECRET_POSTGRES_CREDENTIALS_URI',
    category: 'secret_pattern',
    description: 'PostgreSQL connection string with embedded credentials detected in production bundle.',
    pattern: /postgres(?:ql)?:\/\/[^:\s"']+?:[^@\s"']+?@[^\s"']+/i,
  },
];

function redactPreview(rawMatch: string, category: LeakCategory): string {
  if (category === 'secret_pattern') {
    if (rawMatch.length <= 12) return '[REDACTED_SECRET]';
    return `${rawMatch.slice(0, 8)}...[REDACTED]`;
  }
  return rawMatch.length > 64 ? `${rawMatch.slice(0, 64)}...` : rawMatch;
}

export function scanBundleArtifacts(
  artifacts: readonly BundleArtifact[],
  rules: readonly BundleLeakRule[] = BUNDLE_LEAK_RULES,
): BundleScanReport {
  const findings: BundleLeakFinding[] = [];

  for (const artifact of artifacts) {
    for (const rule of rules) {
      const match = rule.pattern.exec(artifact.content);
      if (match && match[0]) {
        findings.push({
          filePath: artifact.filePath,
          ruleId: rule.id,
          category: rule.category,
          description: rule.description,
          matchPreview: redactPreview(match[0], rule.category),
        });
      }
    }
  }

  return {
    passed: findings.length === 0,
    scannedArtifactCount: artifacts.length,
    findings,
  };
}

export type ProductionArtifactViolationType =
  | 'UNEXPECTED_DIST_HTML_ENTRY'
  | 'MISSING_DIST_HTML_ENTRY'
  | 'UNSUPPORTED_DIST_HTML_SCRIPT'
  | 'MISSING_DIST_SCRIPT_ASSET'
  | 'UNATTRIBUTED_DIST_JS_CHUNK';

export interface ProductionArtifactViolation {
  readonly violationType: ProductionArtifactViolationType;
  readonly filePath: string;
  readonly referencedAsset: string | null;
  readonly message: string;
}

export interface ProductionBuildVerificationReport {
  readonly passed: boolean;
  readonly playerArtifacts: readonly string[];
  readonly ownerArtifacts: readonly string[];
  readonly entryViolations: readonly ProductionArtifactViolation[];
  readonly leakReport: BundleScanReport;
}

function normalizeDistAssetRef(
  distHtmlRelPath: string,
  rawHrefOrSrc: string,
  outDir: string,
): string | null {
  if (
    rawHrefOrSrc.length === 0 ||
    rawHrefOrSrc.includes('\\') ||
    rawHrefOrSrc.startsWith('//') ||
    /^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(rawHrefOrSrc)
  ) {
    return null;
  }
  const clean = rawHrefOrSrc.split(/[?#]/)[0] ?? '';
  if (clean.length === 0) return null;

  const baseStack: string[] = [];
  if (!clean.startsWith('/')) {
    const dirParts = distHtmlRelPath.split('/');
    dirParts.pop();
    baseStack.push(...dirParts);
  }
  for (const seg of (clean.startsWith('/') ? clean.slice(1) : clean).split('/')) {
    if (seg === '' || seg === '.') continue;
    if (seg === '..') {
      if (baseStack.length === 0) return null;
      baseStack.pop();
    } else {
      baseStack.push(seg);
    }
  }
  if (baseStack.length === 0) return null;
  return `${outDir}/${baseStack.join('/')}`;
}

/**
 * Verifies emitted production build artifacts in `dist/` against `AUTHORITATIVE_ENTRY_POINT_REGISTRY`:
 * - Every emitted HTML file corresponds to a registered HTML entry.
 * - Every registered HTML entry exists in `dist/`.
 * - Every JS entry / modulepreload / transitive chunk is attributed to `'player'` or `'owner'`.
 * - No orphan/unexpected JS or worker chunk exists in `dist/`.
 * - All Player-facing production artifacts pass `scanBundleArtifacts`.
 */
export function verifyProductionBuildArtifacts(
  artifacts: readonly BundleArtifact[],
  registry: EntryPointRegistry = AUTHORITATIVE_ENTRY_POINT_REGISTRY,
  outDir = 'dist',
): ProductionBuildVerificationReport {
  const outPrefix = `${outDir}/`;
  const artifactMap = new Map<string, BundleArtifact>();
  for (const a of artifacts) {
    artifactMap.set(a.filePath, a);
  }

  const entryViolations: ProductionArtifactViolation[] = [];
  const audienceMap = new Map<string, Set<EntryPointAudience>>();

  const markAudience = (filePath: string, audience: EntryPointAudience) => {
    let set = audienceMap.get(filePath);
    if (!set) {
      set = new Set<EntryPointAudience>();
      audienceMap.set(filePath, set);
    }
    set.add(audience);
  };

  // 1. Discover all emitted HTML files inside dist/
  const emittedHtmlRelToFull = new Map<string, string>();
  for (const a of artifacts) {
    if (a.filePath.startsWith(outPrefix) && a.filePath.toLowerCase().endsWith('.html')) {
      const rel = a.filePath.slice(outPrefix.length);
      emittedHtmlRelToFull.set(rel, a.filePath);
      if (!(rel in registry.htmlInputs)) {
        entryViolations.push({
          violationType: 'UNEXPECTED_DIST_HTML_ENTRY',
          filePath: a.filePath,
          referencedAsset: null,
          message: `Emitted HTML file "${a.filePath}" does not correspond to any registered HTML entry.`,
        });
      }
    }
  }

  // 2. Verify every registered HTML input was emitted
  for (const [regHtml, audience] of Object.entries(registry.htmlInputs)) {
    const fullHtmlPath = `${outPrefix}${regHtml}`;
    const htmlArtifact = artifactMap.get(fullHtmlPath);
    if (!htmlArtifact) {
      entryViolations.push({
        violationType: 'MISSING_DIST_HTML_ENTRY',
        filePath: fullHtmlPath,
        referencedAsset: null,
        message: `Registered HTML entry "${regHtml}" was not emitted at "${fullHtmlPath}".`,
      });
      continue;
    }

    markAudience(fullHtmlPath, audience);

    const tokenized = tokenizeHtmlDocument(htmlArtifact.content);
    if (tokenized.malformedReason) {
      entryViolations.push({
        violationType: 'UNSUPPORTED_DIST_HTML_SCRIPT',
        filePath: fullHtmlPath,
        referencedAsset: null,
        message: `Malformed emitted HTML "${fullHtmlPath}": ${tokenized.malformedReason}`,
      });
      continue;
    }

    const seedJsQueue: string[] = [];

    for (const tag of tokenized.tags) {
      if (tag.tagName === 'script') {
        const scriptType = (
          tag.attributes.find((attr) => attr.name === 'type')?.value ?? ''
        )
          .trim()
          .toLowerCase();
        const scriptSrc = tag.attributes.find((attr) => attr.name === 'src')?.value;

        if (
          scriptType !== 'module' ||
          !scriptSrc ||
          tag.bodyText.trim().length > 0
        ) {
          entryViolations.push({
            violationType: 'UNSUPPORTED_DIST_HTML_SCRIPT',
            filePath: fullHtmlPath,
            referencedAsset: scriptSrc ?? null,
            message: `Emitted HTML "${fullHtmlPath}" contains non-external-module or inline <script>.`,
          });
          continue;
        }

        const resolvedAsset = normalizeDistAssetRef(regHtml, scriptSrc, outDir);
        if (!resolvedAsset || !artifactMap.has(resolvedAsset)) {
          entryViolations.push({
            violationType: 'MISSING_DIST_SCRIPT_ASSET',
            filePath: fullHtmlPath,
            referencedAsset: scriptSrc,
            message: `Emitted HTML "${fullHtmlPath}" references missing script asset "${scriptSrc}".`,
          });
          continue;
        }

        markAudience(resolvedAsset, audience);
        seedJsQueue.push(resolvedAsset);
      } else if (tag.tagName === 'link') {
        const relTokens = (
          tag.attributes.find((attr) => attr.name === 'rel')?.value ?? ''
        )
          .toLowerCase()
          .split(/\s+/)
          .filter(Boolean);
        const href = tag.attributes.find((attr) => attr.name === 'href')?.value;
        if (!href) continue;

        if (relTokens.includes('modulepreload')) {
          const resolvedPreload = normalizeDistAssetRef(regHtml, href, outDir);
          if (!resolvedPreload || !artifactMap.has(resolvedPreload)) {
            entryViolations.push({
              violationType: 'MISSING_DIST_SCRIPT_ASSET',
              filePath: fullHtmlPath,
              referencedAsset: href,
              message: `Emitted HTML "${fullHtmlPath}" modulepreloads missing JS asset "${href}".`,
            });
            continue;
          }
          markAudience(resolvedPreload, audience);
          seedJsQueue.push(resolvedPreload);
        } else if (relTokens.includes('stylesheet') && !/^https?:/i.test(href)) {
          const resolvedCss = normalizeDistAssetRef(regHtml, href, outDir);
          if (resolvedCss && artifactMap.has(resolvedCss)) {
            markAudience(resolvedCss, audience);
          }
        }
      }
    }

    // 3. Traverse chunk-to-chunk JS imports inside dist/
    const visitedChunks = new Set<string>(seedJsQueue);
    while (seedJsQueue.length > 0) {
      const currentChunkPath = seedJsQueue.shift();
      if (!currentChunkPath) break;
      const chunkArtifact = artifactMap.get(currentChunkPath);
      if (!chunkArtifact) continue;

      const parsedChunk = parseModuleImports(chunkArtifact.content, currentChunkPath);
      for (const edge of parsedChunk.edges) {
        const chunkRel = currentChunkPath.slice(outPrefix.length);
        const targetChunk = normalizeDistAssetRef(chunkRel, edge.specifier, outDir);
        if (targetChunk && artifactMap.has(targetChunk)) {
          markAudience(targetChunk, audience);
          if (!visitedChunks.has(targetChunk)) {
            visitedChunks.add(targetChunk);
            seedJsQueue.push(targetChunk);
          }
        }
      }
    }
  }

  // 4. Reject any unattributed JS / worker chunk in dist/
  for (const a of artifacts) {
    if (/\.(js|mjs|cjs)$/i.test(a.filePath)) {
      if (!audienceMap.has(a.filePath)) {
        entryViolations.push({
          violationType: 'UNATTRIBUTED_DIST_JS_CHUNK',
          filePath: a.filePath,
          referencedAsset: null,
          message: `Emitted JS/worker artifact "${a.filePath}" is not reachable from any registered HTML entry.`,
        });
      }
    }
  }

  const playerArtifacts: string[] = [];
  const ownerArtifacts: string[] = [];
  const playerArtifactsToScan: BundleArtifact[] = [];

  for (const a of artifacts) {
    const audiences = audienceMap.get(a.filePath);
    if (audiences?.has('player')) {
      playerArtifacts.push(a.filePath);
      playerArtifactsToScan.push(a);
    } else if (audiences?.has('owner')) {
      ownerArtifacts.push(a.filePath);
    } else {
      // Shared non-JS static files in dist/ (e.g. dist/_headers, shared CSS) are Player-accessible
      playerArtifacts.push(a.filePath);
      playerArtifactsToScan.push(a);
    }
  }

  const leakReport = scanBundleArtifacts(playerArtifactsToScan);

  return {
    passed: entryViolations.length === 0 && leakReport.passed,
    playerArtifacts,
    ownerArtifacts,
    entryViolations,
    leakReport,
  };
}

