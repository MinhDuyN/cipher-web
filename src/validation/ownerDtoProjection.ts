import type { PublicPlayerAssetRef } from '@/types/domain/asset';
import type {
  CaseCatalogueStatus,
  CaseDifficulty,
  CaseMetrics,
  PublicCaseDetail,
} from '@/types/domain/case';
import type { PublicCharacterProfile } from '@/types/domain/character';
import {
  isLocalFilePath,
  looksLikeRawStorageKey,
  validatePlayerAssetRef,
} from '@/validation/playerAssetValidator';
import {
  detectForbiddenKeys,
  isPlainObject,
  validateAllowlistKeys,
  validateIdentifier,
  validateNonEmptyString,
  validateSafeHttpsUrl,
} from '@/validation/primitives';
import {
  createIssue,
  hasErrors,
  validationFailure,
  validationSuccess,
  type ValidationIssue,
  type ValidationResult,
} from '@/validation/validationTypes';

/**
 * OWNER_ONLY / SYSTEM_PRIVATE DTO Projection & Snapshot Validator
 * (Isolated in Task A6.1 Remediation R2).
 *
 * Security rule:
 * - Listed in OWNER_ONLY_MODULES; Player runtime code MUST NEVER import from this module.
 * - Contains OWNER_FORBIDDEN_FIELDS, allowlist-first publication projections, and
 *   PublishedPublicSnapshot validation used by Owner CMS & publication pipelines.
 */

export const OWNER_FORBIDDEN_FIELDS: readonly string[] = [
  // OwnerCharacterProfile
  'isCulprit',
  'hiddenMotive',
  'alibiTruth',
  'secretRelationships',
  'ownerNotes',
  // OwnerMasterScript
  'masterScriptMarkdown',
  'timelineTruthMarkdown',
  'endingLogicSummary',
  'internalNotes',
  // OwnerMissionAnswerKey
  'expectedSuspectIds',
  'expectedEvidenceCodes',
  'expectedConclusionId',
  'ownerSolutionNotes',
  'answerKeys',
  // Unlock rules & server runtime snapshot
  'unlockRules',
  'unlockRuleId',
  'serverRuntimePayload',
  'ownerCharacters',
  'ownerMasterScript',
  // Internal asset metadata
  'storageKey',
  'sourcePath',
  'approvedBy',
  // Authoring-only fields stripped from Published Player Snapshot
  'assetNote',
  'isCanonPendingSync',
  // Prototype-pollution keys
  '__proto__',
  'constructor',
  'prototype',
];

const VALID_CATALOGUE_STATUSES: ReadonlySet<CaseCatalogueStatus> = new Set([
  'available',
  'preview',
  'coming_soon',
  'paused',
]);

const VALID_CASE_DIFFICULTIES: ReadonlySet<CaseDifficulty> = new Set([
  'standard',
  'challenging',
  'advanced',
]);

const PUBLISHED_CHARACTER_ALLOWLIST = [
  'id',
  'caseVersionId',
  'code',
  'displayName',
  'publicRole',
  'publicNote',
  'portraitAssetId',
  'portraitAssetUrl',
] as const;

const PUBLISHED_CASE_DETAIL_ALLOWLIST = [
  'id',
  'slug',
  'code',
  'title',
  'subtitle',
  'version',
  'status',
  'difficulty',
  'locationLabel',
  'eraLabel',
  'teaser',
  'coverCaption',
  'coverAssetHint',
  'coverAssetUrl',
  'coverAsset',
  'featured',
  'tags',
  'metrics',
  'publicBriefing',
  'investigationScope',
  'publicCharacters',
  'playModesNotice',
  'canonNotice',
] as const;

const CASE_METRICS_ALLOWLIST = [
  'characterCount',
  'missionCount',
  'evidenceCount',
  'estimatedDuration',
] as const;

const PLAY_MODES_NOTICE_ALLOWLIST = [
  'supportedNow',
  'guestNote',
  'accountNote',
] as const;

function joinPath(base: string, segment: string): string {
  return base ? `${base}.${segment}` : segment;
}

/**
 * Published Player-safe character projection (explicitly excludes assetNote & isCanonPendingSync).
 */
export interface PublishedPublicCharacterDTO {
  readonly id: string;
  readonly caseVersionId?: string;
  readonly code: string;
  readonly displayName: string;
  readonly publicRole: string;
  readonly publicNote: string;
  readonly portraitAssetId: string | null;
  readonly portraitAssetUrl?: string | null;
}

