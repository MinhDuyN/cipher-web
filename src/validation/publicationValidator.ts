import type { PublicationStatus } from '@/types/domain/case';
import type { PublicCharacterProfile } from '@/types/domain/character';
import type {
  AssetRecord,
  EvidenceDefinition,
  MissionDefinition,
  OwnerMissionAnswerKey,
} from '@/types/domain/ownerContracts';
import type {
  CategoryValidationSummary,
  PublicationValidationCategory,
  PublicationValidationIssue,
  PublicationValidationReport,
} from '@/types/domain/publicationValidation';
import {
  PUBLICATION_LIFECYCLE_RULES,
  type CaseVersionState,
  type DraftCaseVersion,
} from '@/types/domain/versioning';
import {
  validateAssetRecord,
  type ReleaseTarget,
} from '@/validation/assetValidator';
import { validatePublishedPublicSnapshot } from '@/validation/ownerDtoProjection';
import {
  isPlainObject,
  validateIdentifier,
  validateNonEmptyString,
} from '@/validation/primitives';
import { validateUnlockRulesForCaseVersion } from '@/validation/unlockRuleValidator';
import {
  createIssue,
  hasErrors,
  validationFailure,
  validationSuccess,
  type ValidationIssue,
  type ValidationResult,
} from '@/validation/validationTypes';

/**
 * Unified Publication & Lifecycle Validation (Task A5.5).
 *
 * Integrates:
 * - Lifecycle transition & review_locked / immutability checks (A2)
 * - Free-form versionLabel uniqueness within the same Case
 * - Clone-to-Draft invariants validation
 * - Structural, Reference, Unlock Dependency (A5.3), Asset Readiness (A5.2),
 *   and Security Projection (A5.4) checks into PublicationValidationReport.
 */

export const MAX_VERSION_LABEL_LENGTH = 64;

const VALID_PUBLICATION_STATUSES: ReadonlySet<PublicationStatus> = new Set([
  'draft',
  'review',
  'published',
  'archived',
]);

function isValidPublicationStatus(value: unknown): value is PublicationStatus {
  return (
    typeof value === 'string' &&
    VALID_PUBLICATION_STATUSES.has(value as PublicationStatus) &&
    Object.prototype.hasOwnProperty.call(PUBLICATION_LIFECYCLE_RULES, value)
  );
}

export function canMutateVersion(status: PublicationStatus): boolean {
  if (!isValidPublicationStatus(status)) {
    return false;
  }
  return PUBLICATION_LIFECYCLE_RULES[status].mutationPolicy === 'mutable';
}

export function validateVersionTransition(
  from: PublicationStatus,
  to: PublicationStatus,
  path = 'transition',
): ValidationResult<{ readonly from: PublicationStatus; readonly to: PublicationStatus }> {
  if (!isValidPublicationStatus(from) || !isValidPublicationStatus(to)) {
    return validationFailure([
      createIssue(
        'INVALID_PUBLICATION_STATUS',
        'error',
        path,
        `Invalid publication status in transition (${String(from)} -> ${String(to)}).`,
      ),
    ]);
  }

  const rule = PUBLICATION_LIFECYCLE_RULES[from];
  if (!rule.allowedNextStatuses.includes(to)) {
    return validationFailure([
      createIssue(
        'INVALID_VERSION_TRANSITION',
        'error',
        path,
        `Transition "${from} -> ${to}" is not permitted by publication lifecycle rules.`,
      ),
    ]);
  }
  return validationSuccess({ from, to });
}

