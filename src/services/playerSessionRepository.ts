import {
  CONNECTION_LABEL_PRESETS,
  INITIAL_PREVIEW_CONNECTIONS,
  INITIAL_PREVIEW_EVIDENCE,
  INITIAL_PREVIEW_MISSIONS,
  PREVIEW_CASE_HEADER,
  PREVIEW_CONCLUSION_OPTIONS,
  PREVIEW_SUSPECT_OPTIONS,
} from '@/data/roomPreviewMock';
import {
  RepositoryError,
  assertNotAborted,
  isAbortError,
  type RequestOptions,
} from '@/services/asyncTypes';
import type {
  EvidenceCategory,
  MissionSubmissionRequest,
  MissionSubmissionResponse,
  PlaySession,
  PlayerDevice,
  PlayerEvidenceDTO,
  PlayerMissionDTO,
  SessionBoardConnection,
  SessionBoardState,
  SessionEvidenceState,
} from '@/types/domain';
import type { PlayerAssetRef, PublicPlayerAssetRef } from '@/types/domain/asset';
import {
  GameApiError,
  gameApi,
  type GameView,
  type GameViewTaskExcerpt,
  type GameViewTaskFill,
  type GameViewTaskTimeline,
  type GameViewTaskVerdict,
  type IntroLine,
  type NightMapScript,
  type StageFilm,
  type TaskType,
  type VerdictValue,
  type LeadRule,
  type TalkThread,
  type WebSearch,
} from '@/services/gameApi';
import type {
  PreviewConclusionOption,
  PreviewSuspectOption,
} from '@/types/roomPreview';
import { validateMissionSubmissionRequest } from '@/validation/playerDtoValidator';
import {
  isPlainObject,
  validateIdentifier,
  validateNonEmptyString,
} from '@/validation/primitives';

export interface PlayerRoomCaseHeader {
  readonly caseCode: string;
  readonly caseTitle: string;
  readonly badge: string;
  readonly currentStageLabel: string;
  readonly currentMissionTitle: string;
}

export interface PlayerTaskView {
  readonly id: string;
  readonly type: TaskType;
  readonly question: string;
  /** Thứ tự câu trong chặng, tính từ 1. */
  readonly index: number;
  readonly count: number;
  readonly options?: readonly { id: string; label: string }[];
  readonly verdict?: GameViewTaskVerdict;
  readonly timeline?: GameViewTaskTimeline;
  readonly fill?: GameViewTaskFill;
  readonly excerpts?: readonly GameViewTaskExcerpt[];
  readonly statement: {
    readonly index: number;
    readonly count: number;
    readonly personId: string;
    readonly text: string;
    readonly source: string;
  } | null;
  readonly requiresPassword: boolean;
  readonly passwordUnlocked: boolean;
  readonly requiresEvidence: boolean;
  readonly minEvidence: number;
  readonly requiresSuspect: boolean;
  readonly finalDecision?: boolean;
  readonly hints: readonly string[];
  readonly hintsLeft: number;
  /** Gợi ý phải đi hỏi người quen hoặc tìm trên trình duyệt. */
  readonly leadsLeft?: number;
  /** Lần được mách tới đây chưa bị trừ điểm. */
  readonly leadFree?: boolean;
  /** Điểm trừ khi trả lời sai và khi mở một gợi ý; thiếu khi máy chủ là bản cũ. */
  readonly wrongPenalty?: number;
  readonly hintPenalty?: number;
}

export interface PlayerTaskAnswerOptions extends RequestOptions {
  readonly statement?: number;
  readonly verdicts?: Readonly<Record<string, VerdictValue>>;
  readonly placements?: Readonly<Record<string, string>>;
  readonly fields?: Readonly<Record<string, string>>;
}

export interface SessionResumeState {
  readonly wasResumed: boolean;
  readonly introSeen: boolean;
  readonly boardInitialized: boolean;
  readonly pendingTransitionStage: number | 'ending' | null;
}

/** Chặng đã xong: lời kết và từng câu kèm đáp án, lời giải thích. */
export interface StageRecap {
  readonly title: string;
  readonly outro: string;
  readonly explain: string;
  readonly reviews: readonly {
    readonly question: string;
    readonly conclusion?: string;
    readonly proof?: string;
    readonly explain?: string;
  }[];
}

export interface SealedFolderItem {
  readonly id: string;
  readonly code: string;
  readonly title: string;
  readonly description?: string;
  readonly sealed: number;
  readonly supplement: boolean;
}

export interface SessionStats {
  readonly startedAt: number | null;
  readonly finishedAt: number | null;
  readonly wrongCount: number;
  readonly hintsUsed: number;
}

export interface SessionGameFlow {
  /** Danh hiệu cao nhất của riêng vụ này, khi người chơi không phải điều tra viên. */
  readonly topRankTitle?: string;
  readonly fictionNotice?: string;
  readonly stage: number;
  readonly stageTitle: string;
  readonly stageLeadIn?: string | null;
  readonly stageFilm?: readonly IntroLine[];
  readonly films?: readonly StageFilm[];
  readonly nightMap?: NightMapScript;
  readonly score: number;
  readonly done: boolean;
  readonly lost: boolean;
  readonly progress?: { readonly viewed: number; readonly total: number };
  readonly stats?: SessionStats;
  readonly intro: readonly IntroLine[];
  readonly uiAssets: {
    readonly cover?: readonly PublicPlayerAssetRef[];
    readonly intro: readonly PublicPlayerAssetRef[];
    readonly introAudio?: readonly PublicPlayerAssetRef[];
    readonly stageAudio?: readonly PlayerAssetRef[];
    readonly endingAudio?: readonly PlayerAssetRef[];
    readonly transitions: readonly PublicPlayerAssetRef[];
    readonly night?: readonly PlayerAssetRef[];
    readonly ending: readonly PlayerAssetRef[];
  };
  readonly recaps: readonly StageRecap[];
  readonly ending: readonly { title: string; text: string; images?: readonly string[]; read?: string; shots?: readonly { from: string; image: string }[]; coda?: boolean }[] | null;
  readonly endingMeta?: { readonly id: string; readonly label: string; readonly tone?: 'secret' | 'true' | 'bittersweet' | 'bad' } | null;
  readonly task: PlayerTaskView | null;
  readonly talk?: readonly TalkThread[];
  readonly leads?: LeadRule;
  readonly search?: WebSearch;
  readonly result?: {
    correct?: boolean;
    unlocked?: boolean;
    folderId?: string;
    lost?: boolean;
    stageCleared?: number;
    submitted?: boolean;
    wrongMessage?: string;
    explain?: string;
  };
  readonly resume: SessionResumeState;
}

/**
 * Player-safe bundle returned when starting or loading an investigation room session.
 * Separates Case content (evidenceItems, missions) from per-session state (boardState).
 */
