/**
 * Cipher Data Classification & Access Policy Types (Task A1 / Purified in A6.1 R4).
 *
 * Security principle:
 * - Contains shared classification types and asset enums only (zero runtime Owner metadata).
 * - DATA_CLASSIFICATION_MATRIX lives exclusively in '@/types/domain/ownerContracts'
 *   and is re-exported via '@/types/domain/owner'.
 */

export type DataClassification =
  | 'PUBLIC'
  | 'USER_PRIVATE'
  | 'SYSTEM_PRIVATE'
  | 'OWNER_ONLY';

export type DataAccessActor =
  | 'anonymous'
  | 'guest_player'
  | 'authenticated_player'
  | 'system'
  | 'owner';

export interface DataClassificationPolicy {
  readonly classification: DataClassification;
  readonly purpose: string;
  readonly readableBy: readonly DataAccessActor[];
  readonly writableBy: readonly DataAccessActor[];
  readonly allowedInFrontendBundle: boolean;
  readonly allowedInPlayerApi: boolean;
  readonly examples: readonly string[];
}

/**
 * Asset visibility and storage classes follow the projeSET_MANIFEST.csv
 * and DEC-003 (private object storage + server-authorized signed URLs).
 */
export type AssetVisibility = 'public' | 'mission_gated' | 'owner_only';

export type AssetStorageClass =
  | 'public_static'
  | 'private_object'
  | 'local_source_only';

export type AssetReviewStatus =
  | 'TODO'
  | 'GENERATED'
  | 'REVISION'
  | 'APPROVED'
  | 'EXPORTED';