/**
 * Published Player-safe CaseDetail DTO used inside PublishedPublicSnapshot.
 */
export interface PublishedPublicCaseDetailDTO {
  readonly id: string;
  readonly slug: string;
  readonly code: string;
  readonly title: string;
  readonly subtitle?: string;
  readonly version?: string;
  readonly status: CaseCatalogueStatus;
  readonly difficulty: CaseDifficulty;
  readonly locationLabel: string;
  readonly eraLabel: string;
  readonly teaser: string;
  readonly coverCaption: string;
  readonly coverAssetHint: string;
  readonly coverAssetUrl?: string;
  readonly coverAsset?: PublicPlayerAssetRef;
  readonly featured?: boolean;
  readonly tags: readonly string[];
  readonly metrics: Readonly<CaseMetrics>;
  readonly publicBriefing: readonly string[];
  readonly investigationScope: readonly string[];
  readonly publicCharacters: readonly PublishedPublicCharacterDTO[];
  readonly playModesNotice: {
    readonly supportedNow: string;
    readonly guestNote: string;
    readonly accountNote: string;
  };
  readonly canonNotice?: string;
}

export interface PublishedPublicSnapshotDTO {
  readonly caseDetail: PublishedPublicCaseDetailDTO;
}

/**
 * Explicit allowlist-first projection from a PublicCharacterProfile into a Published
 * Player-safe character DTO. Creates a brand-new detached object.
 */
export function projectPublishedCharacterProfile(
  source: PublicCharacterProfile,
): PublishedPublicCharacterDTO {
  return {
    id: source.id,
    ...(source.caseVersionId !== undefined
      ? { caseVersionId: source.caseVersionId }
      : {}),
    code: source.code,
    displayName: source.displayName,
    publicRole: source.publicRole,
    publicNote: source.publicNote,
    portraitAssetId: source.portraitAssetId ?? null,
  };
}

/**
 * Explicit allowlist-first projection from PublicCaseDetail into a detached
 * PublishedPublicCaseDetailDTO (strips assetNote, isCanonPendingSync, and any extra fields).
 */
export function projectPublishedCaseDetail(
  source: PublicCaseDetail,
  coverAsset?: PublicPlayerAssetRef,
): PublishedPublicCaseDetailDTO {
  return {
    id: source.id,
    slug: source.slug,
    code: source.code,
    title: source.title,
    ...(source.subtitle !== undefined ? { subtitle: source.subtitle } : {}),
    ...(source.version !== undefined ? { version: source.version } : {}),
    status: source.status,
    difficulty: source.difficulty,
    locationLabel: source.locationLabel,
    eraLabel: source.eraLabel,
    teaser: source.teaser,
    coverCaption: source.coverCaption,
    coverAssetHint: source.coverAssetHint,
    ...(source.coverAssetUrl !== undefined
      ? { coverAssetUrl: source.coverAssetUrl }
      : {}),
    ...(coverAsset !== undefined
      ? {
          coverAsset: {
            assetId: coverAsset.assetId,
            category: coverAsset.category,
            deliveryType: 'public_static',
            deliveryUrl: coverAsset.deliveryUrl,
            expiresAt: null,
            altText: coverAsset.altText,
          },
        }
      : {}),
    ...(source.featured !== undefined ? { featured: source.featured } : {}),
    tags: [...source.tags],
    metrics: {
      ...(source.metrics.characterCount !== undefined
        ? { characterCount: source.metrics.characterCount }
        : {}),
      ...(source.metrics.missionCount !== undefined
        ? { missionCount: source.metrics.missionCount }
        : {}),
      ...(source.metrics.evidenceCount !== undefined
        ? { evidenceCount: source.metrics.evidenceCount }
        : {}),
      estimatedDuration: source.metrics.estimatedDuration,
    },
    publicBriefing: [...source.publicBriefing],
    investigationScope: [...source.investigationScope],
    publicCharacters: source.publicCharacters.map((c) =>
      projectPublishedCharacterProfile(c),
    ),
    playModesNotice: {
      supportedNow: source.playModesNotice.supportedNow,
      guestNote: source.playModesNotice.guestNote,
      accountNote: source.playModesNotice.accountNote,
    },
    ...(source.canonNotice !== undefined
      ? { canonNotice: source.canonNotice }
      : {}),
  };
}

