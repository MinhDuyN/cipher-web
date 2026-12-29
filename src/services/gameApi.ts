import { isAbortError } from '@/services/asyncTypes';
import type { PlayerAssetRef, PublicPlayerAssetRef } from '@/types/domain/asset';
import type { DeviceApp, PlayerDevice } from '@/types/domain/evidence';

export class GameApiError extends Error {
  constructor(readonly status: number, message: string) {
    super(message);
    this.name = 'GameApiError';
  }
}

// Mọi hàm trả về toàn bộ trạng thái mới: FE chỉ cần setState rồi render lại.
async function call<T = GameView>(
  url: string,
  body?: unknown,
  signal?: AbortSignal,
): Promise<T> {
  const init: RequestInit = {
    ...(body === undefined
      ? {}
      : { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }),
    signal,
  };
  let res: Response;
  try {
    res = await fetch(url, init);
  } catch (error) {
    if (isAbortError(error)) throw error;
    throw new GameApiError(0, 'Không kết nối được máy chủ. Kiểm tra mạng rồi thử lại.');
  }
  let data: { error?: unknown };
  try {
    data = await res.json() as { error?: unknown };
  } catch (error) {
    if (isAbortError(error)) throw error;
    // Luôn là mã 0, kể cả khi HTTP 404: đường hầm tắt cũng trả trang HTML 404,
    // mà mã 404 thật thì khiến ván đang lưu bị xóa.
    throw new GameApiError(0, 'Máy chủ chưa sẵn sàng. Bạn thử lại sau ít phút.');
  }
  if (!res.ok) {
    throw new GameApiError(
      res.status,
      typeof data.error === 'string' ? data.error : 'Yêu cầu không thành công.',
    );
  }
  return data as T;
}

/** Một câu lời dẫn. Có `scene` thì vụ án mở đầu như phim thay cho trang chữ. */
export interface IntroLine {
  speaker: string;
  text: string;
  scene?: 'room' | 'voice' | 'desktop' | 'photo';
  /** Giờ trên máy ở cảnh này, dạng "05/12/2026 21:14". */
  at?: string;
  /** Tài liệu có ảnh cần hiện, hoặc trang web tìm ra. */
  evidence?: string;
  /** Tấm thứ mấy trong tài liệu, đếm từ 1. */
  photo?: number;
  /** Người gửi tin nhắn thoại. */
  person?: string;
}

export interface Page { text?: string; src?: string; messages?: { from: string; time: string; text: string }[] }
export interface Evidence {
  id: string;
  code: string;
  folder: string;
  stage: number;
  type: string;
  title: string;
  summary: string;
  documentTypeLabel: string;
  timestampLabel: string;
  contentMarkdown: string;
  pages?: Page[];
  template?: string;
  templateData?: unknown;
  assets: readonly PlayerAssetRef[];
  isNew: boolean;
  isVictim?: boolean;
  epilogue?: boolean;
  app?: DeviceApp;
}
export interface PublicCaseDTO {
  id: string;
  slug: string;
  code: string;
  title: string;
  coverAssetId: string | null;
  coverAsset?: PublicPlayerAssetRef;
  coverAssetUrl?: string;
  publicCharacters: {
    id: string;
    code: string;
    portraitAssetId: string | null;
    portraitAsset?: PublicPlayerAssetRef | null;
    portraitAssetUrl: string | null;
  }[];
}
export type VerdictValue = 'proven' | 'refuted' | 'unproven';
export type TaskType = 'choice' | 'person' | 'confront' | 'password' | 'verdict' | 'timeline' | 'fill' | 'excerpt';

export interface GameViewTaskVerdict {
  formCode?: string;
  claims: { id: string; text: string }[];
}
export interface GameViewTaskTimeline {
  subtitle?: string;
  slots: { id: string; time: string; source?: string }[];
  cards: { id: string; label: string; detail?: string; personId?: string }[];
}
export interface GameViewTaskFill {
  formCode?: string;
  fields: { id: string; label: string; placeholder?: string }[];
}
export interface GameViewTaskExcerpt {
  id: string;
  source: string;
  quote: string;
}

/** Cuộc trò chuyện với một người quen: nhắn thêm được, và họ trả lời. */
export interface TalkThread {
  readonly person: string;
  readonly name: string;
  /** Các đoạn chat cũ với người này; đoạn mới nhất nối tiếp bằng `messages`. */
  readonly evidence: readonly string[];
  readonly canReply: boolean;
  readonly suggestions: readonly string[];
  readonly messages: readonly { readonly me: boolean; readonly text: string; readonly at: string }[];
}

/** Trang hỏi đáp người chơi đã tìm ra trên trình duyệt. */
export interface FoundPage {
  readonly query: string;
  readonly title: string;
  readonly answers: readonly (readonly [string, string])[];
}

export interface WebSearch {
  readonly suggestions: readonly string[];
  readonly found: readonly FoundPage[];
}