export interface PlayerSessionBundle {
  readonly session: PlaySession;
  readonly caseHeader: PlayerRoomCaseHeader;
  readonly missions: readonly PlayerMissionDTO[];
  readonly evidenceItems: readonly PlayerEvidenceDTO[];
  readonly boardState: SessionBoardState;
  readonly sealedFolders: readonly SealedFolderItem[];
  readonly passwordFolders: readonly {
    id: string;
    code: string;
    title: string;
    description?: string;
    passwordHint?: string;
    passwordLength?: number;
    lock?: 'keypad' | 'dial' | 'password';
  }[];
  /** Thiết bị mở được trong vụ án này; vụ chỉ có giấy tờ thì không có. */
  readonly devices?: readonly PlayerDevice[];
  readonly connectionLabelPresets: readonly string[];
  readonly suspectOptions: readonly PreviewSuspectOption[];
  readonly conclusionOptions: readonly PreviewConclusionOption[];
  readonly gameFlow?: SessionGameFlow;
}

/** Địa chỉ ảnh mới của một phiên, theo mã tài liệu. */
export interface RefreshedAssets {
  readonly sessionId: string;
  readonly evidence: Readonly<Record<string, readonly PlayerAssetRef[]>>;
  readonly uiAssets: SessionGameFlow['uiAssets'];
}

export interface PlayerMissionSubmissionResult extends MissionSubmissionResponse {
  readonly correct: boolean;
  readonly wrongMessage?: string;
  readonly bundle: PlayerSessionBundle;
}

/**
 * Player Session Repository boundary (Task A4).
 *
 * Security & architecture rules:
 * - Async, provider-independent boundary; Phase B can swap mockPlayerSessionRepository
 *   with a redesigned backend adapter without rewriting Evidence Board UI.
 * - LOCKED evidence items are mapped strictly to the LOCKED branch of PlayerEvidenceDTO
 *   (zero contentMarkdown, zero summary, zero asset URLs).
 * - Does NOT generate fake signed URLs (assetSignedUrls stays empty until Phase B DEC-003).
 * - Does NOT evaluate real canon answers on the client.
 * - Preview session state is kept strictly in memory (no localStorage persistence).
 */
export interface PlayerSessionRepository {
  /** Chỉ xin lại địa chỉ ảnh sắp hết hạn. Không ghi bản lưu, không đụng tới bảng. */
  refreshAssets?(sessionId: string, options?: RequestOptions): Promise<RefreshedAssets>;
  startOrLoadPreviewSession(
    caseSlug: string,
    options?: RequestOptions & { forceNew?: boolean },
  ): Promise<PlayerSessionBundle>;
  openFolder?(
    sessionId: string,
    folderId: string,
    options?: RequestOptions,
  ): Promise<PlayerSessionBundle>;
  answerCurrentTask?(
    sessionId: string,
    taskId: string,
    choice: string,
    evidenceIds?: readonly string[],
    options?: PlayerTaskAnswerOptions,
  ): Promise<PlayerSessionBundle>;
  unlockPassword(
    sessionId: string,
    password: string,
    options?: RequestOptions & { readonly folderId?: string },
  ): Promise<PlayerSessionBundle>;
  requestTaskHint?(
    sessionId: string,
    options?: RequestOptions,
  ): Promise<PlayerSessionBundle>;
  /** Nhắn cho người quen, hoặc tìm trên trình duyệt trong máy. */
  askAround?(
    sessionId: string,
    ask: { readonly person: string; readonly text: string } | { readonly query: string },
    options?: RequestOptions,
  ): Promise<PlayerSessionBundle>;
  saveSessionProgress?(
    caseId: string,
    sessionId: string,
    progress: Partial<Pick<SessionResumeState, 'introSeen' | 'boardInitialized' | 'pendingTransitionStage'>>,
  ): void;
  updateSessionBoardState(
    sessionId: string,
    nextState: SessionBoardState,
    options?: RequestOptions,
  ): Promise<SessionBoardState>;
  resetPreviewSessionBoard(
    sessionId: string,
    options?: RequestOptions,
  ): Promise<SessionBoardState>;
  submitMissionAttempt(
    request: MissionSubmissionRequest,
    options?: RequestOptions,
  ): Promise<PlayerMissionSubmissionResult>;
}

const DEFAULT_PREVIEW_CASE_SLUG = 'case-mau';
const PREVIEW_CASE_VERSION_SUFFIX = 'preview-v1';

function buildInitialBoardState(sessionId: string): SessionBoardState {
  const now = new Date().toISOString();
  const evidenceStates: Record<string, SessionEvidenceState> = {};

  for (const item of INITIAL_PREVIEW_EVIDENCE) {
    evidenceStates[item.id] = {
      sessionId,
      evidenceId: item.id,
      status: item.status,
      boardPosition: { ...item.boardPosition },
      unlockedAt: item.status === 'LOCKED' ? null : now,
      viewedAt:
        item.status === 'VIEWED' || item.status === 'PINNED' ? now : null,
      pinnedAt: item.status === 'PINNED' ? now : null,
    };
  }

  const connections: SessionBoardConnection[] = INITIAL_PREVIEW_CONNECTIONS.map(
    (conn) => ({
      id: conn.id,
      fromEvidenceId: conn.fromId,
      toEvidenceId: conn.toId,
      label: conn.label,
    }),
  );

  return {
    sessionId,
    evidenceStates,
    connections,
    updatedAt: now,
  };
}

function cloneBoardState(state: SessionBoardState): SessionBoardState {
  const clonedStates: Record<string, SessionEvidenceState> = {};
  for (const [id, entry] of Object.entries(state.evidenceStates)) {
    clonedStates[id] = {
      ...entry,
      boardPosition: { ...entry.boardPosition },
    };
  }
  return {
    sessionId: state.sessionId,
    evidenceStates: clonedStates,
    connections: state.connections.map((c) => ({ ...c })),
    updatedAt: state.updatedAt,
  };
}

function buildPlayerEvidenceDTOs(
  boardState: SessionBoardState,
): PlayerEvidenceDTO[] {
  return INITIAL_PREVIEW_EVIDENCE.map((item) => {
    // Security invariant: Authoritative LOCKED items stay LOCKED regardless of client boardState,
    // and LOCKED evidence NEVER exposes title, summary, content, or asset URLs.
    const stateStatus =
      item.status === 'LOCKED'
        ? 'LOCKED'
        : (boardState.evidenceStates[item.id]?.status ?? item.status);

    if (stateStatus === 'LOCKED') {
      return {
        id: item.id,
        code: item.code,
        category: item.category,
        status: 'LOCKED',
        genericNotice: 'Chứng cứ chưa được mở khóa ở chặng hiện tại.',
      };
    }

    const pos =
      boardState.evidenceStates[item.id]?.boardPosition ?? item.boardPosition;

    return {
      id: item.id,
      code: item.code,
      title: item.title,
      category: item.category,
      status: stateStatus,
      summary: item.summary,
      documentTypeLabel: item.documentTypeLabel,
      timestampLabel: item.timestampLabel,
      contentMarkdown: item.previewContent.join('\n\n'),
      // Phase B (DEC-003) will populate short-lived private_signed PlayerAssetRef entries here.
      // Never synthesize fake signed URLs in the preview adapter.
      assets: [],
      boardPosition: { ...pos },
    };
  });
}

