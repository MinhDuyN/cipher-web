import type {
  AssetCategory,
  PlayerAssetDeliveryType,
  PlayerAssetRef,
} from '@/types/domain/asset';
import type { AssetVisibility } from '@/types/domain/classification';
import {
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
 * Player-safe Asset Delivery Validation Module (Isolated in Task A6.1 Remediation).
 *
 * Contains ONLY Player-safe PlayerAssetRef validation and URL helpers.
 * Owner-only AssetRecord validation lives in '@/validation/assetValidator'.
 */

const VALID_ASSET_CATEGORIES: ReadonlySet<AssetCategory> = new Set([
  'character',
  'scene',
  'evidence',
  'ui',
  'audio',
]);

const LOCAL_PATH_PATTERNS: readonly RegExp[] = [
  /^[A-Za-z]:[\\/]/,
  /^\\\\/,
  /^file:\/\//i,
  /(^|[\\/])\.\.([\\/]|$)/,
  /^\/(Users|home|var|etc|tmp|opt|mnt)\//i,
];

const RAW_STORAGE_KEY_PATTERN =
  /^(private|owner-only|case-authoring-private|assets|cases|buckets?)\//i;
const INTERNAL_PUBLIC_ASSET_URL_PATTERN =
  /^\/api\/assets\/public\/[A-Za-z0-9_-]+\/[a-z0-9-]+$/;
const INTERNAL_PRIVATE_ASSET_URL_PATTERN =
  /^\/api\/sessions\/[A-Za-z0-9_-]+\/assets\/[a-z0-9-]+\?(?:case=[A-Za-z0-9_-]+&)?expires=\d{13}&token=[a-f0-9]{64}$/;

function joinPath(base: string, segment: string): string {
  return base ? `${base}.${segment}` : segment;
}

export function isLocalFilePath(value: string): boolean {
  return LOCAL_PATH_PATTERNS.some((pattern) => pattern.test(value));
}

export function looksLikeRawStorageKey(value: string): boolean {
  return RAW_STORAGE_KEY_PATTERN.test(value);
}

export interface ValidatePlayerAssetRefOptions {
  /** Expected visibility from context (e.g., 'mission_gated' requires 'private_signed'). */
  readonly expectedVisibility?: AssetVisibility;
  /** Reference epoch ms for expiry checks; defaults to Date.now(). */
  readonly nowMs?: number;
  /** Maximum permitted TTL in milliseconds for short-lived signed URLs; defaults to 24h. */
  readonly maxSignedTtlMs?: number;
}

const DEFAULT_MAX_SIGNED_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours max for short-lived signed URLs

const PLAYER_ASSET_REF_ALLOWLIST = [
  'assetId',
  'category',
  'deliveryType',
  'deliveryUrl',
  'expiresAt',
  'altText',
] as const;

/**
 * Validates a unified PlayerAssetRef delivery contract (DEC-003 / R1).
 * - Strict allowlist: rejects unknown keys and internal asset metadata (storageKey, sourcePath, etc.).
 * - Rejects owner_only visibility outright.
 * - Enforces deliveryType ('public_static' | 'private_signed') consistency with expectedVisibility.
 * - Rejects HTTP, unsafe schemes, raw storage keys, and local filesystem paths in deliveryUrl.
 * - Requires a valid, non-expired, short-lived ISO expiresAt for private_signed assets;
 *   requires expiresAt === null for public_static assets.
 * - Returns a brand-new detached PlayerAssetRef object.
 */
export function validatePlayerAssetRef(
  value: unknown,
  path = 'assetRef',
  options?: ValidatePlayerAssetRefOptions,
): ValidationResult<PlayerAssetRef> {
  if (options?.expectedVisibility === 'owner_only') {
    return validationFailure([
      createIssue(
        'OWNER_ONLY_ASSET_FORBIDDEN_FOR_PLAYER',
        'error',
        path,
        'Owner-only assets must never be delivered as PlayerAssetRef.',
      ),
    ]);
  }

  if (!isPlainObject(value)) {
    return validationFailure([
      createIssue('INVALID_PLAIN_OBJECT', 'error', path, 'Expected a PlayerAssetRef object.'),
    ]);
  }

  const issues: ValidationIssue[] = [];

  if ('storageKey' in value || 'sourcePath' in value || 'approvedBy' in value || 'notes' in value) {
    issues.push(
      createIssue(
        'FORBIDDEN_ASSET_METADATA_IN_PLAYER_REF',
        'error',
        path,
        'PlayerAssetRef must not expose internal storageKey, sourcePath, approvedBy, or notes.',
      ),
    );
  }

  const allowCheck = validateAllowlistKeys(value, PLAYER_ASSET_REF_ALLOWLIST, path);
  if (!allowCheck.valid) {
    issues.push(...allowCheck.issues);
  }

  const assetIdCheck = validateIdentifier(value.assetId, joinPath(path, 'assetId'));
  if (!assetIdCheck.valid) issues.push(...assetIdCheck.issues);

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

  const rawDeliveryType = value.deliveryType;
  const isValidDeliveryType =
    rawDeliveryType === 'public_static' || rawDeliveryType === 'private_signed';
  if (!isValidDeliveryType) {
    issues.push(
      createIssue(
        'INVALID_DELIVERY_TYPE',
        'error',
        joinPath(path, 'deliveryType'),
        'deliveryType must be "public_static" or "private_signed".',
      ),
    );
  } else if (
    options?.expectedVisibility === 'mission_gated' &&
    rawDeliveryType !== 'private_signed'
  ) {
    issues.push(
      createIssue(
        'ASSET_DEC003_DELIVERY_MISMATCH',
        'error',
        joinPath(path, 'deliveryType'),
        'Mission-gated assets must use deliveryType "private_signed" (DEC-003).',
      ),
    );
  } else if (
    options?.expectedVisibility === 'public' &&
    rawDeliveryType !== 'public_static'
  ) {
    issues.push(
      createIssue(
        'ASSET_PUBLIC_DELIVERY_MISMATCH',
        'error',
        joinPath(path, 'deliveryType'),
        'Public assets must use deliveryType "public_static".',
      ),
    );
  }

  const altCheck = validateNonEmptyString(value.altText, joinPath(path, 'altText'));
  if (!altCheck.valid) issues.push(...altCheck.issues);

  const rawUrl = value.deliveryUrl;
  if (typeof rawUrl === 'string') {
    if (isLocalFilePath(rawUrl)) {
      issues.push(
        createIssue(
          'ASSET_LOCAL_PATH_LEAK',
          'error',
          joinPath(path, 'deliveryUrl'),
          'deliveryUrl must not contain a local filesystem path.',
        ),
      );
    } else if (looksLikeRawStorageKey(rawUrl)) {
      issues.push(
        createIssue(
          'ASSET_STORAGE_KEY_LEAK',
          'error',
          joinPath(path, 'deliveryUrl'),
          'deliveryUrl must not expose a raw storageKey.',
        ),
      );
    } else if (rawUrl.startsWith('/')) {
      const isPublicInternal = INTERNAL_PUBLIC_ASSET_URL_PATTERN.test(rawUrl);
      const isPrivateInternal = INTERNAL_PRIVATE_ASSET_URL_PATTERN.test(rawUrl);
      if (!isPublicInternal && !isPrivateInternal) {
        issues.push(
          createIssue(
            'UNSAFE_INTERNAL_ASSET_URL',
            'error',
            joinPath(path, 'deliveryUrl'),
            'Relative deliveryUrl must point to a recognized same-origin asset endpoint.',
          ),
        );
      } else if (
        (rawDeliveryType === 'public_static' && !isPublicInternal) ||
        (rawDeliveryType === 'private_signed' && !isPrivateInternal)
      ) {
        issues.push(
          createIssue(
            'ASSET_DELIVERY_URL_MISMATCH',
            'error',
            joinPath(path, 'deliveryUrl'),
            'Relative delivery endpoint must match its asset deliveryType.',
          ),
        );
      }
    } else if (!rawUrl.startsWith('/')) {
      const urlCheck = validateSafeHttpsUrl(rawUrl, joinPath(path, 'deliveryUrl'));
      if (!urlCheck.valid) issues.push(...urlCheck.issues);
    }
  } else {
    issues.push(
      createIssue(
        'INVALID_URL_TYPE',
        'error',
        joinPath(path, 'deliveryUrl'),
        'deliveryUrl must be a valid HTTPS URL string.',
      ),
    );
  }

  const effectiveDeliveryType: PlayerAssetDeliveryType | null = isValidDeliveryType
    ? rawDeliveryType
    : options?.expectedVisibility === 'mission_gated'
      ? 'private_signed'
      : options?.expectedVisibility === 'public'
        ? 'public_static'
        : null;

  const expiresAt = value.expiresAt;
  if (effectiveDeliveryType === 'private_signed') {
    if (typeof expiresAt !== 'string' || expiresAt.trim().length === 0) {
      issues.push(
        createIssue(
          'PRIVATE_ASSET_MISSING_EXPIRY',
          'error',
          joinPath(path, 'expiresAt'),
          'Private signed asset URLs must include an ISO expiresAt timestamp (DEC-003).',
        ),
      );
    } else {
      const parsedMs = Date.parse(expiresAt);
      if (Number.isNaN(parsedMs)) {
        issues.push(
          createIssue(
            'PRIVATE_ASSET_INVALID_EXPIRY',
            'error',
            joinPath(path, 'expiresAt'),
            'expiresAt must be a valid ISO-8601 timestamp.',
          ),
        );
      } else {
        const nowMs = options?.nowMs ?? Date.now();
        const maxTtl = options?.maxSignedTtlMs ?? DEFAULT_MAX_SIGNED_TTL_MS;
        if (parsedMs <= nowMs) {
          issues.push(
            createIssue(
              'PRIVATE_ASSET_EXPIRED',
              'error',
              joinPath(path, 'expiresAt'),
              'Signed URL expiresAt is already expired.',
            ),
          );
        } else if (parsedMs - nowMs > maxTtl) {
          issues.push(
            createIssue(
              'PRIVATE_ASSET_EXPIRY_TOO_LONG',
              'error',
              joinPath(path, 'expiresAt'),
              'Signed URL expiry exceeds maximum short-lived TTL policy (DEC-003).',
            ),
          );
        }
      }
    }
  } else if (effectiveDeliveryType === 'public_static') {
    if (expiresAt !== null) {
      issues.push(
        createIssue(
          'PUBLIC_ASSET_EXPIRY_MUST_BE_NULL',
          'error',
          joinPath(path, 'expiresAt'),
          'Public static assets must have expiresAt set to null.',
        ),
      );
    }
  }

  if (hasErrors(issues) || !isValidDeliveryType) {
    return validationFailure(issues);
  }

  if (rawDeliveryType === 'private_signed') {
    return validationSuccess({
      assetId: value.assetId as string,
      category: category as AssetCategory,
      deliveryType: 'private_signed',
      deliveryUrl: rawUrl as string,
      expiresAt: expiresAt as string,
      altText: value.altText as string,
    });
  }

  return validationSuccess({
    assetId: value.assetId as string,
    category: category as AssetCategory,
    deliveryType: 'public_static',
    deliveryUrl: rawUrl as string,
    expiresAt: null,
    altText: value.altText as string,
  });
}

/**
 * Safe UI helper: returns deliveryUrl ONLY if the asset reference passes runtime validation.
 */
export function getValidatedAssetDeliveryUrl(
  asset: unknown,
  options?: ValidatePlayerAssetRefOptions,
): string | null {
  const result = validatePlayerAssetRef(asset, 'asset', options);
  return result.valid && result.value ? result.value.deliveryUrl : null;
}
