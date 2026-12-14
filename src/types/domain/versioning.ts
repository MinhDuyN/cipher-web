import type { PublicationStatus } from '@/types/domain/case';

/**
 * CaseVersion Lifecycle & Clone-to-Draft Contracts (Task A2).
 *
 * Classification: OWNER_ONLY / SYSTEM_PRIVATE.
 *
 * Core invariants:
 * 1. PublicationStatus (version lifecycle) is strictly separate from CaseCatalogueStatus (catalogue display).
 * 2. Published and Archived versions are immutable — no contract permits mutating their content.
 * 3. Editing a Published version requires cloning it into a brand-new Draft with a new version ID
 *    and sourceVersionId lineage, without modifying the Published source.
 */

export type VersionMutationPolicy = 'mutable' | 'review_locked' | 'immutable';

export interface PublicationLifecycleRule {
  readonly status: PublicationStatus;
  readonly allowedNextStatuses: readonly PublicationStatus[];
  readonly playerVisible: boolean;
  readonly mutationPolicy: VersionMutationPolicy;
  readonly canCloneToDraft: boolean;
  readonly canDelete: boolean;
  readonly notes: string;
}

/**
 * Authoritative lifecycle policy table for Draft -> Review -> Published -> Archived.
 *
 * Confirmed Product Owner policy (A2 synchronized in A4.5):
 * - Review uses 'review_locked': content edits are frozen during review;
 *   to modify content, transition 'review -> draft' first.
 */
export const PUBLICATION_LIFECYCLE_RULES: Readonly<
  Record<PublicationStatus, PublicationLifecycleRule>
> = {
  draft: {
    status: 'draft',
    allowedNextStatuses: ['review'],
    playerVisible: false,
    mutationPolicy: 'mutable',
    canCloneToDraft: false,
    canDelete: true,
    notes:
      'Owner may freely edit content. Never exposed to players. May originate from scratch or from Clone-to-Draft.',
  },
  review: {
    status: 'review',
    allowedNextStatuses: ['draft', 'published'],
    playerVisible: false,
    mutationPolicy: 'review_locked',
    canCloneToDraft: false,
    canDelete: false,
    notes:
      'Frozen for pre-publish validation and Owner review. Return to draft for content changes. Never exposed to players.',
  },
  published: {
    status: 'published',
    allowedNextStatuses: ['archived'],
    playerVisible: true,
    mutationPolicy: 'immutable',
    canCloneToDraft: true,
    canDelete: false,
    notes:
      'Active or releasable immutable snapshot served to players. Never edited or overwritten; clone to a new Draft to revise.',
  },
  archived: {
    status: 'archived',
    allowedNextStatuses: [],
    playerVisible: false,
    mutationPolicy: 'immutable',
    canCloneToDraft: true,
    canDelete: false,
    notes:
      'Retired from active player distribution. Retained immutably for historical reference and existing play session integrity.',
  },
} as const;

interface BaseCaseVersion {
  readonly id: string;
  readonly caseId: string;
  readonly versionLabel: string;
  readonly sourceVersionId: string | null;
  readonly createdAt: string;
  readonly updatedAt: string;
}

/** Editable working version. Never visible to players. */
export interface DraftCaseVersion extends BaseCaseVersion {
  readonly publicationStatus: 'draft';
  readonly isImmutable: false;
  readonly publishedAt: null;
  readonly publishedBy: null;
  readonly snapshotId: null;
}

/** Frozen version awaiting pre-publish checks and Owner sign-off. Never visible to players. */
export interface ReviewCaseVersion extends BaseCaseVersion {
  readonly publicationStatus: 'review';
  readonly isImmutable: false;
  readonly submittedForReviewAt: string;
  readonly publishedAt: null;
  readonly publishedBy: null;
  readonly snapshotId: null;
}

/** Immutable published version bound to a verified snapshot. */
export interface PublishedCaseVersion extends BaseCaseVersion {
  readonly publicationStatus: 'published';
  readonly isImmutable: true;
  readonly publishedAt: string;
  readonly publishedBy: string;
  readonly snapshotId: string;
}

/** Immutable archived version retained for history and auditability. */
export interface ArchivedCaseVersion extends BaseCaseVersion {
  readonly publicationStatus: 'archived';
  readonly isImmutable: true;
  readonly publishedAt: string;
  readonly publishedBy: string;
  readonly archivedAt: string;
  readonly snapshotId: string;
}

/**
 * Discriminated union enforcing compile-time distinction between mutable drafts
 * and immutable published/archived versions.
 */
export type CaseVersionState =
  | DraftCaseVersion
  | ReviewCaseVersion
  | PublishedCaseVersion
  | ArchivedCaseVersion;

/**
 * Exhaustive set of legal lifecycle transitions.
 * Note: 'published -> draft' and 'published -> review' are intentionally absent.
 */
export type AllowedVersionTransition =
  | { readonly from: 'draft'; readonly to: 'review' }
  | { readonly from: 'review'; readonly to: 'draft' }
  | { readonly from: 'review'; readonly to: 'published' }
  | { readonly from: 'published'; readonly to: 'archived' };

export interface VersionTransitionRequest {
  readonly caseVersionId: string;
  readonly transition: AllowedVersionTransition;
  readonly actorUserId: string;
  readonly reason?: string;
}

export interface VersionTransitionResult {
  readonly previousStatus: PublicationStatus;
  readonly nextVersion: CaseVersionState;
  readonly transitionedAt: string;
}

/**
 * Contract for cloning an immutable Published (or Archived) version into a brand-new Draft.
 *
 * Confirmed Product Owner policy (A2 synchronized in A4.5):
 * - targetVersionLabel is free-form and must be unique within the same Case.
 * - Recommended convention: v2.2, v2.3, v3.0 (strict SemVer is not required).
 */
export interface CloneToDraftRequest {
  readonly caseId: string;
  readonly sourceVersionId: string;
  readonly targetVersionLabel: string;
  readonly requestedBy: string;
  readonly cloneReason?: string;
}

export interface CloneToDraftResult {
  readonly newDraftVersion: DraftCaseVersion;
  readonly sourceVersionId: string;
  /** Compile-time assertion that the source Published/Archived version is never mutated. */
  readonly sourceVersionRemainedImmutable: true;
  readonly clonedAt: string;
}

/**
 * Explicit specification of what is copied vs excluded during Clone-to-Draft.
 */
export const CLONE_TO_DRAFT_POLICY = {
  clonedWithNewVersionIdentity: [
    'Case public metadata & briefing fields (bound to new caseVersionId)',
    'PublicCharacterProfile & OwnerCharacterProfile records (rebound to new caseVersionId)',
    'MissionDefinition & OwnerMissionAnswerKey records (rebound to new caseVersionId)',
    'EvidenceDefinition records (rebound to new caseVersionId)',
    'UnlockRuleDefinition records (target IDs remapped to cloned entities)',
    'AssetRecord references (rebound to new caseVersionId; existing storageKey reused until replaced)',
    'OwnerMasterScript (bound to new caseVersionId)',
  ],
  neverCloned: [
    'Source CaseVersion id (a fresh version ID must always be generated)',
    'publicationStatus (always initialized to draft with isImmutable = false)',
    'publishedAt, publishedBy, archivedAt, snapshotId, and snapshot checksum',
    'Player play sessions, SessionEvidenceState, submissions, and achievements',
    'Historical admin_audit_logs',
  ],
} as const;