const MAX_CONNECTION_LABEL_LENGTH = 120;
const MAX_BOARD_CONNECTIONS = 100;
const AUTHORITATIVE_EVIDENCE_BY_ID = new Map(
  INITIAL_PREVIEW_EVIDENCE.map((item) => [item.id, item]),
);
const VALID_UNLOCKED_STATUSES = new Set(['NEW', 'VIEWED', 'PINNED']);

function assertValidSessionId(sessionId: unknown): string {
  const check = validateIdentifier(sessionId, 'sessionId');
  if (!check.valid || !check.value) {
    throw new RepositoryError(
      'business',
      'INVALID_SESSION_ID',
      'Mã phiên điều tra không hợp lệ.',
    );
  }
  return check.value;
}

function validateAndNormalizeBoardState(
  sessionId: string,
  nextState: unknown,
): SessionBoardState {
  if (!isPlainObject(nextState)) {
    throw new RepositoryError(
      'business',
      'INVALID_BOARD_STATE',
      'Dữ liệu trạng thái bảng chứng cứ không hợp lệ.',
    );
  }

  const rawStates = nextState.evidenceStates;
  const rawConnections = nextState.connections;
  if (!isPlainObject(rawStates) || !Array.isArray(rawConnections)) {
    throw new RepositoryError(
      'business',
      'INVALID_BOARD_STATE',
      'Cấu trúc trạng thái chứng cứ hoặc liên kết không hợp lệ.',
    );
  }

  if (rawConnections.length > MAX_BOARD_CONNECTIONS) {
    throw new RepositoryError(
      'business',
      'INVALID_BOARD_STATE',
      'Số lượng liên kết vượt quá giới hạn cho phép.',
    );
  }

  const validatedStates: Record<string, SessionEvidenceState> = {};
  for (const [evidenceId, rawEntry] of Object.entries(rawStates)) {
    const authItem = AUTHORITATIVE_EVIDENCE_BY_ID.get(evidenceId);
    if (!authItem || !isPlainObject(rawEntry)) {
      throw new RepositoryError(
        'business',
        'INVALID_BOARD_STATE',
        'Phát hiện mã chứng cứ không hợp lệ trong trạng thái phiên.',
      );
    }

    const rawPos = rawEntry.boardPosition;
    if (
      !isPlainObject(rawPos) ||
      typeof rawPos.x !== 'number' ||
      !Number.isFinite(rawPos.x) ||
      typeof rawPos.y !== 'number' ||
      !Number.isFinite(rawPos.y) ||
      typeof rawPos.rotation !== 'number' ||
      !Number.isFinite(rawPos.rotation)
    ) {
      throw new RepositoryError(
        'business',
        'INVALID_BOARD_STATE',
        'Tọa độ thẻ chứng cứ trên bảng không hợp lệ.',
      );
    }

    // Security rule: Client cannot unlock an authoritative LOCKED item or lock an unlocked item.
    if (authItem.status === 'LOCKED') {
      if (rawEntry.status !== 'LOCKED') {
        throw new RepositoryError(
          'business',
          'FORBIDDEN_EVIDENCE_UNLOCK',
          'Không thể mở khóa chứng cứ từ phía trình duyệt.',
        );
      }
    } else if (
      typeof rawEntry.status !== 'string' ||
      !VALID_UNLOCKED_STATUSES.has(rawEntry.status)
    ) {
      throw new RepositoryError(
        'business',
        'INVALID_BOARD_STATE',
        'Trạng thái chứng cứ không hợp lệ.',
      );
    }

    validatedStates[evidenceId] = {
      sessionId,
      evidenceId,
      status:
        authItem.status === 'LOCKED'
          ? 'LOCKED'
          : (rawEntry.status as 'NEW' | 'VIEWED' | 'PINNED'),
      boardPosition: {
        x: rawPos.x,
        y: rawPos.y,
        rotation: rawPos.rotation,
      },
      unlockedAt:
        authItem.status === 'LOCKED'
          ? null
          : typeof rawEntry.unlockedAt === 'string'
            ? rawEntry.unlockedAt
            : null,
      viewedAt: typeof rawEntry.viewedAt === 'string' ? rawEntry.viewedAt : null,
      pinnedAt: typeof rawEntry.pinnedAt === 'string' ? rawEntry.pinnedAt : null,
    };
  }

  // Ensure every authoritative item remains represented in session state
  for (const authItem of INITIAL_PREVIEW_EVIDENCE) {
    if (!validatedStates[authItem.id]) {
      throw new RepositoryError(
        'business',
        'INVALID_BOARD_STATE',
        'Thiếu trạng thái chứng cứ bắt buộc trong phiên.',
      );
    }
  }

  const validatedConnections: SessionBoardConnection[] = [];
  const seenConnIds = new Set<string>();
  for (let i = 0; i < rawConnections.length; i += 1) {
    const rawConn = rawConnections[i];
    if (!isPlainObject(rawConn)) {
      throw new RepositoryError(
        'business',
        'INVALID_BOARD_STATE',
        'Dữ liệu liên kết chứng cứ không hợp lệ.',
      );
    }

    const idCheck = validateIdentifier(rawConn.id, `connections[${i}].id`);
    const fromCheck = validateIdentifier(
      rawConn.fromEvidenceId,
      `connections[${i}].fromEvidenceId`,
    );
    const toCheck = validateIdentifier(
      rawConn.toEvidenceId,
      `connections[${i}].toEvidenceId`,
    );
    const labelCheck = validateNonEmptyString(
      rawConn.label,
      `connections[${i}].label`,
      { minLength: 1, maxLength: MAX_CONNECTION_LABEL_LENGTH },
    );

    if (
      !idCheck.valid ||
      !idCheck.value ||
      !fromCheck.valid ||
      !fromCheck.value ||
      !toCheck.valid ||
      !toCheck.value ||
      !labelCheck.valid ||
      !labelCheck.value
    ) {
      throw new RepositoryError(
        'business',
        'INVALID_BOARD_STATE',
        'Thông tin liên kết chứng cứ không hợp lệ.',
      );
    }

    if (fromCheck.value === toCheck.value || seenConnIds.has(idCheck.value)) {
      throw new RepositoryError(
        'business',
        'INVALID_BOARD_STATE',
        'Liên kết chứng cứ bị trùng mã hoặc tự trỏ chính nó.',
      );
    }

    const fromAuth = AUTHORITATIVE_EVIDENCE_BY_ID.get(fromCheck.value);
    const toAuth = AUTHORITATIVE_EVIDENCE_BY_ID.get(toCheck.value);
    if (
      !fromAuth ||
      !toAuth ||
      fromAuth.status === 'LOCKED' ||
      toAuth.status === 'LOCKED'
    ) {
      throw new RepositoryError(
        'business',
        'INVALID_BOARD_STATE',
        'Không thể tạo liên kết tới chứng cứ không tồn tại hoặc đang bị khóa.',
      );
    }

    seenConnIds.add(idCheck.value);
    validatedConnections.push({
      id: idCheck.value,
      fromEvidenceId: fromCheck.value,
      toEvidenceId: toCheck.value,
      label: labelCheck.value.trim(),
    });
  }

  return {
    sessionId,
    evidenceStates: validatedStates,
    connections: validatedConnections,
    updatedAt: new Date().toISOString(),
  };
}