/**
 * Explicit allowlist-first projection for PublishedPublicSnapshot.
 * Produces a brand-new detached object graph with zero shared references to input.
 */
export function projectPublishedPublicSnapshot(
  caseDetail: PublicCaseDetail,
  coverAsset?: PublicPlayerAssetRef,
): PublishedPublicSnapshotDTO {
  return {
    caseDetail: projectPublishedCaseDetail(caseDetail, coverAsset),
  };
}

export function validatePlayerCharacterProjection(
  value: unknown,
  path = 'character',
): ValidationResult<PublishedPublicCharacterDTO> {
  if (!isPlainObject(value)) {
    return validationFailure([
      createIssue('INVALID_PLAIN_OBJECT', 'error', path, 'Expected a plain character object.'),
    ]);
  }

  const issues: ValidationIssue[] = [];

  const forbiddenCheck = detectForbiddenKeys(value, OWNER_FORBIDDEN_FIELDS, path, {
    recursive: true,
  });
  if (!forbiddenCheck.valid) issues.push(...forbiddenCheck.issues);

  const allowCheck = validateAllowlistKeys(value, PUBLISHED_CHARACTER_ALLOWLIST, path);
  if (!allowCheck.valid) issues.push(...allowCheck.issues);

  const idCheck = validateIdentifier(value.id, joinPath(path, 'id'));
  if (!idCheck.valid) issues.push(...idCheck.issues);

  const codeCheck = validateIdentifier(value.code, joinPath(path, 'code'));
  if (!codeCheck.valid) issues.push(...codeCheck.issues);

  if (value.caseVersionId !== undefined) {
    const versionCheck = validateIdentifier(
      value.caseVersionId,
      joinPath(path, 'caseVersionId'),
    );
    if (!versionCheck.valid) issues.push(...versionCheck.issues);
  }

  const nameCheck = validateNonEmptyString(value.displayName, joinPath(path, 'displayName'));
  if (!nameCheck.valid) issues.push(...nameCheck.issues);

  const roleCheck = validateNonEmptyString(value.publicRole, joinPath(path, 'publicRole'));
  if (!roleCheck.valid) issues.push(...roleCheck.issues);

  const noteCheck = validateNonEmptyString(value.publicNote, joinPath(path, 'publicNote'));
  if (!noteCheck.valid) issues.push(...noteCheck.issues);

  if (value.portraitAssetId !== undefined && value.portraitAssetId !== null) {
    const portraitCheck = validateIdentifier(
      value.portraitAssetId,
      joinPath(path, 'portraitAssetId'),
    );
    if (!portraitCheck.valid) issues.push(...portraitCheck.issues);
  }
  if (value.portraitAssetUrl !== undefined && value.portraitAssetUrl !== null && value.portraitAssetUrl !== '/thamtu.jpg') {
    issues.push(createIssue('UNSAFE_CHARACTER_ASSET_URL', 'error', joinPath(path, 'portraitAssetUrl'), 'Only the shared detective portrait is allowed as a static character image.'));
  }

  if (hasErrors(issues)) {
    return validationFailure(issues);
  }

  return validationSuccess({
    id: value.id as string,
    ...(typeof value.caseVersionId === 'string'
      ? { caseVersionId: value.caseVersionId }
      : {}),
    code: value.code as string,
    displayName: value.displayName as string,
    publicRole: value.publicRole as string,
    publicNote: value.publicNote as string,
    portraitAssetId:
      typeof value.portraitAssetId === 'string' ? value.portraitAssetId : null,
    ...(value.portraitAssetUrl === '/thamtu.jpg' ? { portraitAssetUrl: value.portraitAssetUrl } : {}),
  });
}

function validateStringArray(
  value: unknown,
  path: string,
  allowEmpty: boolean,
): ValidationResult<string[]> {
  if (!Array.isArray(value)) {
    return validationFailure([
      createIssue('INVALID_ARRAY_TYPE', 'error', path, 'Expected an array of strings.'),
    ]);
  }
  if (!allowEmpty && value.length === 0) {
    return validationFailure([
      createIssue('EMPTY_ARRAY', 'error', path, 'Array must not be empty.'),
    ]);
  }
  const issues: ValidationIssue[] = [];
  const out: string[] = [];
  for (let i = 0; i < value.length; i += 1) {
    const itemCheck = validateNonEmptyString(value[i], `${path}[${i}]`);
    if (!itemCheck.valid || !itemCheck.value) {
      issues.push(...itemCheck.issues);
    } else {
      out.push(itemCheck.value);
    }
  }
  if (hasErrors(issues)) return validationFailure(issues);
  return validationSuccess(out);
}

