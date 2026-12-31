import { isAbortError, RepositoryError } from '@/services/asyncTypes';
import type { PlayerAssetRef, PublicPlayerAssetRef } from '@/types/domain/asset';
import type { DeviceApp, PlayerDevice } from '@/types/domain/evidence';

export class GameApiError extends Error {
  constructor(readonly status: number, message: string) {
    super(message);
    this.name = 'GameApiError';
  }
}

async function request<T = GameView>(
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
  // Vụ đang tạm ngưng: hiện đúng lời của máy chủ, không phải lời báo lỗi chung.
  if (res.status === 423 && typeof data.error === 'string') {
    throw new RepositoryError('business', 'CASE_PAUSED', data.error);
  }
  if (!res.ok) {
    throw new GameApiError(
      res.status,
      typeof data.error === 'string' ? data.error : 'Yêu cầu không thành công.',
    );
  }
  return data as T;
}

/** Bản lưu đã mã hóa của máy chủ, mỗi vụ giữ một bản mới nhất. */
const SAVE_PREFIX = 'cipher:save:';

function keepSave(data: unknown): void {
  const { sessionId, save, case: played } = (data ?? {}) as { sessionId?: string; save?: string; case?: { id?: string } };
  if (!sessionId || !save || !played?.id) return;
  try {
    window.localStorage.setItem(`${SAVE_PREFIX}${played.id}`, JSON.stringify({ sessionId, save }));
  } catch {
    // Bộ nhớ trình duyệt đầy hoặc bị chặn: vẫn chơi được, chỉ thiếu bản dự phòng.
  }
}

function findSave(sessionId: string): string | null {
  try {
    const storage = window.localStorage;
    for (let i = 0; i < storage.length; i += 1) {
      const key = storage.key(i);
      if (!key?.startsWith(SAVE_PREFIX)) continue;
      const kept = JSON.parse(storage.getItem(key) ?? 'null') as { sessionId?: unknown; save?: unknown } | null;
      if (kept?.sessionId === sessionId && typeof kept.save === 'string') return kept.save;
    }
  } catch {
    // Không đọc được thì coi như không có bản lưu.
  }
  return null;
}

// Mọi hàm trả về toàn bộ trạng thái mới: FE chỉ cần setState rồi render lại.
// Máy chủ không còn ván (404) thì gửi lại bản lưu trong trình duyệt rồi làm lại đúng việc vừa rồi.
async function call<T = GameView>(url: string, body?: unknown, signal?: AbortSignal): Promise<T> {
  let data: T;
  try {
    data = await request<T>(url, body, signal);
  } catch (error) {
    const sessionId = /^\/api\/sessions\/([^/]+)/.exec(url)?.[1];
    const save = error instanceof GameApiError && error.status === 404 && sessionId ? findSave(sessionId) : null;
    if (!save) throw error;
    try {
      await request(`/api/sessions/${sessionId}/restore`, { save }, signal);
    } catch (failure) {
      // Bản lưu không dùng được thì báo mất phiên như cũ; lỗi mạng thì giữ nguyên để thử lại sau.
      if (failure instanceof GameApiError && (failure.status === 400 || failure.status === 404)) throw error;
      throw failure;
    }
    data = await request<T>(url, body, signal);
  }
  keepSave(data);
  return data;
}

/** Một câu lời dẫn. Có `scene` thì vụ án mở đầu như phim thay cho trang chữ. */
/** Tin trong phim: chuỗi là người kia nhắn; `me` là Yên gõ; `missed` là số cuộc gọi nhỡ liên tiếp. */
export type FilmMessage = string | { me: string } | { missed: number };

/** Việc diễn ra trên màn hình laptop trong một câu của phim, chạy lần lượt. */
export type FilmStep =
  /** Con trỏ tới biểu tượng hoặc dòng có tên này rồi bấm. */
  | { click: string }
  /** Mở thẳng một tài liệu. Đang có thông báo thì con trỏ bấm vào thông báo. */
  | { open: string }
  | { toast: { app: DeviceApp; title: string; text: string } }
  /** Gọi đi cho một người, không ai bắt máy. */
  | { call: string }
  /** Trang ghi chú chung. Dòng có `typing` thì hiện từng chữ. */
  | { note: { title: string; rows: readonly { from: string; text: string; typing?: boolean }[] } }
  /** Mọi ảnh của tài liệu hiện ra một lượt. */
  | { burst: string }
  /** Trình phát một tệp ghi âm. Không hiện lời trong đó. */
  | { audio: { title: string; length: string } }
  /** Máy quay nhìn vào cửa sổ trên cùng, góc giờ, hoặc lùi ra cả màn hình. */
  | { look: 'window' | 'tray' | 'desk' }
  /** Kính lúp soi giờ ở góc máy, `person` gọi tới và Yên bắt máy, rồi giờ chạy nhanh từ `at` của câu tới `to`. */
  | { lens: { to: string; person: string } }
  /** Số điện thoại của một người hiện lên, rồi bị gạch với lời `held`. */
  | { contact: { person: string; role: string; phone: string; held: string } }
  /** Mất nét dần. */
  | { blur: true }
  | { wait: number };