// Strictly in-memory store for the active Preview session (no localStorage/sessionStorage).
const inMemoryBoardStates = new Map<string, SessionBoardState>();

export const mockPlayerSessionRepository: PlayerSessionRepository = {
  async startOrLoadPreviewSession(caseSlug, options) {
    assertNotAborted(options?.signal);

    const rawSlug =
      typeof caseSlug === 'string' && caseSlug.trim().length > 0
        ? caseSlug.trim().toLowerCase()
        : DEFAULT_PREVIEW_CASE_SLUG;
    const slugCheck = validateIdentifier(rawSlug, 'caseSlug');
    if (!slugCheck.valid || !slugCheck.value) {
      throw new RepositoryError(
        'business',
        'INVALID_CASE_SLUG',
        'Mã hồ sơ vụ án không hợp lệ.',
      );
    }
    const normalizedSlug = slugCheck.value;
    const sessionId = `preview-session-${normalizedSlug}`;

    let boardState = inMemoryBoardStates.get(sessionId);
    if (!boardState) {
      boardState = buildInitialBoardState(sessionId);
      inMemoryBoardStates.set(sessionId, boardState);
    }

    const now = new Date().toISOString();
    const currentMission = INITIAL_PREVIEW_MISSIONS.find(
      (m) => m.status === 'current',
    );

    const session: PlaySession = {
      id: sessionId,
      caseId: normalizedSlug,
      caseSlug: normalizedSlug,
      caseVersionId: `${normalizedSlug}-${PREVIEW_CASE_VERSION_SUFFIX}`,
      versionLabel: 'v1.0',
      mode: 'guest_solo',
      guestSessionRef: 'guest-preview-memory',
      status: 'active',
      currentMissionId: currentMission?.id ?? null,
      startedAt: boardState.updatedAt,
      updatedAt: now,
    };

    const missions: PlayerMissionDTO[] = INITIAL_PREVIEW_MISSIONS.map(
      (mission) =>
        mission.status === 'locked'
          ? { ...mission }
          : {
              ...mission,
              checklist: mission.checklist.map((item) => ({ ...item })),
            },
    );

    return {
      session,
      caseHeader: { ...PREVIEW_CASE_HEADER },
      missions,
      evidenceItems: buildPlayerEvidenceDTOs(boardState),
      boardState: cloneBoardState(boardState),
      sealedFolders: [],
      passwordFolders: [],
      connectionLabelPresets: [...CONNECTION_LABEL_PRESETS],
      suspectOptions: PREVIEW_SUSPECT_OPTIONS.map((opt) => ({ ...opt })),
      conclusionOptions: PREVIEW_CONCLUSION_OPTIONS.map((opt) => ({ ...opt })),
    };
  },

  async updateSessionBoardState(sessionId, nextState, options) {
    assertNotAborted(options?.signal);
    const validSessionId = assertValidSessionId(sessionId);
    const saved = validateAndNormalizeBoardState(validSessionId, nextState);
    inMemoryBoardStates.set(validSessionId, saved);
    return cloneBoardState(saved);
  },

  async unlockPassword(_sessionId, _password, options) {
    assertNotAborted(options?.signal);
    throw new RepositoryError(
      'business',
      'PASSWORD_UNLOCK_UNAVAILABLE',
      'Mật khẩu chỉ khả dụng khi kết nối backend.',
    );
  },

  async resetPreviewSessionBoard(sessionId, options) {
    assertNotAborted(options?.signal);
    const validSessionId = assertValidSessionId(sessionId);
    const fresh = buildInitialBoardState(validSessionId);
    inMemoryBoardStates.set(validSessionId, fresh);
    return cloneBoardState(fresh);
  },

  async submitMissionAttempt(request, options) {
    assertNotAborted(options?.signal);

    const validation = validateMissionSubmissionRequest(request, 'submission');
    if (!validation.valid || !validation.value) {
      throw new RepositoryError(
        'business',
        'INCOMPLETE_SUBMISSION',
        'Vui lòng chọn đối tượng nghi vấn, kết luận và ít nhất một chứng cứ hỗ trợ hợp lệ.',
      );
    }

    const validReq = validation.value;

    const slugFromSession = validReq.sessionId.replace(/^preview-session-/, '') || DEFAULT_PREVIEW_CASE_SLUG;
    const bundle = await mockPlayerSessionRepository.startOrLoadPreviewSession(
      slugFromSession,
      options,
    );
    return {
      submissionId: `preview-sub-${Date.now()}`,
      sessionId: validReq.sessionId,
      missionId: validReq.missionId,
      outcome: 'recorded_preview',
      recordedAt: new Date().toISOString(),
      correct: false,
      bundle,
      message:
        'Bản xem trước — Không chấm đúng/sai & chưa gửi dữ liệu lên hệ thống thật.',
    };
  },
};

export type ServerView = GameView;

const RESUME_STORAGE_PREFIX = 'cipher:investigation:';
/** Bằng thời hạn cookie của link mời. */
const RESUME_TTL_MS = 30 * 24 * 60 * 60 * 1000;

interface StoredResumeRecord {
  sessionId: string;
  lastActivity: number;
  introSeen: boolean;
  boardInitialized: boolean;
  pendingTransitionStage: number | 'ending' | null;
}

function getResumeStorageKey(caseId: string): string {
  return `${RESUME_STORAGE_PREFIX}${caseId}`;
}

function readResumeRecord(caseId: string): StoredResumeRecord | null {
  const raw = window.localStorage.getItem(getResumeStorageKey(caseId));
  if (!raw) return null;
  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    throw new RepositoryError(
      'system',
      'INVALID_SAVED_SESSION',
      'Dữ liệu phiên lưu bị lỗi. Hãy chọn chơi mới để bắt đầu lại.',
    );
  }
  if (
    !isPlainObject(value) ||
    typeof value.sessionId !== 'string' ||
    typeof value.lastActivity !== 'number' ||
    typeof value.introSeen !== 'boolean' ||
    typeof value.boardInitialized !== 'boolean' ||
    !(
      value.pendingTransitionStage === null ||
      value.pendingTransitionStage === 'ending' ||
      (typeof value.pendingTransitionStage === 'number' &&
        Number.isInteger(value.pendingTransitionStage) &&
        value.pendingTransitionStage >= 0)
    )
  ) {
    throw new RepositoryError(
      'system',
      'INVALID_SAVED_SESSION',
      'Dữ liệu phiên lưu không hợp lệ. Hãy chọn chơi mới để bắt đầu lại.',
    );
  }
  return {
    sessionId: value.sessionId,
    lastActivity: value.lastActivity,
    introSeen: value.introSeen,
    boardInitialized: value.boardInitialized,
    pendingTransitionStage: value.pendingTransitionStage,
  };
}

function writeResumeRecord(caseId: string, record: StoredResumeRecord): void {
  try {
    window.localStorage.setItem(getResumeStorageKey(caseId), JSON.stringify(record));
  } catch {
    throw new RepositoryError(
      'system',
      'SESSION_SAVE_FAILED',
      'Không thể lưu tiến trình điều tra trên thiết bị này.',
    );
  }
}