export interface GameView {
  sessionId: string; stage: number; score: number; done: boolean; lost?: boolean; board: Record<string, unknown>;
  /** Thiếu khi máy chủ là bản cũ. */
  penalty?: { wrong: number; wrongEvidence: number; hint: number };
  stats?: { startedAt: number | null; finishedAt: number | null; wrongCount: number; hintsUsed: number };
  stageTitle: string;
  stageLeadIn?: string | null;
  case: {
    id: string; code: string; title: string; stageCount: number; topRankTitle?: string;
    intro: IntroLine[];
    uiAssets: {
      cover?: readonly PublicPlayerAssetRef[];
      intro: readonly PublicPlayerAssetRef[];
      introAudio?: readonly PublicPlayerAssetRef[];
      transitions: readonly PublicPlayerAssetRef[];
      ending: readonly PlayerAssetRef[];
    };
  };
  people: { id: string; name: string; role: string; victim?: boolean; suspect?: boolean }[];
  folders: {
    id: string; code: string; title: string; device?: PlayerDevice['device']; description?: string; passwordHint?: string; sealed: number; supplement: boolean;
    requiresPassword: boolean; passwordUnlocked: boolean; passwordLength?: number; lock?: 'keypad' | 'dial' | 'password';
  }[];
  /** Chỉ có khi vụ án có thiết bị mở được. */
  devices?: PlayerDevice[];
  evidence: Evidence[];
  progress: { viewed: number; total: number };
  /** Chỉ có khi vụ án cho nhắn tin và tìm trên trình duyệt để lấy gợi ý. */
  talk?: TalkThread[];
  search?: WebSearch;
  task: null | {
    id: string; type: TaskType; question: string; index: number; count: number;
    options?: { id: string; label: string }[];
    verdict?: GameViewTaskVerdict;
    timeline?: GameViewTaskTimeline;
    fill?: GameViewTaskFill;
    excerpts?: GameViewTaskExcerpt[];
    statement: null | { index: number; count: number; personId: string; text: string; source: string };
    requiresPassword: boolean; passwordUnlocked: boolean;
    requiresEvidence: boolean;
    minEvidence: number;
    requiresSuspect: boolean;
    finalDecision?: boolean;
    hints: string[]; hintsLeft: number;
    /** Số gợi ý còn chờ người chơi đi hỏi hoặc đi tìm. */
    leadsLeft?: number;
  };
  /** Chỉ gồm chặng đã xong. `reviews` là từng câu kèm đáp án và lời giải thích. */
  recaps: {
    title: string; outro: string; explain: string;
    reviews: { question: string; conclusion?: string; proof?: string; explain?: string }[];
  }[];
  ending: null | { title: string; text: string }[];
  endingMeta?: null | { id: string; label: string; tone?: 'secret' | 'true' | 'bittersweet' | 'bad' };
  result?: { correct?: boolean; unlocked?: boolean; folderId?: string; lost?: boolean; stageCleared?: number; submitted?: boolean; endingId?: string; wrongMessage?: string; explain?: string };
}

const s = (id: string) => `/api/sessions/${id}`;
export const gameApi = {
  cases: (signal?: AbortSignal) => call<PublicCaseDTO[]>('/api/cases', undefined, signal),
  start: (caseId: string, signal?: AbortSignal) =>
    call<GameView>('/api/sessions', { caseId }, signal),
  load: (id: string, signal?: AbortSignal) =>
    call<GameView>(s(id), undefined, signal),
  open: (id: string, folderId: string, signal?: AbortSignal) =>
    call<GameView>(`${s(id)}/open`, { folderId }, signal),
  unlock: (id: string, password: string, folderId?: string, signal?: AbortSignal) =>
    call<GameView>(`${s(id)}/unlock`, { password, ...(folderId ? { folderId } : {}) }, signal),
  view: (id: string, evidenceId: string, signal?: AbortSignal) =>
    call<GameView>(`${s(id)}/view`, { evidenceId }, signal),
  hint: (id: string, signal?: AbortSignal) =>
    call<GameView>(`${s(id)}/hint`, {}, signal),
  message: (id: string, person: string, text: string, signal?: AbortSignal) =>
    call<GameView>(`${s(id)}/message`, { person, text }, signal),
  search: (id: string, query: string, signal?: AbortSignal) =>
    call<GameView>(`${s(id)}/search`, { query }, signal),
  answer: (
    id: string,
    a: {
      taskId: string;
      choice?: string;
      statement?: number;
      evidenceId?: string;
      verdicts?: Readonly<Record<string, VerdictValue>>;
      placements?: Readonly<Record<string, string>>;
      fields?: Readonly<Record<string, string>>;
    },
    signal?: AbortSignal,
  ) => call<GameView & { result?: { correct: boolean; lost?: boolean; stageCleared?: number; wrongMessage?: string; explain?: string } }>(
    `${s(id)}/answer`,
    a,
    signal,
  ),
  submit: (
    id: string,
    a: {
      taskId: string;
      choice: string;
      suspectId?: string;
      evidenceIds: readonly string[];
      optionalNote?: string;
      confirmFinal?: boolean;
    },
    signal?: AbortSignal,
  ) => call<GameView & { result?: { correct: boolean; lost?: boolean; stageCleared?: number; submitted?: boolean; endingId?: string; wrongMessage?: string; explain?: string } }>(
    `${s(id)}/submit`,
    a,
    signal,
  ),
  saveBoard: (id: string, board: Record<string, unknown>, signal?: AbortSignal) =>
    call<GameView>(`${s(id)}/board`, { board }, signal),
};
