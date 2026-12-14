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
  type RequestOptions,
} from '@/services/asyncTypes';
import type {
  MissionSubmissionRequest,
  MissionSubmissionResponse,
  PlaySession,
  PlayerEvidenceDTO,
  PlayerMissionDTO,
  SessionBoardConnection,
  SessionBoardState,
  SessionEvidenceState,
} from '@/types/domain';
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
  readonly connectionLabelPresets: readonly string[];
  readonly suspectOptions: readonly PreviewSuspectOption[];
  readonly conclusionOptions: readonly PreviewConclusionOption[];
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
  startOrLoadPreviewSession(
    caseSlug: string,
    options?: RequestOptions,
  ): Promise<PlayerSessionBundle>;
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
  ): Promise<MissionSubmissionResponse>;
}

const PREVIEW_SESSION_ID = 'preview-session-case-001';
const PREVIEW_CASE_ID = 'case-001';
const PREVIEW_CASE_VERSION_ID = 'case-001-preview-v2-2';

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
        : 'case-001';
    const slugCheck = validateIdentifier(rawSlug, 'caseSlug');
    if (!slugCheck.valid || !slugCheck.value) {
      throw new RepositoryError(
        'business',
        'INVALID_CASE_SLUG',
        'Mã hồ sơ vụ án không hợp lệ.',
      );
    }
    const normalizedSlug = slugCheck.value;
    const sessionId =
      normalizedSlug === 'case-001'
        ? PREVIEW_SESSION_ID
        : `preview-session-${normalizedSlug}`;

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
      caseId: PREVIEW_CASE_ID,
      caseSlug: normalizedSlug,
      caseVersionId: PREVIEW_CASE_VERSION_ID,
      versionLabel: 'v2.2',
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

    return {
      submissionId: `preview-sub-${Date.now()}`,
      sessionId: validReq.sessionId,
      missionId: validReq.missionId,
      outcome: 'recorded_preview',
      recordedAt: new Date().toISOString(),
      message:
        'Bản xem trước — Không chấm đúng/sai & chưa gửi dữ liệu lên hệ thống thật.',
    };
  },
};

type ServerView = {
  sessionId: string; stage: number; score: number; done: boolean; board: Record<string, unknown>;
  case: { id: string; code: string; title: string; stageCount: number; intro: { speaker: string; text: string }[] };
  people: { id: string; name: string; role: string; victim?: boolean }[];
  evidence: { id: string; code: string; folder: string; stage: number; type: string; title: string; template?: string; templateData?: unknown; summary: string; documentTypeLabel: string; timestampLabel: string; contentMarkdown: string; assets: { category: string; deliveryUrl: string; altText: string }[] }[];
  task: { id: string; type: 'choice' | 'person' | 'confront'; question: string; options?: { id: string; label: string }[]; hints: string[]; hintsLeft: number } | null;
};

const serverBoardStates = new Map<string, SessionBoardState>();
const toAsset = (caseId: string, item: ServerView['evidence'][number], asset: ServerView['evidence'][number]['assets'][number]) => ({
  assetId: `${caseId}-${item.id}`,
  category: asset.category === 'evidence' ? 'evidence' : 'scene',
  deliveryType: 'private_signed',
  deliveryUrl: asset.deliveryUrl,
  expiresAt: new Date(Date.now() + 86400000).toISOString(),
  altText: asset.altText,
} as const);