function deleteResumeRecord(caseId: string): void {
  window.localStorage.removeItem(getResumeStorageKey(caseId));
}

function touchResumeRecordForSession(sessionId: string): void {
  for (let index = 0; index < window.localStorage.length; index += 1) {
    const key = window.localStorage.key(index);
    if (!key?.startsWith(RESUME_STORAGE_PREFIX)) continue;
    const raw = window.localStorage.getItem(key);
    if (!raw) continue;
    let value: unknown;
    try {
      value = JSON.parse(raw);
    } catch {
      continue;
    }
    if (!isPlainObject(value) || value.sessionId !== sessionId) continue;
    writeResumeRecord(key.slice(RESUME_STORAGE_PREFIX.length), {
      sessionId,
      lastActivity: Date.now(),
      introSeen: value.introSeen === true,
      boardInitialized: value.boardInitialized === true,
      pendingTransitionStage:
        value.pendingTransitionStage === 'ending' ||
        (typeof value.pendingTransitionStage === 'number' &&
          Number.isInteger(value.pendingTransitionStage))
          ? value.pendingTransitionStage
          : null,
    });
    return;
  }
}

function mapServerBoardState(
  view: ServerView,
  evidenceItems: readonly PlayerEvidenceDTO[],
): SessionBoardState {
  const now = new Date().toISOString();
  const persisted = isPlainObject(view.board) ? view.board : {};
  const persistedStates = isPlainObject(persisted.evidenceStates)
    ? persisted.evidenceStates
    : {};
  const allowedIds = new Set<string>();
  const states: Record<string, SessionEvidenceState> = {};

  evidenceItems.forEach((item, index) => {
    if (item.status === 'LOCKED') return;
    const position = { x: 80 + index * 300, y: 120 + (index % 2) * 280, rotation: index % 2 ? -2 : 2 };
    const rawStored = persistedStates[item.id];
    const stored = isPlainObject(rawStored) ? rawStored : {};
    const storedPosition = isPlainObject(stored.boardPosition) ? stored.boardPosition : {};
    const hasPosition =
      typeof storedPosition.x === 'number' &&
      Number.isFinite(storedPosition.x) &&
      typeof storedPosition.y === 'number' &&
      Number.isFinite(storedPosition.y) &&
      typeof storedPosition.rotation === 'number' &&
      Number.isFinite(storedPosition.rotation);
    const status =
      stored.status === 'NEW' || stored.status === 'VIEWED' || stored.status === 'PINNED'
        ? stored.status
        : item.status;
    allowedIds.add(item.id);
    states[item.id] = {
      sessionId: view.sessionId,
      evidenceId: item.id,
      status,
      boardPosition: hasPosition
        ? {
            x: storedPosition.x as number,
            y: storedPosition.y as number,
            rotation: storedPosition.rotation as number,
          }
        : position,
      unlockedAt: typeof stored.unlockedAt === 'string' ? stored.unlockedAt : now,
      viewedAt:
        typeof stored.viewedAt === 'string'
          ? stored.viewedAt
          : item.status === 'VIEWED'
            ? now
            : null,
      pinnedAt: typeof stored.pinnedAt === 'string' ? stored.pinnedAt : null,
    };

    const templateData = isPlainObject(item.templateData) ? item.templateData : {};
    if (Array.isArray(templateData.parts)) {
      templateData.parts.forEach((part, partIndex) => {
        if (isPlainObject(part)) allowedIds.add(`${item.id}::part-${partIndex}`);
      });
    }
  });

  for (const id of allowedIds) {
    if (states[id]) continue;
    const rawStored = persistedStates[id];
    const stored = isPlainObject(rawStored) ? rawStored : null;
    if (!stored) continue;
    const storedPosition = isPlainObject(stored.boardPosition) ? stored.boardPosition : {};
    if (
      typeof storedPosition.x !== 'number' ||
      !Number.isFinite(storedPosition.x) ||
      typeof storedPosition.y !== 'number' ||
      !Number.isFinite(storedPosition.y) ||
      typeof storedPosition.rotation !== 'number' ||
      !Number.isFinite(storedPosition.rotation) ||
      (stored.status !== 'NEW' && stored.status !== 'VIEWED' && stored.status !== 'PINNED')
    ) continue;
    states[id] = {
      sessionId: view.sessionId,
      evidenceId: id,
      status: stored.status,
      boardPosition: {
        x: storedPosition.x,
        y: storedPosition.y,
        rotation: storedPosition.rotation,
      },
      unlockedAt: typeof stored.unlockedAt === 'string' ? stored.unlockedAt : now,
      viewedAt: typeof stored.viewedAt === 'string' ? stored.viewedAt : null,
      pinnedAt: typeof stored.pinnedAt === 'string' ? stored.pinnedAt : null,
    };
  }

  const connections: SessionBoardConnection[] = Array.isArray(persisted.connections)
    ? persisted.connections.flatMap((connection) => {
        if (
          !isPlainObject(connection) ||
          typeof connection.id !== 'string' ||
          typeof connection.fromEvidenceId !== 'string' ||
          typeof connection.toEvidenceId !== 'string' ||
          typeof connection.label !== 'string' ||
          !allowedIds.has(connection.fromEvidenceId) ||
          !allowedIds.has(connection.toEvidenceId) ||
          connection.fromEvidenceId === connection.toEvidenceId
        ) return [];
        return [{
          id: connection.id,
          fromEvidenceId: connection.fromEvidenceId,
          toEvidenceId: connection.toEvidenceId,
          label: connection.label,
        }];
      })
    : [];

  return {
    sessionId: view.sessionId,
    evidenceStates: states,
    connections,
    updatedAt: typeof persisted.updatedAt === 'string' ? persisted.updatedAt : now,
  };
}

function serverEvidenceCategory(type: string): EvidenceCategory {
  if (type === 'character') return 'character';
  if (type === 'photo' || type === 'camera') return 'scene_photos';
  if (type === 'chat' || type === 'letter' || type === 'document') return 'documents_records';
  if (type === 'log') return 'logs_timeline';
  return 'forensic_exam';
}

