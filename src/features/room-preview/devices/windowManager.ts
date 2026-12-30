import type { WindowsGlyph } from './windowsIcons';

/** Vị trí cửa sổ trong vùng màn hình phía trên thanh tác vụ, tính bằng px. */
export interface Rect {
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
}
export interface Area {
  readonly w: number;
  readonly h: number;
}

/** Cửa sổ đang cho xem gì. */
export type WinView =
  | { readonly kind: 'photos'; readonly album: string | null; readonly photo: string | null }
  /** `from`: tài liệu cần đứng ở đầu khi mở; `list`: màn hẹp đang xem danh sách. */
  | { readonly kind: 'chat'; readonly talk: string | null; readonly from: string | null; readonly list: boolean }
  | { readonly kind: 'web'; readonly tab: string | null }
  | { readonly kind: 'folder'; readonly trail: readonly string[]; readonly at: number; readonly highlight: string | null }
  | { readonly kind: 'settings'; readonly page: string }
  | { readonly kind: 'item'; readonly id: string; readonly part?: number }
  | { readonly kind: 'lock'; readonly id: string }
  | { readonly kind: 'file'; readonly id: string };

export interface LaptopWin {
  /** Mỗi app một cửa sổ; mỗi tệp mở bằng trình xem là một cửa sổ riêng. */
  readonly id: string;
  /** Biểu tượng của app trên thanh tác vụ. */
  readonly app: WindowsGlyph;
  readonly view: WinView;
  /** Chưa kéo lần nào thì để trống, lúc vẽ mới tính. */
  readonly rect: Rect | null;
  readonly slot: number;
  readonly max: boolean;
  readonly min: boolean;
  readonly z: number;
}

export interface WinState {
  readonly stage: number;
  readonly wins: readonly LaptopWin[];
  /** Cỡ lần trước của từng app, để mở lại vẫn nằm chỗ cũ. */
  readonly last: Readonly<Record<string, { readonly rect: Rect | null; readonly max: boolean }>>;
}

export const MIN_W = 420;
export const MIN_H = 300;
/** Màn hẹp hơn mức này thì cửa sổ luôn phủ kín, như trên điện thoại. */
export const PHONE_W = 768;
/** Chừa bên phải cho thẻ câu hỏi, để đang đọc vẫn thấy câu hỏi. */
const TASK_W = 352;
const STEP = 28;

const topZ = (state: WinState) => Math.max(0, ...state.wins.map((win) => win.z));
const patch = (state: WinState, id: string, change: Partial<LaptopWin>): WinState => ({
  ...state,
  wins: state.wins.map((win) => (win.id === id ? { ...win, ...change } : win)),
});

/** Cửa sổ đang ở trên cùng; thu nhỏ hết thì không có. */
export function topWin(state: WinState): LaptopWin | null {
  return state.wins.filter((win) => !win.min).sort((a, b) => b.z - a.z)[0] ?? null;
}

export function focusWin(state: WinState, id: string): WinState {
  const win = state.wins.find((entry) => entry.id === id);
  if (!win || (!win.min && topWin(state)?.id === id)) return state;
  return patch(state, id, { min: false, z: topZ(state) + 1 });
}

/** Mở cửa sổ, hoặc đưa cửa sổ đang có lên trên và đổi nội dung bên trong. */
export function openWin(state: WinState, id: string, app: WindowsGlyph, view: WinView): WinState {
  if (state.wins.some((win) => win.id === id)) return patch(focusWin(state, id), id, { view });
  const saved = state.last[app];
  const used = new Set(state.wins.map((win) => win.slot));
  let slot = 0;
  while (used.has(slot)) slot += 1;
  return {
    ...state,
    wins: [...state.wins, { id, app, view, rect: saved?.rect ?? null, slot, max: saved?.max ?? false, min: false, z: topZ(state) + 1 }],
  };
}

export const setView = (state: WinState, id: string, view: WinView): WinState => patch(state, id, { view });
export const minimizeWin = (state: WinState, id: string): WinState => patch(state, id, { min: true });
export const minimizeAll = (state: WinState): WinState => ({ ...state, wins: state.wins.map((win) => ({ ...win, min: true })) });