function serverBundle(v: ServerView): PlayerSessionBundle {
  const sessionId = v.sessionId;
  const now = new Date().toISOString();
  const evidenceItems: PlayerEvidenceDTO[] = v.evidence.map((item, index) => ({
    id: item.id, code: item.code, title: item.title, category: item.type === 'character' ? 'character' : item.type === 'photo' ? 'scene_photos' : item.type === 'chat' ? 'documents_records' : 'forensic_exam', status: 'NEW', summary: item.summary, documentTypeLabel: item.documentTypeLabel, timestampLabel: item.timestampLabel, contentMarkdown: item.contentMarkdown, template: item.template, templateData: item.templateData, assets: item.assets.map(a => toAsset(v.case.id, item, a)), boardPosition: { x: 80 + index * 300, y: 120 + (index % 2) * 280, rotation: index % 2 ? -1 : 1 },
  }));
  const evidenceStates: Record<string, SessionEvidenceState> = Object.fromEntries(evidenceItems.map((item, index) => [item.id, { sessionId, evidenceId: item.id, status: 'NEW', boardPosition: { x: 80 + index * 300, y: 120 + (index % 2) * 280, rotation: index % 2 ? -1 : 1 }, unlockedAt: now, viewedAt: null, pinnedAt: null }]));
  const boardState: SessionBoardState = { sessionId, evidenceStates, connections: [], updatedAt: now };
  serverBoardStates.set(sessionId, boardState);
  const missions: PlayerMissionDTO[] = Array.from({ length: v.case.stageCount }, (_, i) => i < v.stage ? { id: `stage-${i + 1}`, stageNumber: i + 1, stageLabel: `Mission ${i + 1}`, status: 'completed', title: `Mission ${i + 1}`, objective: '', completedNote: '', checklist: [] } : i === v.stage ? { id: v.task?.id ?? `stage-${i + 1}`, stageNumber: i + 1, stageLabel: `Mission ${i + 1}`, status: 'current', title: i === 0 ? 'Bà Mai chết như thế nào?' : `Mission ${i + 1}`, objective: v.task?.question ?? '', checklist: [] } : { id: `stage-${i + 1}`, stageNumber: i + 1, status: 'locked', genericNotice: 'Nhiệm vụ chưa được mở khóa.' });
  const suspectOptions = v.people.filter(person => !person.victim).map(person => ({ id: person.id, code: person.id.toUpperCase(), label: person.name, roleNote: person.role }));
  const conclusionOptions = (v.task?.options ?? []).map(option => ({ id: option.id, code: option.id, label: option.label, description: 'Lựa chọn kết luận điều tra' }));
  return { session: { id: sessionId, caseId: v.case.id, caseSlug: v.case.id, caseVersionId: `${v.case.id}-server`, versionLabel: '1.0', mode: 'guest_solo', guestSessionRef: sessionId, status: 'active', currentMissionId: v.task?.id ?? null, startedAt: now, updatedAt: now }, caseHeader: { caseCode: v.case.code, caseTitle: v.case.title, badge: 'HỒ SƠ MỞ', currentStageLabel: `Mission ${v.stage + 1}`, currentMissionTitle: v.task?.question ?? '' }, missions, evidenceItems, boardState, connectionLabelPresets: [], suspectOptions, conclusionOptions };
}

const serverPlayerSessionRepository: PlayerSessionRepository = {
  async startOrLoadPreviewSession(caseSlug, options) {
    assertNotAborted(options?.signal);
    const res = await fetch('/api/sessions', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ caseId: caseSlug }), signal: options?.signal });
    if (!res.ok) throw new RepositoryError('system', 'START_FAILED', 'Không thể mở hồ sơ vụ án.');
    const started = await res.json() as ServerView;
    const open = await fetch(`/api/sessions/${started.sessionId}/open`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ folderId: 'm1' }), signal: options?.signal });
    if (!open.ok) throw new RepositoryError('system', 'OPEN_FAILED', 'Không thể mở hồ sơ Mission 1.');
    await open.json();
    const chars = await fetch(`/api/sessions/${started.sessionId}/open`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ folderId: 'chars' }), signal: options?.signal });
    if (!chars.ok) throw new RepositoryError('system', 'OPEN_FAILED', 'Không thể mở hồ sơ nhân vật.');
    return serverBundle(await chars.json() as ServerView);
  },
  async updateSessionBoardState(sessionId, nextState) { const valid = cloneBoardState(nextState); serverBoardStates.set(sessionId, valid); return valid; },
  async resetPreviewSessionBoard(sessionId) { const current = serverBoardStates.get(sessionId); if (!current) throw new RepositoryError('business', 'INVALID_SESSION_ID', 'Phiên không tồn tại.'); const next: SessionBoardState = { ...current, evidenceStates: Object.fromEntries(Object.entries(current.evidenceStates).map(([id, s]) => [id, { ...s, status: 'NEW' as const, pinnedAt: null, viewedAt: null }])) }; serverBoardStates.set(sessionId, next); return cloneBoardState(next); },
  async submitMissionAttempt(request, options) { assertNotAborted(options?.signal); const res = await fetch(`/api/sessions/${request.sessionId}/submit`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ taskId: request.missionId, evidenceIds: request.evidenceIds }), signal: options?.signal }); if (!res.ok) throw new RepositoryError('business', 'SUBMIT_FAILED', 'Không thể nộp kết quả.'); const data = await res.json(); return { submissionId: `server-${Date.now()}`, sessionId: request.sessionId, missionId: request.missionId, outcome: data.result?.correct ? 'accepted' : 'needs_revision', recordedAt: new Date().toISOString(), message: data.result?.correct ? 'Đã ghi nhận.' : 'Chưa đúng.' }; },
};

export const playerSessionRepository: PlayerSessionRepository =
  typeof window === 'undefined' ? mockPlayerSessionRepository : serverPlayerSessionRepository;