export function mapServerViewToPlayerSessionBundle(
  v: ServerView,
  resume: StoredResumeRecord | null = null,
  wasResumed = false,
): PlayerSessionBundle {
  const sessionId = v.sessionId;
  const now = new Date().toISOString();
  const deviceIds = new Set(v.devices?.map(device => device.id));
  const evidenceItems: PlayerEvidenceDTO[] = v.evidence.map((item, index) => ({
    id: item.id,
    code: item.code,
    title: item.title,
    category: serverEvidenceCategory(item.type),
    status: item.isNew ? 'NEW' : 'VIEWED',
    summary: item.summary,
    documentTypeLabel: item.documentTypeLabel,
    timestampLabel: item.timestampLabel,
    contentMarkdown: item.contentMarkdown,
    isVictim: item.isVictim,
    ...(item.epilogue ? { epilogue: true } : {}),
    template: item.template,
    templateData: item.templateData,
    ...(item.app && deviceIds.has(item.folder) ? { deviceId: item.folder, app: item.app } : {}),
    assets: item.assets.map(asset => ({ ...asset })),
    boardPosition: { x: 80 + index * 300, y: 120 + (index % 2) * 280, rotation: index % 2 ? -2 : 2 },
  }));
  const boardState = mapServerBoardState(v, evidenceItems);
  const missions: PlayerMissionDTO[] = Array.from({ length: v.case.stageCount }, (_, index) => {
    const recap = v.recaps[index];
    if (index < v.stage || v.done) {
      return {
        id: `stage-${index + 1}`,
        stageNumber: index + 1,
        stageLabel: `Chặng ${index + 1}`,
        status: 'completed',
        title: recap?.title ?? `Chặng ${index + 1}`,
        objective: recap?.outro ?? '',
        completedNote: recap?.explain ?? '',
        checklist: [],
      };
    }
    if (index === v.stage) {
      return {
        id: v.task?.id ?? `stage-${index + 1}`,
        stageNumber: index + 1,
        stageLabel: `Chặng ${index + 1}`,
        status: 'current',
        title: v.stageTitle,
        objective: v.task?.question ?? '',
        checklist: [],
      };
    }
    return {
      id: `stage-${index + 1}`,
      stageNumber: index + 1,
      status: 'locked',
      genericNotice: 'Nhiệm vụ chưa được mở khóa.',
    };
  });
  const suspectOptions = v.people
    .filter(person => !person.victim && person.suspect !== false)
    .map(person => ({ id: person.id, code: person.id.toUpperCase(), label: person.name, roleNote: person.role }));
  const conclusionOptions = (v.task?.options ?? []).map((option, index) => ({ id: option.id, code: String.fromCharCode(65 + index), label: option.label, description: '' }));
  return {
    session: {
      id: sessionId,
      caseId: v.case.id,
      caseSlug: v.case.id,
      caseVersionId: `${v.case.id}-server`,
      versionLabel: '1.0',
      mode: 'guest_solo',
      guestSessionRef: sessionId,
      status: v.done ? 'completed' : 'active',
      currentMissionId: v.task?.id ?? null,
      startedAt: now,
      updatedAt: now,
    },
    caseHeader: {
      caseCode: v.case.code,
      caseTitle: v.case.title,
      badge: v.done ? 'ĐIỀU TRA HOÀN TẤT' : 'HỒ SƠ MỞ',
      currentStageLabel: `Chặng ${Math.min(v.stage + 1, v.case.stageCount)}/${v.case.stageCount}`,
      currentMissionTitle: v.task?.question ?? v.ending?.[0]?.title ?? 'Điều tra hoàn tất',
    },
    missions,
    evidenceItems,
    boardState,
    connectionLabelPresets: [...CONNECTION_LABEL_PRESETS],
    suspectOptions,
    conclusionOptions,
    gameFlow: {
      stage: v.stage,
      stageTitle: v.stageTitle,
      stageLeadIn: v.stageLeadIn ?? null,
      ...(v.stageFilm ? { stageFilm: v.stageFilm } : {}),
      ...(v.films ? { films: v.films } : {}),
      ...(v.nightMap ? { nightMap: v.nightMap } : {}),
      score: v.score,
      done: v.done,
      lost: v.lost ?? false,
      progress: v.progress,
      ...(v.stats ? { stats: v.stats } : {}),
      intro: v.case.intro,
      ...(v.case.topRankTitle ? { topRankTitle: v.case.topRankTitle } : {}),
      ...(v.case.fictionNotice ? { fictionNotice: v.case.fictionNotice } : {}),
      uiAssets: v.case.uiAssets,
      recaps: v.recaps,
      ending: v.ending,
      ...(v.talk ? { talk: v.talk } : {}),
      ...(v.leads ? { leads: v.leads } : {}),
      ...(v.search ? { search: v.search } : {}),
      ...(v.endingMeta ? { endingMeta: v.endingMeta } : {}),
      task: v.task
        ? {
            id: v.task.id,
            type: v.task.type,
            question: v.task.question,
            index: v.task.index,
            count: v.task.count,
            options: v.task.options,
            ...(v.task.verdict ? { verdict: v.task.verdict } : {}),
            ...(v.task.timeline ? { timeline: v.task.timeline } : {}),
            ...(v.task.fill ? { fill: v.task.fill } : {}),
            ...(v.task.excerpts ? { excerpts: v.task.excerpts } : {}),
            statement: v.task.statement,
            requiresPassword: v.task.requiresPassword,
            passwordUnlocked: v.task.passwordUnlocked,
            requiresEvidence: v.task.requiresEvidence,
            minEvidence: v.task.minEvidence,
            requiresSuspect: v.task.requiresSuspect,
            ...(v.task.finalDecision ? { finalDecision: true } : {}),
            hints: v.task.hints,
            hintsLeft: v.task.hintsLeft,
            ...(v.task.leadsLeft ? { leadsLeft: v.task.leadsLeft } : {}),
            ...(v.leads?.state === 'free' ? { leadFree: true } : {}),
            // Đối chất, nộp kết luận và phiếu tương tác nhiều ô trừ theo mức chứng cứ.
            wrongPenalty:
              v.task.type === 'confront' ||
              v.task.type === 'verdict' ||
              v.task.type === 'timeline' ||
              v.task.type === 'fill' ||
              v.task.requiresEvidence
                ? v.penalty?.wrongEvidence
                : v.penalty?.wrong,
            hintPenalty: v.penalty?.hint,
          }
        : null,
      result: v.result,
      resume: {
        wasResumed,
        introSeen: resume?.introSeen ?? false,
        boardInitialized: resume?.boardInitialized ?? false,
        pendingTransitionStage: resume?.pendingTransitionStage ?? null,
      },
    },
    ...(v.devices ? { devices: v.devices } : {}),
    sealedFolders: v.folders
      .filter(folder => folder.sealed > 0 && !folder.requiresPassword && !folder.device && folder.id !== 'characters')
      .map(({ id, code, title, description, sealed, supplement }) => ({
        id,
        code,
        title,
        ...(description ? { description } : {}),
        sealed,
        supplement,
      })),
    passwordFolders: v.folders
      .filter(folder => folder.requiresPassword && !folder.passwordUnlocked)
      .map(({ id, code, title, description, passwordHint, passwordLength, lock }) => ({
        id,
        code,
        title,
        ...(description ? { description } : {}),
        ...(passwordHint ? { passwordHint } : {}),
        ...(passwordLength ? { passwordLength } : {}),
        ...(lock ? { lock } : {}),
      })),
  };
}

async function openAvailableFolders(
  initialView: ServerView,
  signal?: AbortSignal,
): Promise<ServerView> {
  let currentView = initialView;
  const openedFolders = new Set<string>();
  while (true) {
    // Chỉ tự mở hồ sơ nhân vật và thiết bị đã mở khóa; túi giấy hồ sơ giữ nguyên niêm phong để người chơi tự bóc.
    const nextFolder = currentView.folders.find(
      (folder) => folder.sealed > 0 &&
        (!folder.requiresPassword || folder.passwordUnlocked) &&
        (folder.id === 'characters' || Boolean(folder.device)) &&
        !openedFolders.has(folder.id),
    );
    if (!nextFolder) return currentView;
    openedFolders.add(nextFolder.id);
    currentView = await gameApi.open(currentView.sessionId, nextFolder.id, signal);
  }
}