export function validateVersionLabelUniqueness(
  versionLabel: unknown,
  existingLabelsInCase: readonly string[],
  path = 'versionLabel',
): ValidationResult<string> {
  const strCheck = validateNonEmptyString(versionLabel, path, {
    minLength: 1,
    maxLength: MAX_VERSION_LABEL_LENGTH,
  });
  if (!strCheck.valid || !strCheck.value) {
    return strCheck;
  }

  if (!Array.isArray(existingLabelsInCase)) {
    return validationFailure([
      createIssue(
        'INVALID_EXISTING_LABELS',
        'error',
        path,
        'existingLabelsInCase must be an array of strings.',
      ),
    ]);
  }

  const normalized = strCheck.value.trim().toLowerCase();
  const normalizedExisting = new Set<string>();
  for (let i = 0; i < existingLabelsInCase.length; i += 1) {
    const existing = existingLabelsInCase[i];
    if (typeof existing !== 'string') {
      return validationFailure([
        createIssue(
          'INVALID_EXISTING_LABELS',
          'error',
          `${path}.existingLabelsInCase[${i}]`,
          'Each existing version label must be a string.',
        ),
      ]);
    }
    normalizedExisting.add(existing.trim().toLowerCase());
  }

  if (normalizedExisting.has(normalized)) {
    return validationFailure([
      createIssue(
        'DUPLICATE_VERSION_LABEL',
        'error',
        path,
        `Version label "${strCheck.value}" already exists within this Case.`,
      ),
    ]);
  }

  return validationSuccess(strCheck.value);
}

/**
 * Validates Clone-to-Draft invariants (A2):
 * - Source version must be published or archived and immutable.
 * - Cloned version must have a new ID, point sourceVersionId to source.id,
 *   be in 'draft' status with isImmutable=false, and clear published/snapshot metadata.
 */
export function validateCloneToDraftInvariants(
  source: CaseVersionState,
  cloned: DraftCaseVersion,
  path = 'clone',
): ValidationResult<DraftCaseVersion> {
  if (!isPlainObject(source) || !isPlainObject(cloned)) {
    return validationFailure([
      createIssue(
        'INVALID_PLAIN_OBJECT',
        'error',
        path,
        'Clone-to-Draft validation requires plain object source and cloned records.',
      ),
    ]);
  }

  const issues: ValidationIssue[] = [];

  const sourceIdCheck = validateIdentifier(source.id, `${path}.source.id`);
  if (!sourceIdCheck.valid) issues.push(...sourceIdCheck.issues);

  const clonedIdCheck = validateIdentifier(cloned.id, `${path}.cloned.id`);
  if (!clonedIdCheck.valid) issues.push(...clonedIdCheck.issues);

  if (source.publicationStatus !== 'published' && source.publicationStatus !== 'archived') {
    issues.push(
      createIssue(
        'CLONE_INVALID_SOURCE_STATUS',
        'error',
        `${path}.source`,
        `Clone-to-Draft source must be published or archived (received "${String(source.publicationStatus)}").`,
      ),
    );
  }

  if (source.isImmutable !== true) {
    issues.push(
      createIssue(
        'CLONE_SOURCE_NOT_IMMUTABLE',
        'error',
        `${path}.source.isImmutable`,
        'Clone source version must remain immutable.',
      ),
    );
  }

  if (typeof cloned.id === 'string' && typeof source.id === 'string' && cloned.id === source.id) {
    issues.push(
      createIssue(
        'CLONE_REUSED_VERSION_ID',
        'error',
        `${path}.cloned.id`,
        'Cloned draft must have a new version ID distinct from sourceVersionId.',
      ),
    );
  }

  if (cloned.sourceVersionId !== source.id) {
    issues.push(
      createIssue(
        'CLONE_SOURCE_LINEAGE_MISMATCH',
        'error',
        `${path}.cloned.sourceVersionId`,
        'Cloned draft sourceVersionId must reference source.id.',
      ),
    );
  }

  if (cloned.publicationStatus !== 'draft' || cloned.isImmutable !== false) {
    issues.push(
      createIssue(
        'CLONE_MUST_BE_MUTABLE_DRAFT',
        'error',
        `${path}.cloned.publicationStatus`,
        'Cloned version must be initialized as mutable draft.',
      ),
    );
  }

  if (cloned.publishedAt !== null || cloned.publishedBy !== null || cloned.snapshotId !== null) {
    issues.push(
      createIssue(
        'CLONE_COPIED_PUBLICATION_METADATA',
        'error',
        `${path}.cloned`,
        'Cloned draft must not copy publishedAt, publishedBy, or snapshotId from source.',
      ),
    );
  }

  if (hasErrors(issues)) {
    return validationFailure(issues);
  }
  return validationSuccess(cloned);
}