/**
 * Full nested allowlist validation & detached projection for PublishedPublicSnapshot.
 * Rejects ANY unknown key at any level (not just OWNER_FORBIDDEN_FIELDS) and returns
 * a brand-new detached PublishedPublicSnapshotDTO.
 */
export function validatePublishedPublicSnapshot(
  value: unknown,
  path = 'publicPayload',
): ValidationResult<PublishedPublicSnapshotDTO> {
  if (!isPlainObject(value)) {
    return validationFailure([
      createIssue(
        'INVALID_PLAIN_OBJECT',
        'error',
        path,
        'Expected a PublishedPublicSnapshot object.',
      ),
    ]);
  }

  const issues: ValidationIssue[] = [];

  const rootAllow = validateAllowlistKeys(value, ['caseDetail'], path);
  if (!rootAllow.valid) issues.push(...rootAllow.issues);

  const forbiddenCheck = detectForbiddenKeys(value, OWNER_FORBIDDEN_FIELDS, path, {
    recursive: true,
  });
  if (!forbiddenCheck.valid) issues.push(...forbiddenCheck.issues);

  const detailPath = joinPath(path, 'caseDetail');
  const rawDetail = value.caseDetail;
  if (!isPlainObject(rawDetail)) {
    issues.push(
      createIssue(
        'INVALID_PLAIN_OBJECT',
        'error',
        detailPath,
        'PublishedPublicSnapshot.caseDetail must be a plain object.',
      ),
    );
    return validationFailure(issues);
  }

  const detailAllow = validateAllowlistKeys(
    rawDetail,
    PUBLISHED_CASE_DETAIL_ALLOWLIST,
    detailPath,
  );
  if (!detailAllow.valid) issues.push(...detailAllow.issues);

  const idCheck = validateIdentifier(rawDetail.id, joinPath(detailPath, 'id'));
  if (!idCheck.valid) issues.push(...idCheck.issues);

  const slugCheck = validateIdentifier(rawDetail.slug, joinPath(detailPath, 'slug'));
  if (!slugCheck.valid) issues.push(...slugCheck.issues);

  const codeCheck = validateIdentifier(rawDetail.code, joinPath(detailPath, 'code'));
  if (!codeCheck.valid) issues.push(...codeCheck.issues);

  const titleCheck = validateNonEmptyString(rawDetail.title, joinPath(detailPath, 'title'));
  if (!titleCheck.valid) issues.push(...titleCheck.issues);

  if (rawDetail.subtitle !== undefined) {
    const subCheck = validateNonEmptyString(
      rawDetail.subtitle,
      joinPath(detailPath, 'subtitle'),
    );
    if (!subCheck.valid) issues.push(...subCheck.issues);
  }

  if (rawDetail.version !== undefined) {
    const verCheck = validateNonEmptyString(
      rawDetail.version,
      joinPath(detailPath, 'version'),
    );
    if (!verCheck.valid) issues.push(...verCheck.issues);
  }

  if (
    typeof rawDetail.status !== 'string' ||
    !VALID_CATALOGUE_STATUSES.has(rawDetail.status as CaseCatalogueStatus)
  ) {
    issues.push(
      createIssue(
        'INVALID_CASE_STATUS',
        'error',
        joinPath(detailPath, 'status'),
        'Invalid CaseCatalogueStatus value.',
      ),
    );
  }

  if (
    typeof rawDetail.difficulty !== 'string' ||
    !VALID_CASE_DIFFICULTIES.has(rawDetail.difficulty as CaseDifficulty)
  ) {
    issues.push(
      createIssue(
        'INVALID_CASE_DIFFICULTY',
        'error',
        joinPath(detailPath, 'difficulty'),
        'Invalid CaseDifficulty value.',
      ),
    );
  }

  for (const field of [
    'locationLabel',
    'eraLabel',
    'teaser',
    'coverCaption',
    'coverAssetHint',
  ] as const) {
    const check = validateNonEmptyString(rawDetail[field], joinPath(detailPath, field));
    if (!check.valid) issues.push(...check.issues);
  }

  if (rawDetail.coverAssetUrl !== undefined) {
    const urlPath = joinPath(detailPath, 'coverAssetUrl');
    if (typeof rawDetail.coverAssetUrl === 'string' && isLocalFilePath(rawDetail.coverAssetUrl)) {
      issues.push(
        createIssue(
          'ASSET_LOCAL_PATH_LEAK',
          'error',
          urlPath,
          'Local path forbidden in coverAssetUrl.',
        ),
      );
    } else if (
      typeof rawDetail.coverAssetUrl === 'string' &&
      looksLikeRawStorageKey(rawDetail.coverAssetUrl)
    ) {
      issues.push(
        createIssue(
          'ASSET_STORAGE_KEY_LEAK',
          'error',
          urlPath,
          'Raw storageKey forbidden in coverAssetUrl.',
        ),
      );
    } else {
      const urlCheck = validateSafeHttpsUrl(rawDetail.coverAssetUrl, urlPath);
      if (!urlCheck.valid) issues.push(...urlCheck.issues);
    }
  }

  let validatedCoverAsset: PublicPlayerAssetRef | undefined;
  if (rawDetail.coverAsset !== undefined) {
    const coverCheck = validatePlayerAssetRef(
      rawDetail.coverAsset,
      joinPath(detailPath, 'coverAsset'),
      { expectedVisibility: 'public' },
    );
    if (
      !coverCheck.valid ||
      !coverCheck.value ||
      coverCheck.value.deliveryType !== 'public_static'
    ) {
      issues.push(...coverCheck.issues);
    } else {
      validatedCoverAsset = coverCheck.value;
    }
  }

  if (rawDetail.featured !== undefined && typeof rawDetail.featured !== 'boolean') {
    issues.push(
      createIssue(
        'INVALID_FEATURED_FLAG',
        'error',
        joinPath(detailPath, 'featured'),
        'featured must be a boolean.',
      ),
    );
  }

  if (rawDetail.canonNotice !== undefined) {
    const canonCheck = validateNonEmptyString(
      rawDetail.canonNotice,
      joinPath(detailPath, 'canonNotice'),
    );
    if (!canonCheck.valid) issues.push(...canonCheck.issues);
  }

  const tagsCheck = validateStringArray(rawDetail.tags, joinPath(detailPath, 'tags'), true);
  if (!tagsCheck.valid) issues.push(...tagsCheck.issues);

  const briefingCheck = validateStringArray(
    rawDetail.publicBriefing,
    joinPath(detailPath, 'publicBriefing'),
    false,
  );
  if (!briefingCheck.valid) issues.push(...briefingCheck.issues);

  const scopeCheck = validateStringArray(
    rawDetail.investigationScope,
    joinPath(detailPath, 'investigationScope'),
    true,
  );
  if (!scopeCheck.valid) issues.push(...scopeCheck.issues);

  // Nested allowlist: metrics
  const metricsPath = joinPath(detailPath, 'metrics');
  const rawMetrics = rawDetail.metrics;
  let projectedMetrics: CaseMetrics | null = null;
  if (!isPlainObject(rawMetrics)) {
    issues.push(
      createIssue('INVALID_PLAIN_OBJECT', 'error', metricsPath, 'metrics must be a plain object.'),
    );
  } else {
    const metricsAllow = validateAllowlistKeys(rawMetrics, CASE_METRICS_ALLOWLIST, metricsPath);
    if (!metricsAllow.valid) issues.push(...metricsAllow.issues);

    const durCheck = validateNonEmptyString(
      rawMetrics.estimatedDuration,
      joinPath(metricsPath, 'estimatedDuration'),
    );
    if (!durCheck.valid) issues.push(...durCheck.issues);

    for (const numField of ['characterCount', 'missionCount', 'evidenceCount'] as const) {
      const val = rawMetrics[numField];
      if (val !== undefined && (typeof val !== 'number' || !Number.isInteger(val) || val < 0)) {
        issues.push(
          createIssue(
            'INVALID_METRIC_COUNT',
            'error',
            joinPath(metricsPath, numField),
            `${numField} must be a non-negative integer.`,
          ),
        );
      }
    }

    if (metricsAllow.valid && durCheck.valid && durCheck.value) {
      projectedMetrics = {
        ...(typeof rawMetrics.characterCount === 'number'
          ? { characterCount: rawMetrics.characterCount }
          : {}),
        ...(typeof rawMetrics.missionCount === 'number'
          ? { missionCount: rawMetrics.missionCount }
          : {}),
        ...(typeof rawMetrics.evidenceCount === 'number'
          ? { evidenceCount: rawMetrics.evidenceCount }
          : {}),
        estimatedDuration: durCheck.value,
      };
    }
  }

  // Nested allowlist: playModesNotice
  const noticePath = joinPath(detailPath, 'playModesNotice');
  const rawNotice = rawDetail.playModesNotice;
  let projectedNotice: PublishedPublicCaseDetailDTO['playModesNotice'] | null = null;
  if (!isPlainObject(rawNotice)) {
    issues.push(
      createIssue(
        'INVALID_PLAIN_OBJECT',
        'error',
        noticePath,
        'playModesNotice must be a plain object.',
      ),
    );
  } else {
    const noticeAllow = validateAllowlistKeys(rawNotice, PLAY_MODES_NOTICE_ALLOWLIST, noticePath);
    if (!noticeAllow.valid) issues.push(...noticeAllow.issues);

    const supCheck = validateNonEmptyString(
      rawNotice.supportedNow,
      joinPath(noticePath, 'supportedNow'),
    );
    const guestCheck = validateNonEmptyString(
      rawNotice.guestNote,
      joinPath(noticePath, 'guestNote'),
    );
    const accCheck = validateNonEmptyString(
      rawNotice.accountNote,
      joinPath(noticePath, 'accountNote'),
    );
    if (!supCheck.valid) issues.push(...supCheck.issues);
    if (!guestCheck.valid) issues.push(...guestCheck.issues);
    if (!accCheck.valid) issues.push(...accCheck.issues);

    if (noticeAllow.valid && supCheck.value && guestCheck.value && accCheck.value) {
      projectedNotice = {
        supportedNow: supCheck.value,
        guestNote: guestCheck.value,
        accountNote: accCheck.value,
      };
    }
  }

  // Nested allowlist: publicCharacters[]
  const charsPath = joinPath(detailPath, 'publicCharacters');
  const rawChars = rawDetail.publicCharacters;
  const projectedCharacters: PublishedPublicCharacterDTO[] = [];
  if (!Array.isArray(rawChars)) {
    issues.push(
      createIssue('INVALID_ARRAY_TYPE', 'error', charsPath, 'publicCharacters must be an array.'),
    );
  } else {
    for (let i = 0; i < rawChars.length; i += 1) {
      const charCheck = validatePlayerCharacterProjection(rawChars[i], `${charsPath}[${i}]`);
      if (!charCheck.valid || !charCheck.value) {
        issues.push(...charCheck.issues);
      } else {
        projectedCharacters.push(charCheck.value);
      }
    }
  }

  if (hasErrors(issues) || !projectedMetrics || !projectedNotice) {
    return validationFailure(issues);
  }

  // Return brand-new detached PublishedPublicSnapshotDTO (zero references to input)
  return validationSuccess({
    caseDetail: {
      id: rawDetail.id as string,
      slug: rawDetail.slug as string,
      code: rawDetail.code as string,
      title: rawDetail.title as string,
      ...(typeof rawDetail.subtitle === 'string'
        ? { subtitle: rawDetail.subtitle }
        : {}),
      ...(typeof rawDetail.version === 'string'
        ? { version: rawDetail.version }
        : {}),
      status: rawDetail.status as CaseCatalogueStatus,
      difficulty: rawDetail.difficulty as CaseDifficulty,
      locationLabel: rawDetail.locationLabel as string,
      eraLabel: rawDetail.eraLabel as string,
      teaser: rawDetail.teaser as string,
      coverCaption: rawDetail.coverCaption as string,
      coverAssetHint: rawDetail.coverAssetHint as string,
      ...(typeof rawDetail.coverAssetUrl === 'string'
        ? { coverAssetUrl: rawDetail.coverAssetUrl }
        : {}),
      ...(validatedCoverAsset !== undefined
        ? { coverAsset: validatedCoverAsset }
        : {}),
      ...(typeof rawDetail.featured === 'boolean'
        ? { featured: rawDetail.featured }
        : {}),
      tags: tagsCheck.value ?? [],
      metrics: projectedMetrics,
      publicBriefing: briefingCheck.value ?? [],
      investigationScope: scopeCheck.value ?? [],
      publicCharacters: projectedCharacters,
      playModesNotice: projectedNotice,
      ...(typeof rawDetail.canonNotice === 'string'
        ? { canonNotice: rawDetail.canonNotice }
        : {}),
    },
  });
}
