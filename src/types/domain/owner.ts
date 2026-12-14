/**
 * OWNER_ONLY & SYSTEM_PRIVATE Authoring Contracts barrel (Task A1).
 *
 * Security rule:
 * - Player-facing pages, components, and public repositories MUST NEVER import from this file.
 * - Reserved exclusively for future Owner-only Admin CMS (Phase A3+) and trusted server code (Phase B).
 */

export { DATA_CLASSIFICATION_MATRIX } from '@/types/domain/ownerContracts';

export type {
  AssetRecord,
  CaseRecord,
  CaseVersionSummary,
  CharacterAuthoringRecord,
  EvidenceDefinition,
  MissionDefinition,
  OwnerCharacterProfile,
  OwnerMissionAnswerKey,
} from '@/types/domain/ownerContracts';
export type {
  UnlockCondition,
  UnlockRuleDefinition,
  UnlockTargetType,
} from '@/types/domain/unlockRule';
export type { OwnerMasterScript } from '@/types/domain/ownerScript';

export {
  CLONE_TO_DRAFT_POLICY,
  PUBLICATION_LIFECYCLE_RULES,
} from '@/types/domain/versioning';
export type {
  AllowedVersionTransition,
  ArchivedCaseVersion,
  CaseVersionState,
  CloneToDraftRequest,
  CloneToDraftResult,
  DraftCaseVersion,
  PublicationLifecycleRule,
  PublishedCaseVersion,
  ReviewCaseVersion,
  VersionMutationPolicy,
  VersionTransitionRequest,
  VersionTransitionResult,
} from '@/types/domain/versioning';

export {
  SNAPSHOT_CANONICALIZATION_POLICY,
  SNAPSHOT_SCHEMA_VERSION,
} from '@/types/domain/snapshot';
export type {
  PublishedPublicSnapshot,
  PublishedServerRuntimeSnapshot,
  PublishedSnapshotEnvelope,
  SnapshotChecksumAlgorithm,
  SnapshotSchemaVersion,
} from '@/types/domain/snapshot';

export { PUBLICATION_VALIDATION_RULES } from '@/types/domain/publicationValidation';
export type {
  CategoryValidationSummary,
  PublicationValidationCategory,
  PublicationValidationIssue,
  PublicationValidationReport,
  PublicationValidationRuleSpec,
  ValidatedEntityType,
  ValidationSeverity,
} from '@/types/domain/publicationValidation';