export interface PublishValidationInput {
  readonly caseVersion: {
    readonly id: string;
    readonly caseId: string;
    readonly versionLabel: string;
    readonly publicationStatus: PublicationStatus;
    readonly isImmutable: boolean;
  };
  readonly existingVersionLabelsInCase: readonly string[];
  readonly releaseTarget: ReleaseTarget;
  readonly caseMetadata: {
    readonly slug: string;
    readonly code: string;
    readonly title: string;
    readonly teaser: string;
    readonly publicBriefing: readonly string[];
  };
  readonly publicCharacters: readonly PublicCharacterProfile[];
  readonly missions: readonly MissionDefinition[];
  readonly answerKeys: readonly OwnerMissionAnswerKey[];
  readonly evidenceItems: readonly EvidenceDefinition[];
  readonly unlockRules: readonly unknown[];
  readonly assets: readonly AssetRecord[];
  readonly endingIds?: readonly string[];
  /** Projected public snapshot payload to verify zero Owner-only leakage. */
  readonly publicSnapshotPayload: unknown;
  readonly validatedAt?: string;
}

const UNLOCK_REF_CODES = new Set([
  'UNLOCK_UNKNOWN_TARGET',
  'UNLOCK_UNKNOWN_MISSION_REF',
  'UNLOCK_UNKNOWN_EVIDENCE_REF',
]);

const UNLOCK_SECURITY_CODES = new Set(['UNLOCK_UNKNOWN_OPERATOR']);

const ASSET_SECURITY_CODES = new Set([
  'ASSET_DEC003_STORAGE_VIOLATION',
  'ASSET_OWNER_ONLY_PUBLIC_STORAGE',
  'ASSET_LOCAL_PATH_FORBIDDEN',
]);

function pushPubIssue(
  list: PublicationValidationIssue[],
  category: PublicationValidationCategory,
  issue: ValidationIssue,
  entityType?: PublicationValidationIssue['entityType'],
  entityId?: string,
): void {
  list.push({
    code: issue.code,
    category,
    severity: issue.severity,
    message: issue.message,
    entityType,
    entityId,
    fieldPath: issue.path || undefined,
  });
}

function summarizeReport(
  caseVersionId: string,
  validatedAt: string | undefined,
  issues: PublicationValidationIssue[],
): PublicationValidationReport {
  const summary: Record<PublicationValidationCategory, CategoryValidationSummary> = {
    structural: { errors: 0, warnings: 0 },
    reference: { errors: 0, warnings: 0 },
    unlock_dependency: { errors: 0, warnings: 0 },
    asset_readiness: { errors: 0, warnings: 0 },
    security: { errors: 0, warnings: 0 },
  };

  let totalErrors = 0;
  for (const issue of issues) {
    const bucket = summary[issue.category];
    if (issue.severity === 'error') {
      totalErrors += 1;
      summary[issue.category] = { ...bucket, errors: bucket.errors + 1 };
    } else {
      summary[issue.category] = { ...bucket, warnings: bucket.warnings + 1 };
    }
  }

  return {
    caseVersionId,
    validatedAt:
      typeof validatedAt === 'string' && validatedAt.trim().length > 0
        ? validatedAt
        : new Date().toISOString(),
    canPublish: totalErrors === 0,
    summary,
    issues,
  };
}

/**
 * Unified pre-publish validator producing the canonical A2 PublicationValidationReport
 * across all 5 categories: structural, reference, unlock_dependency, asset_readiness, security.
 *
 * Runtime safety invariant:
 * - Never trusts TypeScript compile-time types on untrusted/imported payloads.
 * - Never throws TypeError on null, non-object, unknown enum, or non-array fields;
 *   always returns a deterministic PublicationValidationReport with canPublish=false.
 */
