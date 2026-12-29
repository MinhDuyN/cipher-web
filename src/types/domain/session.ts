import type {
  PlayerEvidenceDTO,
  SessionEvidenceState,
} from '@/types/domain/evidence';

/**
 * Player Session & Board Runtime Contracts (Task A4).
 *
 * Classification: USER_PRIVATE.
 *
 * Rules:
 * - Strictly separates static Case content (PlayerEvidenceDTO, PlayerMissionDTO)
 *   from per-session runtime state (PlaySession, SessionBoardState).
 * - Supports both Guest Solo and Account Solo play modes (DEC-001) across multiple
 *   Cases and CaseVersions (DEC-002).
 * - Contains ZERO OWNER_ONLY fields (no answer keys, culprit identity, or Master Script).
 */

export type SessionPlayMode = 'guest_solo' | 'account_solo';

export type PlaySessionStatus = 'active' | 'completed' | 'abandoned';

interface BasePlaySession {
  readonly id: string;
  readonly caseId: string;
  readonly caseSlug: string;
  readonly caseVersionId: string;
  readonly versionLabel: string;
  readonly status: PlaySessionStatus;
  readonly currentMissionId: string | null;
  readonly startedAt: string;
  readonly updatedAt: string;
}

export interface GuestSoloPlaySession extends BasePlaySession {
  readonly mode: 'guest_solo';
  /** Opaque non-secret reference to a transient guest session (never a credential). */
  readonly guestSessionRef: string;
}

export interface AccountSoloPlaySession extends BasePlaySession {
  readonly mode: 'account_solo';
  readonly accountUserId: string;
}

/**
 * USER_PRIVATE: Active or historical Solo play session for a specific CaseVersion.
 */
export type PlaySession = GuestSoloPlaySession | AccountSoloPlaySession;

/**
 * USER_PRIVATE: Player-authored link between two unlocked evidence items on the board.
 */
export interface SessionBoardConnection {
  readonly id: string;
  readonly fromEvidenceId: string;
  readonly toEvidenceId: string;
  readonly label: string;
}

/**
 * USER_PRIVATE: Per-session interactive Evidence Board state, kept separate from
 * Case content definitions so one CaseVersion serves many independent sessions.
 */
export interface SessionBoardState {
  readonly sessionId: string;
  readonly evidenceStates: Readonly<Record<string, SessionEvidenceState>>;
  readonly connections: readonly SessionBoardConnection[];
  readonly updatedAt: string;
}

/**
 * Player-safe unlocked evidence projection (compile-time guarantee that LOCKED items
 * cannot be passed into the Evidence Board canvas or Document Viewer).
 */
export type UnlockedPlayerEvidenceDTO = Extract<
  PlayerEvidenceDTO,
  { status: 'NEW' | 'VIEWED' | 'PINNED' }
>;

/**
 * USER_PRIVATE: Structured mission submission payload sent from Player UI to Repository/API.
 *
 * Note: clientRequestId is a client-generated request identifier prepared for future
 * server-side deduplication; client generation alone does not guarantee server idempotency.
 */
export interface MissionSubmissionRequest {
  readonly clientRequestId: string;
  readonly sessionId: string;
  readonly caseVersionId: string;
  readonly missionId: string;
  readonly suspectId: string;
  readonly conclusionId: string;
  readonly evidenceIds: readonly string[];
  readonly optionalNote: string;
  readonly confirmFinal?: boolean;
}

export type MissionSubmissionOutcome =
  | 'recorded_preview'
  | 'accepted'
  | 'needs_revision';

/**
 * USER_PRIVATE: Player-safe response returned after submitting a mission attempt.
 * Must NEVER leak answer keys, culprit truth, or locked future mission details.
 */
export interface MissionSubmissionResponse {
  readonly submissionId: string;
  readonly sessionId: string;
  readonly missionId: string;
  readonly outcome: MissionSubmissionOutcome;
  readonly recordedAt: string;
  readonly message: string;
}
