import type { PublicCaseDetail } from '@/types/domain/case';
import type {
  AssetRecord,
  EvidenceDefinition,
  MissionDefinition,
  OwnerCharacterProfile,
  OwnerMissionAnswerKey,
} from '@/types/domain/ownerContracts';
import type { OwnerMasterScript } from '@/types/domain/ownerScript';
import type { UnlockRuleDefinition } from '@/types/domain/unlockRule';

/**
 * Published Snapshot & Integrity Contracts (Task A2).
 *
 * Classification:
 * - PublishedPublicSnapshot: PUBLIC (safe to serve to Player Website).
 * - PublishedServerRuntimeSnapshot: OWNER_ONLY / SYSTEM_PRIVATE (server evaluation only).
 * - PublishedSnapshotEnvelope: SYSTEM_PRIVATE / OWNER_ONLY immutable release record.
 *
 * Note: A2 defines contracts and canonicalization rules only.
 * Actual SHA-256 hashing, signing, and persistence belong to Backend Phase B.
 */

export const SNAPSHOT_SCHEMA_VERSION = '1.0.0' as const;
export type SnapshotSchemaVersion = typeof SNAPSHOT_SCHEMA_VERSION;

export type SnapshotChecksumAlgorithm = 'SHA-256';

/**
 * Deterministic canonicalization rules for server-side checksum generation.
 *
 * Proposed server implementation (Phase B):
 * 1. Extract only content payload ({ publicPayload, serverRuntimePayload }).
 * 2. Exclude operational/release metadata (snapshotId, publishedAt, publishedBy, checksum).
 * 3. Canonicalize JSON recursively with lexicographically sorted object keys (RFC 8785 / JCS style),
 *    preserving array order (missions, checklist, briefing paragraphs), UTF-8 encoded without BOM.
 * 4. Compute SHA-256 hex digest using standard Web Crypto / Node crypto (zero extra dependencies).
 */
export const SNAPSHOT_CANONICALIZATION_POLICY = {
  algorithm: 'SHA-256' as SnapshotChecksumAlgorithm,
  encoding: 'utf-8',
  keyOrdering: 'lexicographical_recursive',
  preserveArrayOrder: true,
  excludedMetadataFields: [
    'snapshotId',
    'publishedAt',
    'publishedBy',
    'contentChecksum',
    'checksumAlgorithm',
  ],
} as const;

/**
 * PUBLIC: Immutable player-facing snapshot payload safe for catalogue and public dossier delivery.
 * Must NEVER contain OwnerCharacterProfile, OwnerMissionAnswerKey, UnlockRuleDefinition,
 * OwnerMasterScript, or internal AssetRecord.storageKey.
 */
export interface PublishedPublicSnapshot {
  readonly caseDetail: PublicCaseDetail;
}

/**
 * OWNER_ONLY / SYSTEM_PRIVATE: Immutable server-side gameplay & validation snapshot payload.
 * Consumed exclusively by trusted server code (Edge Functions / API) to drive sessions,
 * evaluate answers, authorize signed asset URLs (DEC-003), and preserve historical canon.
 */
export interface PublishedServerRuntimeSnapshot {
  readonly ownerCharacters: readonly OwnerCharacterProfile[];
  readonly missions: readonly MissionDefinition[];
  readonly answerKeys: readonly OwnerMissionAnswerKey[];
  readonly evidenceItems: readonly EvidenceDefinition[];
  readonly unlockRules: readonly UnlockRuleDefinition[];
  readonly assets: readonly AssetRecord[];
  readonly ownerMasterScript: OwnerMasterScript;
}

/**
 * Immutable release envelope created when a CaseVersion transitions Review -> Published.
 * Creating a new Draft via Clone-to-Draft MUST NEVER mutate any field of this envelope.
 */
export interface PublishedSnapshotEnvelope {
  readonly snapshotId: string;
  readonly caseId: string;
  readonly caseVersionId: string;
  readonly versionLabel: string;
  readonly schemaVersion: SnapshotSchemaVersion;
  readonly checksumAlgorithm: SnapshotChecksumAlgorithm;
  /** Hex-encoded SHA-256 digest of canonicalized { publicPayload, serverRuntimePayload }. */
  readonly contentChecksum: string;
  readonly publishedAt: string;
  readonly publishedBy: string;
  readonly publicPayload: PublishedPublicSnapshot;
  readonly serverRuntimePayload: PublishedServerRuntimeSnapshot;
}