export function validateCaseVersionForPublish(
  input: PublishValidationInput,
): PublicationValidationReport {
  const issues: PublicationValidationIssue[] = [];

  if (!isPlainObject(input)) {
    pushPubIssue(
      issues,
      'structural',
      createIssue(
        'INVALID_PLAIN_OBJECT',
        'error',
        'input',
        'PublishValidationInput must be a plain object.',
      ),
      'case_version',
    );
    return summarizeReport('unknown-case-version', undefined, issues);
  }

  const rawCaseVersion = (input as Record<string, unknown>).caseVersion;
  const rawCaseMetadata = (input as Record<string, unknown>).caseMetadata;
  const fallbackVersionId =
    isPlainObject(rawCaseVersion) && typeof rawCaseVersion.id === 'string'
      ? rawCaseVersion.id
      : 'unknown-case-version';
  const fallbackCaseId =
    isPlainObject(rawCaseVersion) && typeof rawCaseVersion.caseId === 'string'
      ? rawCaseVersion.caseId
      : undefined;

  if (!isPlainObject(rawCaseVersion)) {
    pushPubIssue(
      issues,
      'structural',
      createIssue(
        'INVALID_PLAIN_OBJECT',
        'error',
        'caseVersion',
        'caseVersion must be a plain object.',
      ),
      'case_version',
    );
  } else {
    for (const field of ['id', 'caseId'] as const) {
      const idCheck = validateIdentifier(rawCaseVersion[field], `caseVersion.${field}`);
      if (!idCheck.valid) {
        for (const issue of idCheck.issues) {
          pushPubIssue(issues, 'structural', issue, 'case_version', fallbackVersionId);
        }
      }
    }

    // 1. STRUCTURAL & LIFECYCLE VALIDATION
    const pubStatus = rawCaseVersion.publicationStatus as PublicationStatus;
    const transitionCheck = validateVersionTransition(
      pubStatus,
      'published',
      'caseVersion.publicationStatus',
    );
    if (!transitionCheck.valid) {
      for (const issue of transitionCheck.issues) {
        pushPubIssue(issues, 'structural', issue, 'case_version', fallbackVersionId);
      }
    }

    if (isValidPublicationStatus(pubStatus)) {
      const expectedImmutable = pubStatus === 'published' || pubStatus === 'archived';
      if (rawCaseVersion.isImmutable !== expectedImmutable) {
        pushPubIssue(
          issues,
          'structural',
          createIssue(
            'STRUCT_IMMUTABILITY_FLAG_MISMATCH',
            'error',
            'caseVersion.isImmutable',
            `CaseVersion status "${pubStatus}" requires isImmutable=${String(expectedImmutable)}.`,
          ),
          'case_version',
          fallbackVersionId,
        );
      }
    }

    const labelCheck = validateVersionLabelUniqueness(
      rawCaseVersion.versionLabel,
      input.existingVersionLabelsInCase,
      'caseVersion.versionLabel',
    );
    if (!labelCheck.valid) {
      for (const issue of labelCheck.issues) {
        pushPubIssue(issues, 'structural', issue, 'case_version', fallbackVersionId);
      }
    }
  }

  if (
    input.releaseTarget !== 'catalogue_preview' &&
    input.releaseTarget !== 'live_gameplay'
  ) {
    pushPubIssue(
      issues,
      'structural',
      createIssue(
        'INVALID_RELEASE_TARGET',
        'error',
        'releaseTarget',
        `releaseTarget must be "catalogue_preview" or "live_gameplay" (received "${String(input.releaseTarget)}").`,
      ),
      'case_version',
      fallbackVersionId,
    );
  }

  if (!isPlainObject(rawCaseMetadata)) {
    pushPubIssue(
      issues,
      'structural',
      createIssue(
        'INVALID_PLAIN_OBJECT',
        'error',
        'caseMetadata',
        'caseMetadata must be a plain object.',
      ),
      'case',
      fallbackCaseId,
    );
  } else {
    for (const field of ['slug', 'code'] as const) {
      const idCheck = validateIdentifier(rawCaseMetadata[field], `caseMetadata.${field}`);
      if (!idCheck.valid) {
        for (const issue of idCheck.issues) {
          pushPubIssue(issues, 'structural', issue, 'case', fallbackCaseId);
        }
      }
    }

    for (const field of ['title', 'teaser'] as const) {
      const strCheck = validateNonEmptyString(rawCaseMetadata[field], `caseMetadata.${field}`);
      if (!strCheck.valid) {
        for (const issue of strCheck.issues) {
          pushPubIssue(issues, 'structural', issue, 'case', fallbackCaseId);
        }
      }
    }

    if (!Array.isArray(rawCaseMetadata.publicBriefing)) {
      pushPubIssue(
        issues,
        'structural',
        createIssue(
          'INVALID_ARRAY_TYPE',
          'error',
          'caseMetadata.publicBriefing',
          'caseMetadata.publicBriefing must be an array of non-empty strings.',
        ),
        'case',
        fallbackCaseId,
      );
    } else if (rawCaseMetadata.publicBriefing.length === 0) {
      pushPubIssue(
        issues,
        'structural',
        createIssue(
          'STRUCT_REQUIRED_CASE_METADATA',
          'error',
          'caseMetadata.publicBriefing',
          'Case must include at least one publicBriefing paragraph.',
        ),
        'case',
        fallbackCaseId,
      );
    } else {
      for (let i = 0; i < rawCaseMetadata.publicBriefing.length; i += 1) {
        const paraCheck = validateNonEmptyString(
          rawCaseMetadata.publicBriefing[i],
          `caseMetadata.publicBriefing[${i}]`,
        );
        if (!paraCheck.valid) {
          for (const issue of paraCheck.issues) {
            pushPubIssue(issues, 'structural', issue, 'case', fallbackCaseId);
          }
        }
      }
    }
  }

  const evidenceItems = Array.isArray(input.evidenceItems) ? input.evidenceItems : null;
  const missions = Array.isArray(input.missions) ? input.missions : null;
  const publicCharacters = Array.isArray(input.publicCharacters)
    ? input.publicCharacters
    : null;
  const answerKeys = Array.isArray(input.answerKeys) ? input.answerKeys : null;
  const assets = Array.isArray(input.assets) ? input.assets : null;
  const unlockRules = Array.isArray(input.unlockRules) ? input.unlockRules : null;

  for (const [label, arr] of [
    ['evidenceItems', evidenceItems],
    ['missions', missions],
    ['publicCharacters', publicCharacters],
    ['answerKeys', answerKeys],
    ['assets', assets],
    ['unlockRules', unlockRules],
  ] as const) {
    if (arr === null) {
      pushPubIssue(
        issues,
        'structural',
        createIssue('INVALID_ARRAY_TYPE', 'error', label, `${label} must be an array.`),
        'case_version',
        fallbackVersionId,
      );
    }
  }

  if (missions !== null && missions.length === 0) {
    pushPubIssue(
      issues,
      'structural',
      createIssue(
        'STRUCT_MIN_ENTITY_COUNTS',
        'error',
        'missions',
        'Published CaseVersion must contain at least one mission.',
      ),
      'case_version',
      fallbackVersionId,
    );
  }

  if (evidenceItems !== null && evidenceItems.length === 0) {
    pushPubIssue(
      issues,
      'structural',
      createIssue(
        'STRUCT_MIN_ENTITY_COUNTS',
        'error',
        'evidenceItems',
        'Published CaseVersion must contain at least one evidence item.',
      ),
      'case_version',
      fallbackVersionId,
    );
  }

  // Unique evidence codes & valid identifiers
  const evidenceCodeSet = new Set<string>();
  const validEvidenceObjects: Record<string, unknown>[] = [];
  const safeEvidenceForUnlock: Pick<
    EvidenceDefinition,
    'id' | 'code' | 'unlockRuleId' | 'isOptional'
  >[] = [];
  if (evidenceItems !== null) {
    for (let i = 0; i < evidenceItems.length; i += 1) {
      const ev = evidenceItems[i];
      if (!isPlainObject(ev)) {
        pushPubIssue(
          issues,
          'structural',
          createIssue(
            'INVALID_PLAIN_OBJECT',
            'error',
            `evidenceItems[${i}]`,
            'Evidence item must be a plain object.',
          ),
          'evidence',
        );
        continue;
      }

      const evIdCheck = validateIdentifier(ev.id, `evidenceItems[${i}].id`);
      if (!evIdCheck.valid) {
        for (const issue of evIdCheck.issues) {
          pushPubIssue(issues, 'structural', issue, 'evidence');
        }
      }
      const evCodeCheck = validateIdentifier(ev.code, `evidenceItems[${i}].code`);
      if (!evCodeCheck.valid) {
        for (const issue of evCodeCheck.issues) {
          pushPubIssue(
            issues,
            'structural',
            issue,
            'evidence',
            typeof ev.id === 'string' ? ev.id : undefined,
          );
        }
      } else if (typeof ev.code === 'string') {
        if (evidenceCodeSet.has(ev.code)) {
          pushPubIssue(
            issues,
            'structural',
            createIssue(
              'STRUCT_UNIQUE_EVIDENCE_CODES',
              'error',
              `evidence.${String(ev.id)}.code`,
              `Duplicate evidence code "${ev.code}" within CaseVersion.`,
            ),
            'evidence',
            typeof ev.id === 'string' ? ev.id : undefined,
          );
        }
        evidenceCodeSet.add(ev.code);
      }

      validEvidenceObjects.push(ev);
      if (typeof ev.id === 'string' && ev.id.length > 0 && typeof ev.code === 'string') {
        safeEvidenceForUnlock.push({
          id: ev.id,
          code: ev.code,
          unlockRuleId: typeof ev.unlockRuleId === 'string' ? ev.unlockRuleId : null,
          ...(typeof ev.isOptional === 'boolean' ? { isOptional: ev.isOptional } : {}),
        });
      }
    }
  }

  // Unique positive mission stage numbers & valid identifiers
  const stageSet = new Set<number>();
  const missionIds = new Set<string>();
  const safeMissionsForUnlock: Pick<
    MissionDefinition,
    'id' | 'unlockRuleId' | 'isOptional'
  >[] = [];
  if (missions !== null) {
    for (let i = 0; i < missions.length; i += 1) {
      const mission = missions[i];
      if (!isPlainObject(mission)) {
        pushPubIssue(
          issues,
          'structural',
          createIssue(
            'INVALID_PLAIN_OBJECT',
            'error',
            `missions[${i}]`,
            'Mission definition must be a plain object.',
          ),
          'mission',
        );
        continue;
      }

      const mIdCheck = validateIdentifier(mission.id, `missions[${i}].id`);
      if (!mIdCheck.valid) {
        for (const issue of mIdCheck.issues) {
          pushPubIssue(issues, 'structural', issue, 'mission');
        }
      }

      const mId = typeof mission.id === 'string' ? mission.id : `index-${i}`;
      const stageNumber = mission.stageNumber;
      if (typeof stageNumber !== 'number' || !Number.isInteger(stageNumber) || stageNumber < 1) {
        pushPubIssue(
          issues,
          'structural',
          createIssue(
            'STRUCT_UNIQUE_MISSION_STAGES',
            'error',
            `missions.${mId}.stageNumber`,
            `Mission "${mId}" must have a positive integer stageNumber.`,
          ),
          'mission',
          mId,
        );
      } else {
        if (stageSet.has(stageNumber)) {
          pushPubIssue(
            issues,
            'structural',
            createIssue(
              'STRUCT_UNIQUE_MISSION_STAGES',
              'error',
              `missions.${mId}.stageNumber`,
              `Duplicate mission stageNumber ${stageNumber}.`,
            ),
            'mission',
            mId,
          );
        }
        stageSet.add(stageNumber);
      }

      if (typeof mission.id === 'string' && mission.id.length > 0) {
        missionIds.add(mission.id);
        safeMissionsForUnlock.push({
          id: mission.id,
          unlockRuleId:
            typeof mission.unlockRuleId === 'string' ? mission.unlockRuleId : null,
          ...(typeof mission.isOptional === 'boolean'
            ? { isOptional: mission.isOptional }
            : {}),
        });
      }
    }
  }

  // 2. REFERENCE VALIDATION (Assets, Characters, Answer Keys)
  const assetIds = new Set<string>();
  if (assets !== null) {
    for (const a of assets) {
      if (isPlainObject(a) && typeof a.id === 'string') {
        assetIds.add(a.id);
      }
    }
  }

  const characterIds = new Set<string>();
  if (publicCharacters !== null) {
    for (let i = 0; i < publicCharacters.length; i += 1) {
      const char = publicCharacters[i];
      if (!isPlainObject(char)) {
        pushPubIssue(
          issues,
          'structural',
          createIssue(
            'INVALID_PLAIN_OBJECT',
            'error',
            `publicCharacters[${i}]`,
            'PublicCharacterProfile must be a plain object.',
          ),
          'character',
        );
        continue;
      }
      if (typeof char.id === 'string') {
        characterIds.add(char.id);
      }
      if (
        typeof char.portraitAssetId === 'string' &&
        char.portraitAssetId.length > 0 &&
        !assetIds.has(char.portraitAssetId)
      ) {
        pushPubIssue(
          issues,
          'reference',
          createIssue(
            'REF_CHARACTER_PORTRAIT_EXISTS',
            'error',
            `publicCharacters.${String(char.id)}.portraitAssetId`,
            `Character "${String(char.code)}" references missing portraitAssetId "${char.portraitAssetId}".`,
          ),
          'character',
          typeof char.id === 'string' ? char.id : undefined,
        );
      }
    }
  }

  for (let i = 0; i < validEvidenceObjects.length; i += 1) {
    const ev = validEvidenceObjects[i];
    const rawAssetIds = ev.assetIds;
    if (!Array.isArray(rawAssetIds)) {
      pushPubIssue(
        issues,
        'structural',
        createIssue(
          'INVALID_ARRAY_TYPE',
          'error',
          `evidence.${String(ev.id)}.assetIds`,
          'Evidence assetIds must be an array.',
        ),
        'evidence',
        typeof ev.id === 'string' ? ev.id : undefined,
      );
      continue;
    }
    for (const assetId of rawAssetIds) {
      if (typeof assetId !== 'string' || !assetIds.has(assetId)) {
        pushPubIssue(
          issues,
          'reference',
          createIssue(
            'REF_EVIDENCE_ASSETS_EXIST',
            'error',
            `evidence.${String(ev.id)}.assetIds`,
            `Evidence "${String(ev.code)}" references missing assetId "${String(assetId)}".`,
          ),
          'evidence',
          typeof ev.id === 'string' ? ev.id : undefined,
        );
      }
    }
  }

  if (answerKeys !== null) {
    for (let i = 0; i < answerKeys.length; i += 1) {
      const key = answerKeys[i];
      if (!isPlainObject(key)) {
        pushPubIssue(
          issues,
          'structural',
          createIssue(
            'INVALID_PLAIN_OBJECT',
            'error',
            `answerKeys[${i}]`,
            'Answer key must be a plain object.',
          ),
          'mission',
        );
        continue;
      }

      const keyMissionId =
        typeof key.missionId === 'string' ? key.missionId : `invalid-mission-${i}`;
      if (typeof key.missionId !== 'string' || !missionIds.has(key.missionId)) {
        pushPubIssue(
          issues,
          'reference',
          createIssue(
            'REF_ANSWER_KEY_TARGETS_EXIST',
            'error',
            `answerKeys.${keyMissionId}`,
            `Answer key references unknown missionId "${String(key.missionId)}".`,
          ),
          'mission',
          keyMissionId,
        );
      }

      if (!Array.isArray(key.expectedSuspectIds)) {
        pushPubIssue(
          issues,
          'structural',
          createIssue(
            'INVALID_ARRAY_TYPE',
            'error',
            `answerKeys.${keyMissionId}.expectedSuspectIds`,
            'expectedSuspectIds must be an array.',
          ),
          'mission',
          keyMissionId,
        );
      } else {
        for (const suspectId of key.expectedSuspectIds) {
          if (typeof suspectId !== 'string' || !characterIds.has(suspectId)) {
            pushPubIssue(
              issues,
              'reference',
              createIssue(
                'REF_ANSWER_KEY_TARGETS_EXIST',
                'error',
                `answerKeys.${keyMissionId}.expectedSuspectIds`,
                `Answer key references unknown suspect character ID "${String(suspectId)}".`,
              ),
              'mission',
              keyMissionId,
            );
          }
        }
      }

      if (!Array.isArray(key.expectedEvidenceCodes)) {
        pushPubIssue(
          issues,
          'structural',
          createIssue(
            'INVALID_ARRAY_TYPE',
            'error',
            `answerKeys.${keyMissionId}.expectedEvidenceCodes`,
            'expectedEvidenceCodes must be an array.',
          ),
          'mission',
          keyMissionId,
        );
      } else {
        for (const evCode of key.expectedEvidenceCodes) {
          if (typeof evCode !== 'string' || !evidenceCodeSet.has(evCode)) {
            pushPubIssue(
              issues,
              'reference',
              createIssue(
                'REF_ANSWER_KEY_TARGETS_EXIST',
                'error',
                `answerKeys.${keyMissionId}.expectedEvidenceCodes`,
                `Answer key references unknown evidence code "${String(evCode)}".`,
              ),
              'mission',
              keyMissionId,
            );
          }
        }
      }
    }
  }

  // 3. UNLOCK DEPENDENCY VALIDATION (A5.3)
  const safeEndingIds = Array.isArray(input.endingIds)
    ? input.endingIds.filter((id): id is string => typeof id === 'string')
    : undefined;

  if (unlockRules !== null) {
    const unlockResult = validateUnlockRulesForCaseVersion({
      rules: unlockRules,
      missions: safeMissionsForUnlock,
      evidenceItems: safeEvidenceForUnlock,
      endingIds: safeEndingIds,
    });

    for (const issue of unlockResult.issues) {
      const category: PublicationValidationCategory = UNLOCK_SECURITY_CODES.has(issue.code)
        ? 'security'
        : UNLOCK_REF_CODES.has(issue.code)
          ? 'reference'
          : 'unlock_dependency';
      pushPubIssue(issues, category, issue, 'unlock_rule');
    }
  }

  // 4. ASSET READINESS & DEC-003 VALIDATION (A5.2)
  const effectiveReleaseTarget: ReleaseTarget =
    input.releaseTarget === 'catalogue_preview' ? 'catalogue_preview' : 'live_gameplay';
  if (assets !== null) {
    for (let i = 0; i < assets.length; i += 1) {
      const asset = assets[i];
      const isRequired =
        !isPlainObject(asset) || asset.visibility !== 'owner_only';
      const assetResult = validateAssetRecord(asset, `assets[${i}]`, {
        releaseTarget: effectiveReleaseTarget,
        isRequiredForRelease: isRequired,
      });
      const assetEntityId =
        isPlainObject(asset) && typeof asset.id === 'string' ? asset.id : undefined;
      for (const issue of assetResult.issues) {
        const category: PublicationValidationCategory = ASSET_SECURITY_CODES.has(issue.code)
          ? 'security'
          : 'asset_readiness';
        pushPubIssue(issues, category, issue, 'asset', assetEntityId);
      }
    }
  }

  // 5. SECURITY VALIDATION (A5.4 — Published Public Snapshot Boundary)
  const snapshotSecurity = validatePublishedPublicSnapshot(
    input.publicSnapshotPayload,
    'publicPayload',
  );
  if (!snapshotSecurity.valid) {
    for (const issue of snapshotSecurity.issues) {
      pushPubIssue(issues, 'security', issue, 'snapshot');
    }
  }

  return summarizeReport(fallbackVersionId, input.validatedAt, issues);
}