/** Hạn sớm nhất trong các địa chỉ ảnh có chữ ký; không có ảnh nào thì là vô hạn. */
export function earliestAssetExpiry(bundle: PlayerSessionBundle): number {
  const refs: readonly PlayerAssetRef[] = [
    ...bundle.evidenceItems.flatMap((item) => (item.status === 'LOCKED' ? [] : item.assets)),
    ...(bundle.gameFlow?.uiAssets.ending ?? []),
  ];
  return refs.reduce(
    (earliest, { expiresAt }) => (expiresAt ? Math.min(earliest, Date.parse(expiresAt)) : earliest),
    Infinity,
  );
}

/** Thay địa chỉ ảnh, giữ nguyên mọi thứ khác. Phiên đã đổi thì trả lại đúng bản đang có. */
export function withRefreshedAssets(
  bundle: PlayerSessionBundle,
  fresh: RefreshedAssets,
): PlayerSessionBundle {
  if (bundle.session.id !== fresh.sessionId) return bundle;
  const { gameFlow } = bundle;
  return {
    ...bundle,
    evidenceItems: bundle.evidenceItems.map((item) => {
      if (item.status === 'LOCKED') return item;
      const assets = fresh.evidence[item.id];
      return assets ? { ...item, assets } : item;
    }),
    ...(gameFlow && {
      gameFlow: {
        ...gameFlow,
        uiAssets: {
          ...fresh.uiAssets,
          introAudio: fresh.uiAssets.introAudio ?? gameFlow.uiAssets.introAudio,
          // Xin địa chỉ trước lúc phá án mà nhận sau đó thì chưa có ảnh kết.
          ending: fresh.uiAssets.ending.length > 0 ? fresh.uiAssets.ending : gameFlow.uiAssets.ending,
        },
      },
    }),
  };
}

function bundleAfterAsking(sessionId: string, updated: GameView): PlayerSessionBundle {
  const existing = readResumeRecord(updated.case.id);
  const record: StoredResumeRecord = {
    sessionId,
    lastActivity: Date.now(),
    introSeen: existing?.introSeen ?? true,
    boardInitialized: existing?.boardInitialized ?? false,
    pendingTransitionStage: existing?.pendingTransitionStage ?? null,
  };
  writeResumeRecord(updated.case.id, record);
  return mapServerViewToPlayerSessionBundle(updated, record, true);
}

const serverPlayerSessionRepository: PlayerSessionRepository = {
  async refreshAssets(sessionId, options) {
    const view = await gameApi.load(sessionId, options?.signal);
    return {
      sessionId: view.sessionId,
      evidence: Object.fromEntries(view.evidence.map((item) => [item.id, item.assets])),
      uiAssets: view.case.uiAssets,
    };
  },
  async startOrLoadPreviewSession(caseSlug, options) {
    assertNotAborted(options?.signal);
    let record = options?.forceNew ? null : readResumeRecord(caseSlug);
    let currentView: ServerView | null = null;
    let wasResumed = false;
    if (record && Date.now() - record.lastActivity < RESUME_TTL_MS) {
      try {
        currentView = await gameApi.load(record.sessionId, options?.signal);
        wasResumed = true;
      } catch (error) {
        if (!(error instanceof GameApiError) || error.status !== 404) throw error;
        deleteResumeRecord(caseSlug);
        record = null;
      }
    } else if (record) {
      deleteResumeRecord(caseSlug);
      record = null;
    }
    if (!currentView) {
      currentView = await gameApi.start(caseSlug, options?.signal);
      record = {
        sessionId: currentView.sessionId,
        lastActivity: Date.now(),
        introSeen: false,
        boardInitialized: false,
        pendingTransitionStage: null,
      };
      wasResumed = false;
    }
    currentView = await openAvailableFolders(currentView, options?.signal);
    record = {
      sessionId: currentView.sessionId,
      lastActivity: Date.now(),
      introSeen: wasResumed ? record?.introSeen ?? false : false,
      boardInitialized: wasResumed ? record?.boardInitialized ?? false : false,
      pendingTransitionStage: wasResumed ? record?.pendingTransitionStage ?? null : null,
    };
    writeResumeRecord(caseSlug, record);
    return mapServerViewToPlayerSessionBundle(currentView, record, wasResumed);
  },
  async openFolder(sessionId, folderId, options) {
    assertNotAborted(options?.signal);
    const updated = await gameApi.open(sessionId, folderId, options?.signal);
    const existing = readResumeRecord(updated.case.id);
    const record: StoredResumeRecord = {
      sessionId,
      lastActivity: Date.now(),
      introSeen: existing?.introSeen ?? true,
      boardInitialized: existing?.boardInitialized ?? false,
      pendingTransitionStage: existing?.pendingTransitionStage ?? null,
    };
    writeResumeRecord(updated.case.id, record);
    return mapServerViewToPlayerSessionBundle(updated, record, true);
  },
  async answerCurrentTask(sessionId, taskId, choice, evidenceIds, options) {
    assertNotAborted(options?.signal);
    let updated: ServerView = evidenceIds !== undefined && options?.statement === undefined
      ? await gameApi.submit(sessionId, { taskId, choice, evidenceIds }, options?.signal)
      : await gameApi.answer(sessionId, {
          taskId,
          choice,
          ...(options?.statement !== undefined ? { statement: options.statement } : {}),
          ...(options?.statement !== undefined && evidenceIds?.[0]
            ? { evidenceId: evidenceIds[0] }
            : {}),
          ...(options?.verdicts ? { verdicts: options.verdicts } : {}),
          ...(options?.placements ? { placements: options.placements } : {}),
          ...(options?.fields ? { fields: options.fields } : {}),
        }, options?.signal);
    const result = updated.result;
    updated = await openAvailableFolders(updated, options?.signal);
    updated.result = result;
    const existing = readResumeRecord(updated.case.id);
    const record: StoredResumeRecord = {
      sessionId,
      lastActivity: Date.now(),
      introSeen: existing?.introSeen ?? true,
      boardInitialized: existing?.boardInitialized ?? false,
      pendingTransitionStage:
        result?.stageCleared !== undefined
          ? updated.done ? 'ending' : result.stageCleared + 1
          : existing?.pendingTransitionStage ?? null,
    };
    writeResumeRecord(updated.case.id, record);
    return mapServerViewToPlayerSessionBundle(updated, record, true);
  },
  async unlockPassword(sessionId, password, options) {
    assertNotAborted(options?.signal);
    let updated = await gameApi.unlock(
      sessionId,
      password,
      options?.folderId,
      options?.signal,
    );
    if (options?.folderId) {
      updated = await gameApi.open(sessionId, options.folderId, options.signal);
    }
    const result = updated.result;
    const existing = readResumeRecord(updated.case.id);
    const record: StoredResumeRecord = {
      sessionId,
      lastActivity: Date.now(),
      introSeen: existing?.introSeen ?? true,
      boardInitialized: existing?.boardInitialized ?? false,
      pendingTransitionStage:
        result?.stageCleared !== undefined
          ? updated.done ? 'ending' : result.stageCleared + 1
          : existing?.pendingTransitionStage ?? null,
    };
    writeResumeRecord(updated.case.id, record);
    return mapServerViewToPlayerSessionBundle(updated, record, true);
  },
  async requestTaskHint(sessionId, options) {
    assertNotAborted(options?.signal);
    return bundleAfterAsking(sessionId, await gameApi.hint(sessionId, options?.signal));
  },
  async askAround(sessionId, ask, options) {
    assertNotAborted(options?.signal);
    return bundleAfterAsking(
      sessionId,
      'query' in ask
        ? await gameApi.search(sessionId, ask.query, options?.signal)
        : await gameApi.message(sessionId, ask.person, ask.text, options?.signal),
    );
  },
  saveSessionProgress(caseId, sessionId, progress) {
    const existing = readResumeRecord(caseId);
    if (!existing || existing.sessionId !== sessionId) {
      throw new RepositoryError('system', 'SESSION_SAVE_FAILED', 'Không tìm thấy phiên cần lưu.');
    }
    writeResumeRecord(caseId, {
      ...existing,
      ...progress,
      sessionId,
      lastActivity: Date.now(),
    });
  },
  async updateSessionBoardState(sessionId, nextState, options) {
    assertNotAborted(options?.signal);
    const valid = cloneBoardState(nextState);
    await gameApi.saveBoard(sessionId, {
      sessionId: valid.sessionId,
      evidenceStates: valid.evidenceStates,
      connections: valid.connections,
      updatedAt: valid.updatedAt,
    }, options?.signal);
    touchResumeRecordForSession(sessionId);
    return valid;
  },
  async resetPreviewSessionBoard(sessionId, options) {
    assertNotAborted(options?.signal);
    const view = await gameApi.load(sessionId, options?.signal);
    const initial = mapServerViewToPlayerSessionBundle({ ...view, board: {} }).boardState;
    const next: SessionBoardState = {
      ...initial,
      evidenceStates: Object.fromEntries(
        Object.entries(initial.evidenceStates).map(([id, state]) => [
          id,
          { ...state, status: 'NEW' as const, pinnedAt: null, viewedAt: null },
        ]),
      ),
    };
    await gameApi.saveBoard(sessionId, {
      sessionId: next.sessionId,
      evidenceStates: next.evidenceStates,
      connections: next.connections,
      updatedAt: next.updatedAt,
    }, options?.signal);
    touchResumeRecordForSession(sessionId);
    return cloneBoardState(next);
  },
  async submitMissionAttempt(request, options) {
    assertNotAborted(options?.signal);
    const updated = await gameApi.submit(
      request.sessionId,
      {
        taskId: request.missionId,
        choice: request.conclusionId,
        suspectId: request.suspectId,
        evidenceIds: request.evidenceIds,
        optionalNote: request.optionalNote,
        ...(request.confirmFinal ? { confirmFinal: true } : {}),
      },
      options?.signal,
    );
    const result = updated.result;
    if (typeof result?.correct !== 'boolean') {
      throw new RepositoryError(
        'system',
        'SUBMIT_RESULT_MISSING',
        'Máy chủ không trả về kết quả xác thực.',
      );
    }
    const existing = readResumeRecord(updated.case.id);
    const record: StoredResumeRecord = {
      sessionId: request.sessionId,
      lastActivity: Date.now(),
      introSeen: existing?.introSeen ?? true,
      boardInitialized: existing?.boardInitialized ?? false,
      pendingTransitionStage:
        result.stageCleared !== undefined
          ? updated.done ? 'ending' : result.stageCleared + 1
          : existing?.pendingTransitionStage ?? null,
    };
    writeResumeRecord(updated.case.id, record);
    return {
      submissionId: `server-${Date.now()}`,
      sessionId: request.sessionId,
      missionId: request.missionId,
      outcome: result.correct ? 'accepted' : 'needs_revision',
      recordedAt: new Date().toISOString(),
      message: result.correct
        ? 'Kết luận chính xác. Hồ sơ đã được xác nhận.'
        : result.wrongMessage ?? 'Kết luận chưa chính xác. Hãy đối chiếu lại chứng cứ.',
      correct: result.correct,
      wrongMessage: result.wrongMessage,
      bundle: mapServerViewToPlayerSessionBundle(updated, record, true),
    };
  },
};