const remember = (state: WinState, id: string): WinState => {
  const win = state.wins.find((entry) => entry.id === id);
  return win ? { ...state, last: { ...state.last, [win.app]: { rect: win.rect, max: win.max } } } : state;
};
export const placeWin = (state: WinState, id: string, rect: Rect, max = false): WinState => remember(patch(state, id, { rect, max }), id);
export const maximizeWin = (state: WinState, id: string, max: boolean): WinState => remember(patch(state, id, { max }), id);

export function closeWin(state: WinState, id: string): WinState {
  const kept = remember(state, id);
  return { ...kept, wins: kept.wins.filter((win) => win.id !== id) };
}

/** Bấm nút trên thanh tác vụ khi app có một cửa sổ: đang ở trên thì thu nhỏ, còn lại thì đưa lên. */
export const toggleWin = (state: WinState, id: string): WinState => (topWin(state)?.id === id ? minimizeWin(state, id) : focusWin(state, id));

const clamp = (value: number, low: number, high: number) => Math.min(Math.max(value, low), Math.max(low, high));

/** Giữ cửa sổ không lớn hơn màn hình, và luôn còn nắm được thanh tiêu đề. */
export function fitRect(rect: Rect, area: Area): Rect {
  const w = clamp(rect.w, Math.min(MIN_W, area.w), area.w);
  const h = clamp(rect.h, Math.min(MIN_H, area.h), area.h);
  return { x: clamp(rect.x, 120 - w, area.w - 120), y: clamp(rect.y, 0, area.h - 44), w, h };
}

/** Chỗ mặc định: xếp bậc thang, vừa đủ để thẻ câu hỏi bên phải không bị che. */
export function defaultRect(slot: number, area: Area): Rect {
  const step = (slot % 4) * STEP;
  const free = area.w - TASK_W;
  const w = clamp(free - 3 * STEP - 16, 640, 1280);
  const h = area.h - 24 - 3 * STEP;
  return fitRect({ x: 12 + step, y: 12 + step, w, h }, area);
}

/** Kéo cạnh hoặc góc; `edge` gồm các chữ n, s, e, w. */
export function resizeRect(start: Rect, edge: string, dx: number, dy: number, area: Area): Rect {
  let { x, y, w, h } = start;
  if (edge.includes('e')) w = clamp(start.w + dx, MIN_W, area.w - start.x);
  if (edge.includes('s')) h = clamp(start.h + dy, MIN_H, area.h - start.y);
  if (edge.includes('w')) {
    w = clamp(start.w - dx, MIN_W, start.x + start.w);
    x = start.x + start.w - w;
  }
  if (edge.includes('n')) {
    h = clamp(start.h - dy, MIN_H, start.y + start.h);
    y = start.y + start.h - h;
  }
  return { x, y, w, h };
}

export type Snap = 'left' | 'right' | 'max' | null;
/** Kéo sát mép thì cửa sổ chiếm nửa màn hình, sát mép trên thì phủ kín. */
export function snapAt(x: number, y: number, area: Area): Snap {
  if (y <= 4) return 'max';
  if (x <= 6) return 'left';
  if (x >= area.w - 6) return 'right';
  return null;
}
export const halfRect = (side: 'left' | 'right', area: Area): Rect => {
  const w = Math.floor(area.w / 2);
  return { x: side === 'left' ? 0 : area.w - w, y: 0, w, h: area.h };
};

export const EMPTY_WINS: WinState = { stage: 0, wins: [], last: {} };
const storeKey = (sessionId: string) => `cipher:cua-so:${sessionId}`;

/** Mở lại máy thì các cửa sổ cũ còn đó. Sang chặng mới là hôm khác, nên chúng nằm thu nhỏ. */
export function readWins(sessionId: string, stage: number): WinState {
  try {
    const saved = JSON.parse(window.localStorage.getItem(storeKey(sessionId)) ?? 'null') as WinState | null;
    if (!Array.isArray(saved?.wins) || !saved.last) return { ...EMPTY_WINS, stage };
    return saved.stage === stage ? saved : { ...minimizeAll(saved), stage };
  } catch {
    return { ...EMPTY_WINS, stage };
  }
}
export function saveWins(sessionId: string, state: WinState): void {
  try {
    window.localStorage.setItem(storeKey(sessionId), JSON.stringify(state));
  } catch (error) {
    console.error('Không thể lưu các cửa sổ đang mở.', error);
  }
}
