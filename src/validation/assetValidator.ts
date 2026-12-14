import type { AssetCategory } from '@/types/domain/asset';
import type {
  AssetReviewStatus,
  AssetStorageClass,
  AssetVisibility,
} from '@/types/domain/classification';
import type { AssetRecord } from '@/types/domain/ownerContracts';
import { isLocalFilePath } from '@/validation/playerAssetValidator';
import {
  isPlainObject,
  validateIdentifier,
  validateNonEmptyString,
} from '@/validation/primitives';
import {
  createIssue,
  hasErrors,
  validationFailure,
  validationSuccess,
  type ValidationIssue,
  type ValidationResult,
} from '@/validation/validationTypes';

export {
  getValidatedAssetDeliveryUrl,
  isLocalFilePath,
  looksLikeRawStorageKey,
  validatePlayerAssetRef,
  type ValidatePlayerAssetRefOptions,
} from '@/validation/playerAssetValidator';

/**
 * Asset Validation Module (Task A5.2).
 *
 * Enforces:
 * - AssetRecord runtime structure validation
 * - Independent readiness vs approval checks (EXPORTED alone does NOT imply Approved)
 * - DEC-003 visibility x storageClass compatibility matrix
 * - Release target policy (catalogue_preview placeholder warnings vs live_gameplay errors)
 * - Storage key and local filesystem path leak detection
 * - PlayerAssetRef HTTPS & short-lived signed URL expiry validation
 */

export type ReleaseTarget = 'catalogue_preview' | 'live_gameplay';

const VALID_ASSET_CATEGORIES: ReadonlySet<AssetCategory> = new Set([
  'character',
  'scene',
  'evidence',
  'ui',
  'audio',
]);

const VALID_ASSET_VISIBILITIES: ReadonlySet<AssetVisibility> = new Set([
  'public',
  'mission_gated',
  'owner_only',
]);

const VALID_STORAGE_CLASSES: ReadonlySet<AssetStorageClass> = new Set([
  'public_static',
  'private_object',
  'local_source_only',
]);

const VALID_REVIEW_STATUSES: ReadonlySet<AssetReviewStatus> = new Set([
  'TODO',
  'GENERATED',
  'REVISION',
  'APPROVED',
  'EXPORTED',
]);

function joinPath(base: string, segment: string): string {
  return base ? `${base}.${segment}` : segment;
}

/**
 * Validates DEC-003 visibility x storageClass compatibility.
 * - public -> public_static only (never expose private_object or local_source_only)
 * - mission_gated -> private_object only (DEC-003; never public_static or local_source_only)
 * - owner_only -> private_object or local_source_only (never public_static)
 */
export function validateVisibilityStorageCompatibility(
  visibility: AssetVisibility,
  storageClass: AssetStorageClass,
  path = '',
): ValidationIssue[] {
  const issues: ValidationIssue[] = [];

  if (visibility === 'mission_gated' && storageClass !== 'private_object') {
    issues.push(
      createIssue(
        'ASSET_DEC003_STORAGE_VIOLATION',
        'error',
        joinPath(path, 'storageClass'),
        `Mission-gated asset must use storageClass "private_object" (received "${storageClass}").`,
      ),
    );
  } else if (visibility === 'owner_only' && storageClass === 'public_static') {
    issues.push(
      createIssue(
        'ASSET_OWNER_ONLY_PUBLIC_STORAGE',
        'error',
        joinPath(path, 'storageClass'),
        'Owner-only asset must never use storageClass "public_static".',
      ),
    );
  } else if (visibility === 'public' && storageClass !== 'public_static') {
    issues.push(
      createIssue(
        'ASSET_PUBLIC_STORAGE_MISMATCH',
        'error',
        joinPath(path, 'storageClass'),
        `Public asset must use storageClass "public_static" to avoid exposing private or local storage (received "${storageClass}").`,
      ),
    );
  }

  return issues;
}

/**
 * Independent approval check:
 * Requires explicit approvedBy metadata AND status not in unapproved draft states.
 * Notably, status === 'EXPORTED' without approvedBy is NOT considered approved.
 */