/** Những chỗ cử động được trong ảnh nền của phim. Tọa độ 0 tới 1, gốc ở góc trên trái. */
export interface FilmSet {
  /** Vùng đứng gần máy quay: [x, y, bán kính x, bán kính y]. */
  near?: readonly (readonly [number, number, number, number])[];
  /** Vùng đung đưa hoặc thở: [x, y, bán kính x, bán kính y, biên độ ngang, biên độ dọc]. */
  sway?: readonly (readonly [number, number, number, number, number, number])[];
  /** Mặt nước: [trái, trên, phải, dưới]. */
  water?: readonly [number, number, number, number];
  lamp?: readonly [number, number];
  rain?: number;
}

export interface IntroLine {
  speaker: string;
  text: string;
  scene?: 'room' | 'voice' | 'desktop' | 'photo' | 'chat';
  /** Giờ trên máy ở cảnh này, dạng "05/12/2026 21:14". */
  at?: string;
  /** Mốc giờ quan trọng: đồng hồ lật dù chưa sang ngày khác. */
  clock?: boolean;
  /** Tài liệu có ảnh cần hiện, hoặc trang web tìm ra. */
  evidence?: string;
  /** Tấm thứ mấy trong tài liệu, đếm từ 1. */
  photo?: number;
  /** Người gửi tin nhắn thoại hoặc tin nhắn chữ. */
  person?: string;
  /** Tin nhắn hiện lên trong cảnh `chat`. */
  messages?: readonly FilmMessage[];
  /** Cảnh `chat` hiện trên nền ngoài đời thay vì trên màn hình laptop. */
  over?: 'room';
  /** Máy quay đi từ [x, y, độ phóng] tới [x, y, độ phóng]. */
  shot?: readonly [number, number, number, number, number, number];
  /** Ảnh nền của cả đoạn phim cử động ra sao. Chỉ đọc ở câu đầu. */
  set?: FilmSet;
  act?: readonly FilmStep[];
  /** Cảnh ngoài đời dùng ảnh chuyển cảnh thứ mấy, đếm từ 1. Không ghi thì dùng ảnh của chặng. */
  place?: number;
  /** Yên giơ điện thoại lên chụp, máy chớp ở mili giây này của câu. */
  snap?: number;
  /** Hết câu thì gập máy. */
  fold?: boolean;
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
/** Một mốc trên sa bàn, đúng thẻ người chơi đã xếp. */
export interface NightEvent { readonly time: string; readonly label: string; readonly icon?: 'message' | 'phone' | 'car' | 'boat' | 'home' }
export interface NightMapScript { readonly title?: string; readonly events: readonly NightEvent[] }

export type TaskType = 'choice' | 'person' | 'confront' | 'password' | 'verdict' | 'timeline' | 'fill' | 'excerpt';

export interface GameViewTaskVerdict {
  formCode?: string;
  claims: { id: string; text: string }[];
}
export type TimelineCardIcon = 'message' | 'phone' | 'car' | 'boat' | 'home';
export interface GameViewTaskTimeline {
  subtitle?: string;
  slots: { id: string; time: string; source?: string }[];
  cards: { id: string; label: string; detail?: string; personId?: string; icon?: TimelineCardIcon }[];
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
  readonly answers?: readonly (readonly [string, string])[];
  /** Bài báo thì có các đoạn văn thay cho câu trả lời. */
  readonly body?: readonly string[];
  readonly site?: string;
  readonly section?: string;
  readonly posted?: string;
  readonly photo?: string;
}

/** Luật trừ điểm khi được mách. Lần đầu không trừ. */
export interface LeadRule {
  readonly cost: number;
  readonly state: 'free' | 'noticed' | 'paid';
}

export interface WebSearch {
  readonly suggestions: readonly string[];
  readonly found: readonly FoundPage[];
  readonly recent?: readonly string[];
  readonly news?: readonly FoundPage[];
}

export interface StageFilm {
  readonly stage: number;
  readonly title: string;
  readonly lines: readonly IntroLine[];
}

export interface GameView {
  /** Bản lưu đã mã hóa, chỉ để trình duyệt giữ hộ. */
  save?: string;
  sessionId: string; stage: number; score: number; done: boolean; lost?: boolean; board: Record<string, unknown>;
  /** Thiếu khi máy chủ là bản cũ. */
  penalty?: { wrong: number; wrongEvidence: number; hint: number };
  stats?: { startedAt: number | null; finishedAt: number | null; wrongCount: number; hintsUsed: number };
  stageTitle: string;
  stageLeadIn?: string | null;
  /** Đoạn phim mở đầu chặng đang chơi. */
  stageFilm?: readonly IntroLine[];
  /** Các đoạn phim đã tới. */
  films?: readonly StageFilm[];
  /** Có từ lúc trả lời đúng câu xếp giờ. */
  nightMap?: NightMapScript;
  case: {
    id: string; code: string; title: string; stageCount: number; topRankTitle?: string;
    /** Lời báo mọi thứ là hư cấu, hiện ở màn hình trước khi vào vụ. */
    fictionNotice?: string;
    intro: IntroLine[];
    uiAssets: {
      cover?: readonly PublicPlayerAssetRef[];
      intro: readonly PublicPlayerAssetRef[];
      introAudio?: readonly PublicPlayerAssetRef[];
      stageAudio?: readonly PlayerAssetRef[];
      endingAudio?: readonly PlayerAssetRef[];
      transitions: readonly PublicPlayerAssetRef[];
      /** Ảnh bản đồ đêm vỡ đê: nền khô, nền ngập, xe hai hướng, vỏ lãi. */
      night?: readonly PlayerAssetRef[];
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
  leads?: LeadRule;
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
  ending: null | { title: string; text: string; images?: string[]; read?: string; shots?: { from: string; image: string }[]; coda?: boolean }[];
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
