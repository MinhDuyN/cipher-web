import type { AssetCategory } from '@/types/domain/asset';
import type { CaseCatalogueStatus, PublicationStatus } from '@/types/domain/case';
import type { PublicCharacterProfile } from '@/types/domain/character';
import type {
  AssetReviewStatus,
  AssetStorageClass,
  AssetVisibility,
  DataClassification,
  DataClassificationPolicy,
} from '@/types/domain/classification';
import type { BoardPosition, EvidenceCategory } from '@/types/domain/evidence';
import type { MissionSubmissionMode } from '@/types/domain/mission';

/**
 * OWNER_ONLY & SYSTEM_PRIVATE Domain Contracts (Isolated in Task A6.1 Remediation).
 *
 * Security rule:
 * - Shared Player-safe domain modules (case.ts, character.ts, evidence.ts, mission.ts, asset.ts)
 *   MUST NOT export these authoring / secret / internal persistence contracts.
 * - Player runtime code MUST NEVER import from this file directly or transitively.
 * - Re-exported exclusively through '@/types/domain/owner'.
 */

/**
 * OWNER_ONLY / SYSTEM_PRIVATE: Top-level Case container for CMS & persistence.
 * Never returned directly to Player APIs.
 */
export interface CaseRecord {
  id: string;
  slug: string;
  code: string;
  catalogueStatus: CaseCatalogueStatus;
  featured: boolean;
  activePublishedVersionId: string | null;
  createdAt: string;
  updatedAt: string;
}

/**
 * OWNER_ONLY / SYSTEM_PRIVATE: Versioned snapshot metadata of a Case.
 * Published versions are immutable. Full lifecycle states, Clone-to-Draft,
 * snapshot envelope, and pre-publish validation contracts live in:
 * - '@/types/domain/versioning'
 * - '@/types/domain/snapshot'
 * - '@/types/domain/publicationValidation'
 */