export function isAssetApproved(asset: AssetRecord): boolean {
  const hasApprover =
    typeof asset.approvedBy === 'string' && asset.approvedBy.trim().length > 0;
  const approvedStatus =
    asset.status === 'APPROVED' || asset.status === 'EXPORTED';
  return hasApprover && approvedStatus;
}

/**
 * Independent readiness check:
 * Requires a valid, non-local storageKey and a non-draft/non-revision asset status.
 * Notably, status === 'APPROVED' without a storageKey is NOT ready for delivery.
 */
export function isAssetReady(asset: AssetRecord): boolean {
  const hasValidStorageKey =
    typeof asset.storageKey === 'string' &&
    asset.storageKey.trim().length > 0 &&
    !isLocalFilePath(asset.storageKey);
  const readyStatus =
    asset.status === 'APPROVED' || asset.status === 'EXPORTED';
  const deliverableStorage = asset.storageClass !== 'local_source_only';
  return hasValidStorageKey && readyStatus && deliverableStorage;
}

export interface ValidateAssetRecordOptions {
  readonly releaseTarget?: ReleaseTarget;
  readonly isRequiredForRelease?: boolean;
}

/**
 * Validates an AssetRecord at runtime, enforcing structure, DEC-003 storage rules,
 * independent readiness & approval, and releaseTarget placeholder policy.
 */
