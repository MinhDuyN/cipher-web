import type { FoundPage } from '@/services/gameApi';
import { toSearchKey } from './deviceData';

/** Một chỗ mà thẻ trình duyệt đang đứng. */
export type WebPlace =
  | { readonly kind: 'start' }
  | { readonly kind: 'results'; readonly query: string }
  | { readonly kind: 'post'; readonly title: string }
  /** Trang chủ hoặc một mục của tờ báo; trang chủ thì `id` trống. */
  | { readonly kind: 'section'; readonly id: string }
  /** Trang là một tài liệu của vụ án. */
  | { readonly kind: 'page'; readonly id: string };

/** Tên và địa chỉ của một trang tài liệu. */
export interface SitePage {
  readonly id: string;
  readonly title: string;
  readonly url: string;
}

export interface WebTab {
  readonly id: string;
  readonly trail: readonly WebPlace[];
  readonly at: number;
}

export interface BrowserState {
  readonly tabs: readonly WebTab[];
  /** Tên các bài đã đọc, bài mới nhất đứng đầu. */
  readonly visited: readonly string[];
  /** Trang tài liệu đã từng tự hiện thành thẻ; đóng rồi thì không tự hiện lại. */
  readonly known?: readonly string[];
}

export const EMPTY_BROWSER: BrowserState = { tabs: [], visited: [] };
export const START: WebPlace = { kind: 'start' };
const MAX_TABS = 12;

const slug = (text: string) => toSearchKey(text).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export const siteOf = (page: FoundPage) => page.site ?? 'hoidapmietvuon.example';
export const postUrl = (page: FoundPage) => `${siteOf(page)}/${page.section ?? 'hoi'}/${slug(page.title)}`;

export function placeUrl(place: WebPlace, posts: readonly FoundPage[], pages: readonly SitePage[] = []): string {
  if (place.kind === 'results') return `timnhanh.example/tim?q=${place.query.trim().replace(/\s+/g, '+')}`;
  if (place.kind === 'page') return pages.find((page) => page.id === place.id)?.url ?? '';
  if (place.kind === 'section') return place.id ? `baomietsong.example/${place.id}` : 'baomietsong.example';
  const post = place.kind === 'post' ? posts.find((page) => page.title === place.title) : undefined;
  return post ? postUrl(post) : '';
}
export function placeTitle(place: WebPlace, pages: readonly SitePage[] = []): string {
  if (place.kind === 'start') return 'Thẻ mới';
  if (place.kind === 'results') return `${place.query} - Tìm Nhanh`;
  if (place.kind === 'section') return 'Báo Miệt Sông';
  return place.kind === 'page' ? pages.find((page) => page.id === place.id)?.title ?? 'Trang không còn nữa' : place.title;
}

export const placeOf = (tab: WebTab): WebPlace => tab.trail[tab.at] ?? START;

const remember = (state: BrowserState, place: WebPlace): readonly string[] =>
  place.kind === 'post' ? [place.title, ...state.visited.filter((title) => title !== place.title)].slice(0, 20) : state.visited;

export function openTab(state: BrowserState, place: WebPlace): { state: BrowserState; id: string } {
  const id = String(Math.max(0, ...state.tabs.map((tab) => Number(tab.id) || 0)) + 1);
  return { id, state: { ...state, tabs: [...state.tabs, { id, trail: [place], at: 0 }].slice(-MAX_TABS), visited: remember(state, place) } };
}

/** Trang mới có thêm thì hiện thành thẻ một lần, giống trình duyệt đang mở sẵn. */
export function showNewPages(state: BrowserState, ids: readonly string[]): BrowserState {
  const known = state.known ?? [];
  const fresh = ids.filter((id) => !known.includes(id));
  if (fresh.length === 0) return state;
  const opened = fresh.reduce((current, id) => openTab(current, { kind: 'page', id }).state, state);
  return { ...opened, known: [...known, ...fresh] };
}

/** Đi tới trang khác trong cùng thẻ; phần "tiến tới" cũ bị bỏ, giống trình duyệt thật. */
export const goTo = (state: BrowserState, id: string, place: WebPlace): BrowserState => ({
  ...state,
  tabs: state.tabs.map((tab) => {
    if (tab.id !== id || JSON.stringify(placeOf(tab)) === JSON.stringify(place)) return tab;
    const trail = [...tab.trail.slice(0, tab.at + 1), place].slice(-30);
    return { ...tab, trail, at: trail.length - 1 };
  }),
  visited: remember(state, place),
});

export const step = (state: BrowserState, id: string, by: -1 | 1): BrowserState => ({
  ...state,
  tabs: state.tabs.map((tab) => (tab.id === id && tab.trail[tab.at + by] ? { ...tab, at: tab.at + by } : tab)),
});

export const closeTab = (state: BrowserState, id: string): BrowserState => ({ ...state, tabs: state.tabs.filter((tab) => tab.id !== id) });

const storeKey = (sessionId: string) => `cipher:trinh-duyet:${sessionId}`;
export function readBrowser(sessionId: string): BrowserState {
  try {
    const saved = JSON.parse(window.localStorage.getItem(storeKey(sessionId)) ?? 'null');
    return Array.isArray(saved?.tabs) && Array.isArray(saved?.visited) ? saved : EMPTY_BROWSER;
  } catch {
    return EMPTY_BROWSER;
  }
}
export function saveBrowser(sessionId: string, state: BrowserState): void {
  try {
    window.localStorage.setItem(storeKey(sessionId), JSON.stringify(state));
  } catch (error) {
    console.error('Không thể lưu các thẻ đang mở.', error);
  }
}

/** Bài tìm được cho câu này: trúng hơn nửa số chữ là đủ, vì người ta tìm bằng cả câu. */
export function postsFor(query: string, posts: readonly FoundPage[]): readonly FoundPage[] {
  const words = toSearchKey(query).split(/[^a-z0-9]+/).filter(Boolean);
  return posts.filter((post) => {
    const text = toSearchKey(`${post.query} ${post.title}`);
    return words.length > 0 && words.filter((word) => text.includes(word)).length / words.length >= 0.55;
  });
}

/** Câu tìm gần đây, câu vừa tìm đứng đầu; đang gõ dở thì chỉ giữ câu có chữ đó. */
export function recentSearches(recent: readonly string[], ideas: readonly string[], typed: string): readonly string[] {
  const key = toSearchKey(typed.trim());
  const all = [...recent.slice(0, 3), ...ideas, ...recent.slice(3)].filter((line, index, list) => list.indexOf(line) === index);
  return all.filter((line) => toSearchKey(line).includes(key)).slice(0, 8);
}