export const playerSessionRepository: PlayerSessionRepository =
  typeof window === 'undefined' ? mockPlayerSessionRepository : serverPlayerSessionRepository;

/** Phiên đang chơi dở, đủ để hiện nút "Chơi tiếp" ở trang ngoài. */
export interface SavedCaseProgress {
  readonly caseSlug: string;
  readonly stage: number;
  readonly stageCount: number;
  readonly task: { readonly index: number; readonly count: number } | null;
  readonly score: number;
}

/** Bản lưu còn trong hạn, mới chơi gần nhất đứng đầu. Bản lưu hỏng thì bỏ qua. */
const savedSessions = (caseSlugs: readonly string[]): { caseSlug: string; sessionId: string }[] =>
  caseSlugs
    .flatMap((caseSlug) => {
      try {
        const record = readResumeRecord(caseSlug);
        return record?.introSeen && Date.now() - record.lastActivity < RESUME_TTL_MS
          ? [{ caseSlug, ...record }]
          : [];
      } catch {
        return [];
      }
    })
    .sort((a, b) => b.lastActivity - a.lastActivity);

/** Phiên đã mất, đã thua hoặc đã phá án thì coi như không có. */
async function loadProgress(caseSlug: string, sessionId: string, signal?: AbortSignal): Promise<SavedCaseProgress | null> {
  try {
    const view = await gameApi.load(sessionId, signal);
    if (view.done || view.lost) return null;
    return {
      caseSlug,
      stage: view.stage + 1,
      stageCount: view.case.stageCount,
      task: view.task && { index: view.task.index, count: view.task.count },
      score: view.score,
    };
  } catch (error) {
    if (isAbortError(error)) throw error;
    return null;
  }
}

/** Tìm vụ chơi gần nhất còn đang dở. Chỉ đọc: không gia hạn, không xóa bản lưu. */
export async function findSavedProgress(
  caseSlugs: readonly string[],
  options?: RequestOptions,
): Promise<SavedCaseProgress | null> {
  for (const { caseSlug, sessionId } of savedSessions(caseSlugs)) {
    const progress = await loadProgress(caseSlug, sessionId, options?.signal);
    if (progress) return progress;
  }
  return null;
}

/** Mọi vụ đang chơi dở, mới chơi gần nhất đứng đầu. Chỉ đọc. */
export async function listSavedProgress(
  caseSlugs: readonly string[],
  options?: RequestOptions,
): Promise<SavedCaseProgress[]> {
  const found = await Promise.all(
    savedSessions(caseSlugs).map(({ caseSlug, sessionId }) => loadProgress(caseSlug, sessionId, options?.signal)),
  );
  return found.filter((progress) => progress !== null);
}