export function validateAssetRecord(
  value: unknown,
  path = 'asset',
  options?: ValidateAssetRecordOptions,
): ValidationResult<AssetRecord> {
  if (!isPlainObject(value)) {
    return validationFailure([
      createIssue('INVALID_PLAIN_OBJECT', 'error', path, 'Expected an AssetRecord object.'),
    ]);
  }

  const issues: ValidationIssue[] = [];

  const idCheck = validateIdentifier(value.id, joinPath(path, 'id'));
  if (!idCheck.valid) issues.push(...idCheck.issues);

  const codeCheck = validateIdentifier(value.assetCode, joinPath(path, 'assetCode'));
  if (!codeCheck.valid) issues.push(...codeCheck.issues);

  const filenameCheck = validateNonEmptyString(value.filename, joinPath(path, 'filename'));
  if (!filenameCheck.valid) {
    issues.push(...filenameCheck.issues);
  } else if (filenameCheck.value && isLocalFilePath(filenameCheck.value)) {
    issues.push(
      createIssue(
        'ASSET_LOCAL_PATH_FORBIDDEN',
        'error',
        joinPath(path, 'filename'),
        'Asset filename must not contain a local filesystem path or path traversal.',
      ),
    );
  }

  const caseIdCheck = validateIdentifier(value.caseId, joinPath(path, 'caseId'));
  if (!caseIdCheck.valid) issues.push(...caseIdCheck.issues);

  const versionIdCheck = validateIdentifier(
    value.caseVersionId,
    joinPath(path, 'caseVersionId'),
  );
  if (!versionIdCheck.valid) issues.push(...versionIdCheck.issues);

  const category = value.category;
  if (
    typeof category !== 'string' ||
    !VALID_ASSET_CATEGORIES.has(category as AssetCategory)
  ) {
    issues.push(
      createIssue(
        'INVALID_ASSET_CATEGORY',
        'error',
        joinPath(path, 'category'),
        'Invalid AssetCategory value.',
      ),
    );
  }

  const visibility = value.visibility;
  if (
    typeof visibility !== 'string' ||
    !VALID_ASSET_VISIBILITIES.has(visibility as AssetVisibility)
  ) {
    issues.push(
      createIssue(
        'INVALID_ASSET_VISIBILITY',
        'error',
        joinPath(path, 'visibility'),
        'Invalid AssetVisibility value.',
      ),
    );
  }

  const storageClass = value.storageClass;
  if (
    typeof storageClass !== 'string' ||
    !VALID_STORAGE_CLASSES.has(storageClass as AssetStorageClass)
  ) {
    issues.push(
      createIssue(
        'INVALID_STORAGE_CLASS',
        'error',
        joinPath(path, 'storageClass'),
        'Invalid AssetStorageClass value.',
      ),
    );
  }

  const status = value.status;
  if (
    typeof status !== 'string' ||
    !VALID_REVIEW_STATUSES.has(status as AssetReviewStatus)
  ) {
    issues.push(
      createIssue(
        'INVALID_ASSET_STATUS',
        'error',
        joinPath(path, 'status'),
        'Invalid AssetReviewStatus value.',
      ),
    );
  }

  if (value.storageKey !== null && typeof value.storageKey !== 'string') {
    issues.push(
      createIssue(
        'INVALID_STORAGE_KEY_TYPE',
        'error',
        joinPath(path, 'storageKey'),
        'storageKey must be a string or null.',
      ),
    );
  } else if (typeof value.storageKey === 'string' && isLocalFilePath(value.storageKey)) {
    issues.push(
      createIssue(
        'ASSET_LOCAL_PATH_FORBIDDEN',
        'error',
        joinPath(path, 'storageKey'),
        'storageKey must not be a local filesystem path or contain path traversal.',
      ),
    );
  }

  if (value.approvedBy !== null && typeof value.approvedBy !== 'string') {
    issues.push(
      createIssue(
        'INVALID_APPROVED_BY_TYPE',
        'error',
        joinPath(path, 'approvedBy'),
        'approvedBy must be a string or null.',
      ),
    );
  }

  if (
    typeof visibility === 'string' &&
    VALID_ASSET_VISIBILITIES.has(visibility as AssetVisibility) &&
    typeof storageClass === 'string' &&
    VALID_STORAGE_CLASSES.has(storageClass as AssetStorageClass)
  ) {
    issues.push(
      ...validateVisibilityStorageCompatibility(
        visibility as AssetVisibility,
        storageClass as AssetStorageClass,
        path,
      ),
    );
  }

  if (hasErrors(issues)) {
    return validationFailure(issues);
  }

  const record: AssetRecord = {
    id: value.id as string,
    assetCode: value.assetCode as string,
    filename: value.filename as string,
    category: category as AssetCategory,
    caseId: value.caseId as string,
    caseVersionId: value.caseVersionId as string,
    visibility: visibility as AssetVisibility,
    storageClass: storageClass as AssetStorageClass,
    storageKey: (value.storageKey as string | null) ?? null,
    evidenceId: typeof value.evidenceId === 'string' ? value.evidenceId : null,
    unlockRuleId: typeof value.unlockRuleId === 'string' ? value.unlockRuleId : null,
    status: status as AssetReviewStatus,
    dimensions: typeof value.dimensions === 'string' ? value.dimensions : null,
    format: typeof value.format === 'string' ? value.format : null,
    approvedBy: (value.approvedBy as string | null) ?? null,
    notes: typeof value.notes === 'string' ? value.notes : null,
  };

  // Release-target readiness & approval checks apply to player-facing assets (public / mission_gated)
  const releaseTarget = options?.releaseTarget;
  const isRequired = options?.isRequiredForRelease ?? true;

  if (releaseTarget && record.visibility !== 'owner_only') {
    const approved = isAssetApproved(record);
    const ready = isAssetReady(record);

    if (releaseTarget === 'live_gameplay' && isRequired) {
      if (!approved) {
        issues.push(
          createIssue(
            'ASSET_NOT_APPROVED',
            'error',
            joinPath(path, 'approvedBy'),
            `Asset "${record.assetCode}" is not approved for live gameplay (requires APPROVED/EXPORTED status and non-empty approvedBy).`,
          ),
        );
      }
      if (!ready) {
        issues.push(
          createIssue(
            'ASSET_NOT_READY',
            'error',
            joinPath(path, 'storageKey'),
            `Asset "${record.assetCode}" is not ready for live gameplay (requires valid storageKey and deliverable status).`,
          ),
        );
      }
    } else if (releaseTarget === 'catalogue_preview') {
      if (!approved || !ready) {
        issues.push(
          createIssue(
            'ASSET_PLACEHOLDER_ALLOWED_IN_PREVIEW',
            'warning',
            path,
            `Asset "${record.assetCode}" is incomplete/placeholder; allowed with warning in catalogue_preview only.`,
          ),
        );
      }
    }
  }

  if (hasErrors(issues)) {
    return validationFailure(issues);
  }
  return validationSuccess(record, issues);
}