export interface CaseVersionSummary {
  id: string;
  caseId: string;
  versionLabel: string;
  publicationStatus: PublicationStatus;
  isImmutable: boolean;
  sourceVersionId?: string | null;
  snapshotId?: string | null;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

/**
 * OWNER_ONLY: Confidential character truth used for authoring and server-side validation.
 * Must NEVER be bundled into frontend assets or returned by Player APIs.
 */
export interface OwnerCharacterProfile {
  characterId: string;
  caseVersionId: string;
  isCulprit: boolean;
  hiddenMotive: string;
  alibiTruth: string;
  secretRelationships: string;
  ownerNotes: string;
}

/**
 * OWNER_ONLY: Composite authoring record for Admin CMS forms only.
 * Public and Owner sub-objects remain structurally distinct to prevent accidental leakage.
 */
export interface CharacterAuthoringRecord {
  publicProfile: PublicCharacterProfile;
  ownerProfile: OwnerCharacterProfile;
}

/**
 * OWNER_ONLY (during Draft/Review) / MISSION_GATED (after Publish, server-controlled):
 * Static definition of an evidence item inside a CaseVersion (e.g., EV001–EV013 for CASE_001).
 * Contains NO per-player status (NEW/VIEWED/PINNED).
 */
export interface EvidenceDefinition {
  id: string;
  caseVersionId: string;
  /** Canonical evidence code such as EV001–EV013. */
  code: string;
  title: string;
  category: EvidenceCategory;
  visibility: AssetVisibility;
  summary: string;
  documentTypeLabel: string;
  timestampLabel: string;
  contentMarkdown: string;
  assetIds: string[];
  unlockRuleId: string | null;
  defaultBoardPosition: BoardPosition;
  /** Undefined or false = required; true = optional (Task A5.3). */
  isOptional?: boolean;
}

/**
 * OWNER_ONLY (Draft/Review) / MISSION_GATED (Published, server-gated):
 * CaseVersion mission definition without answer keys or player progress.
 */
export interface MissionDefinition {
  id: string;
  caseVersionId: string;
  stageNumber: number;
  stageLabel: string;
  title: string;
  objective: string;
  checklistTemplates: Array<{ id: string; label: string }>;
  submissionMode: MissionSubmissionMode;
  unlockRuleId: string | null;
  /** Undefined or false = required; true = optional (Task A5.3). */
  isOptional?: boolean;
}

/**
 * OWNER_ONLY: Server-side answer key for evaluating a player's mission submission.
 * Must NEVER be included in frontend bundles or Player API responses.
 *
 * TODO(B): Refine exact scoring / partial-match fields once CASE_001 validation spec is formalized.
 */
export interface OwnerMissionAnswerKey {
  missionId: string;
  caseVersionId: string;
  expectedSuspectIds: string[];
  expectedEvidenceCodes: string[];
  expectedConclusionId: string | null;
  ownerSolutionNotes: string;
}

/**
 * SYSTEM_PRIVATE / OWNER_ONLY: Internal asset catalog record mirroring ASSET_MANIFEST.csv.
 * storageKey must never be exposed to Player APIs.
 */
export interface AssetRecord {
  id: string;
  assetCode: string;
  filename: string;
  category: AssetCategory;
  caseId: string;
  caseVersionId: string;
  visibility: AssetVisibility;
  storageClass: AssetStorageClass;
  storageKey: string | null;
  evidenceId: string | null;
  unlockRuleId: string | null;
  status: AssetReviewStatus;
  dimensions: string | null;
  format: string | null;
  approvedBy: string | null;
  notes: string | null;
}

/**
 * OWNER_ONLY / SYSTEM_PRIVATE: Authoritative data classification policy matrix.
 * Isolated from '@/types/domain/classification' in Task A6.1 R4 so shared
 * classification types contain zero Owner/System runtime policy objects.
 */
export const DATA_CLASSIFICATION_MATRIX: Readonly<
  Record<DataClassification, DataClassificationPolicy>
> = {
  PUBLIC: {
    classification: 'PUBLIC',
    purpose:
      'Approved non-spoiler catalogue metadata and public case introductions for discovery.',
    readableBy: ['anonymous', 'guest_player', 'authenticated_player', 'system', 'owner'],
    writableBy: ['owner', 'system'],
    allowedInFrontendBundle: true,
    allowedInPlayerApi: true,
    examples: [
      'Published case summary & catalogue metadata',
      'Approved public case briefing (non-spoiler)',
      'Public character teaser profiles',
      'Public UI / cover assets',
    ],
  },
  USER_PRIVATE: {
    classification: 'USER_PRIVATE',
    purpose:
      'Per-player identity, session state, investigation progress, notes, and unlocked session deliveries.',
    readableBy: ['guest_player', 'authenticated_player', 'system', 'owner'],
    writableBy: ['guest_player', 'authenticated_player', 'system'],
    allowedInFrontendBundle: false,
    allowedInPlayerApi: true,
    examples: [
      'Player profile & play history',
      'Play session & investigation progress',
      'Player board positions, pins, connections & notes',
      'Short-lived signed URLs for session-unlocked evidence (DEC-003)',
    ],
  },
  SYSTEM_PRIVATE: {
    classification: 'SYSTEM_PRIVATE',
    purpose:
      'Internal operational, security, storage, and audit metadata required by backend services only.',
    readableBy: ['system', 'owner'],
    writableBy: ['system'],
    allowedInFrontendBundle: false,
    allowedInPlayerApi: false,
    examples: [
      'Internal storage object keys & private bucket paths',
      'Security / rate-limit / processing status metadata',
      'Admin audit logs & internal identifiers not needed by players',
    ],
  },
  OWNER_ONLY: {
    classification: 'OWNER_ONLY',
    purpose:
      'Confidential authoring content, case truth, validation answers, and unpublished drafts.',
    readableBy: ['owner', 'system'],
    writableBy: ['owner'],
    allowedInFrontendBundle: false,
    allowedInPlayerApi: false,
    examples: [
      'Owner Master Script',
      'Culprit identity & hidden motives prior to official case ending',
      'Mission answer keys & internal unlock rules',
      'Private character profiles & solution logic',
      'Draft / Review unpublished CaseVersions & owner-only notes',
    ],
  },
} as const;


