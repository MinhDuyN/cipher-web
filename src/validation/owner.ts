/**
 * OWNER_ONLY & Authoring Validation Barrel (Task A5).
 *
 * Security rule:
 * - Player-facing pages and components MUST NOT import from this barrel.
 * - Reserved exclusively for future Owner Admin CMS (Phase A/B) and server-side validation.
 */

export {
  isAssetApproved,
  isAssetReady,
  isLocalFilePath,
  looksLikeRawStorageKey,
  validateAssetRecord,
  validateVisibilityStorageCompatibility,
} from '@/validation/assetValidator';
export type {
  ReleaseTarget,
  ValidateAssetRecordOptions,
} from '@/validation/assetValidator';

export {
  MAX_UNLOCK_DEPTH,
  MAX_UNLOCK_NODES,
  validateUnlockCondition,
  validateUnlockRulesForCaseVersion,
} from '@/validation/unlockRuleValidator';
export type {
  ConditionValidationMeta,
  UnlockGraphValidationInput,
  UnlockGraphValidationOutput,
} from '@/validation/unlockRuleValidator';

export {
  OWNER_FORBIDDEN_FIELDS,
  projectPublishedCaseDetail,
  projectPublishedCharacterProfile,
  projectPublishedPublicSnapshot,
  validatePlayerCharacterProjection,
  validatePublishedPublicSnapshot,
} from '@/validation/ownerDtoProjection';
export type {
  PublishedPublicCaseDetailDTO,
  PublishedPublicCharacterDTO,
  PublishedPublicSnapshotDTO,
} from '@/validation/ownerDtoProjection';

export {
  MAX_VERSION_LABEL_LENGTH,
  canMutateVersion,
  validateCaseVersionForPublish,
  validateCloneToDraftInvariants,
  validateVersionLabelUniqueness,
  validateVersionTransition,
} from '@/validation/publicationValidator';
export type { PublishValidationInput } from '@/validation/publicationValidator';
