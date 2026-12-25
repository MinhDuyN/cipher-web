import type { SessionEvidenceState, UnlockedPlayerEvidenceDTO } from '@/types/domain';

export interface CharacterPortraitMeta {
  readonly name: string;
  readonly role: string | null;
  readonly age: string | null;
  readonly isVictim: boolean;
  readonly polaroidCaption: string;
  readonly boardAgeLabel: string | null;
}

export function extractCharacterPortraitMeta(
  item: Pick<
    UnlockedPlayerEvidenceDTO,
    'title' | 'summary' | 'contentMarkdown' | 'isVictim'
  >,
): CharacterPortraitMeta {
  const rawSegments = item.title
    .split('·')
    .map((part) => part.trim())
    .filter(Boolean);
  const rawName = (rawSegments[0] ?? item.title).replace(/\(\s*\d{1,3}\s*tuổi\s*\)/i, '').trim();
  const role = rawSegments.slice(1).find((segment) => !/^nạn nhân$/i.test(segment)) ?? null;
  const isVictim =
    Boolean(item.isVictim) ||
    rawSegments.some((seg) => /^nạn nhân$/i.test(seg)) ||
    /\bnạn nhân\b/i.test(item.title);

  const combinedText = `${item.title}\n${item.summary}\n${item.contentMarkdown}`;
  const ageMatch = /(\d{1,3})\s*tuổi/i.exec(combinedText);
  const bornMatch = /(?:sinh năm|năm sinh)\s*[:.]?\s*(\d{4})/i.exec(combinedText);

  const age = ageMatch
    ? `${ageMatch[1]} tuổi`
    : bornMatch
      ? `SN ${bornMatch[1]}`
      : null;

  const captionParts = [
    rawName,
    ...(isVictim ? ['Nạn nhân'] : []),
    ...(age ? [age] : []),
  ];

  return {
    name: rawName,
    role,
    age,
    isVictim,
    polaroidCaption: captionParts.join(' · '),
    boardAgeLabel: isVictim
      ? ['Nạn nhân', ...(age ? [age] : [])].join(' · ')
      : age,
  };
}

function asObj(val: unknown): Record<string, any> | null {
  return typeof val === 'object' && val !== null && !Array.isArray(val)
    ? (val as Record<string, any>)
    : null;
}

/**
 * Returns the number of discrete pages / frames inside a single EV item for pagination & badges.
 */
export function getEvidenceInternalPageInfo(
  item: Pick<UnlockedPlayerEvidenceDTO, 'template' | 'templateData' | 'assets'>,
): { count: number; unit: 'trang' | 'ảnh' | 'mục'; shortBadge: string | null } {
  const data = asObj(item.templateData);
  if (!data) {
    if (item.assets.length > 1) {
      return {
        count: item.assets.length,
        unit: 'ảnh',
        shortBadge: `${item.assets.length} ảnh`,
      };
    }
    return { count: 1, unit: 'trang', shortBadge: null };
  }

  const parts = Array.isArray(data.parts)
    ? data.parts
    : Array.isArray(data.data?.parts)
      ? data.data.parts
      : null;
  if (parts && parts.length > 1) {
    return { count: parts.length, unit: 'mục', shortBadge: `${parts.length} mục` };
  }

  if (item.template === 'mau-camera-giam-sat') {
    const record = data.data ?? data;
    const cam = record?.cam ?? record;
    const frames = Array.isArray(cam?.blocks)
      ? cam.blocks.filter((b: any) => b?.t === 'frame')
      : [];
    const frameCount = Math.max(frames.length, item.assets.length);
    if (frameCount > 1) {
      return { count: frameCount, unit: 'ảnh', shortBadge: `${frameCount} ảnh` };
    }
    return { count: 1, unit: 'ảnh', shortBadge: null };
  }

  if (item.template === 'mau-anh-hien-truong') {
    if (item.assets.length > 1) {
      return {
        count: item.assets.length,
        unit: 'ảnh',
        shortBadge: `${item.assets.length} ảnh`,
      };
    }
    return { count: 1, unit: 'ảnh', shortBadge: null };
  }

  if (
    item.template === 'mau-bien-ban-loi-khai' ||
    item.template === 'mau-thu-tay-so-ghi-chep'
  ) {
    const pages = Array.isArray(data.pages)
      ? data.pages
      : Array.isArray(data.data?.pages)
        ? data.data.pages
        : [];
    if (pages.length > 1) {
      return { count: pages.length, unit: 'trang', shortBadge: `${pages.length} tr` };
    }
    return { count: 1, unit: 'trang', shortBadge: null };
  }

  if (item.template === 'mau-email') {
    const m = data.m ?? data.data?.m ?? data;
    const mails = Array.isArray(m?.mails) ? m.mails : [];
    if (mails.length > 1) {
      return { count: mails.length, unit: 'mục', shortBadge: `${mails.length} thư` };
    }
    return { count: 1, unit: 'mục', shortBadge: null };
  }

  const genericPages = Array.isArray(data.data?.pages)
    ? data.data.pages
    : Array.isArray(data.pages)
      ? data.pages
      : [];
  if (genericPages.length > 1) {
    return {
      count: genericPages.length,
      unit: 'trang',
      shortBadge: `${genericPages.length} tr`,
    };
  }

  return { count: 1, unit: 'trang', shortBadge: null };
}

export function normalizeBaseEvidenceCode(code: string): string {
  const trimmed = code.trim().toUpperCase();
  const dashMatch = /^([A-Z]+\d+)-[A-Z0-9]+$/.exec(trimmed);
  if (dashMatch) return dashMatch[1];
  const letterSuffixMatch = /^([A-Z]+\d+)[A-Z]$/.exec(trimmed);
  if (letterSuffixMatch) return letterSuffixMatch[1];
  return trimmed;
}

export function findSiblingEvidenceGroup<
  T extends UnlockedPlayerEvidenceDTO & { parentEvidenceId?: string },
>(currentItem: T, allUnlockedDisplayItems: readonly T[]): T[] {
  if (currentItem.category === 'character') return [currentItem];

  // Exclude raw parent container if split child parts exist for it
  const parentIdsWithChildren = new Set(
    allUnlockedDisplayItems
      .map((entry) => entry.parentEvidenceId)
      .filter((id): id is string => Boolean(id)),
  );
  const leafItems = allUnlockedDisplayItems.filter(
    (entry) =>
      entry.category !== 'character' && !parentIdsWithChildren.has(entry.id),
  );

  const targetBase = normalizeBaseEvidenceCode(currentItem.code);
  const targetParent = currentItem.parentEvidenceId ?? null;

  const group = leafItems.filter((entry) => {
    if (entry.id === currentItem.id) return true;
    if (targetParent && entry.parentEvidenceId === targetParent) return true;
    return normalizeBaseEvidenceCode(entry.code) === targetBase;
  });

  if (group.length <= 1) {
    return [currentItem];
  }

  return group;
}

export interface DetectiveNoteEntry {
  readonly id: string;
  readonly evidenceId?: string;
  readonly evidenceCode?: string;
  readonly evidenceTitle?: string;
  readonly quote?: string;
  readonly content: string;
  readonly createdAt: string;
  readonly updatedAt: string;
}

/** Một chỗ tô sáng: đúng đoạn chữ nào, ở trang nào, từ ký tự nào đến ký tự nào. */
export interface HighlightAnchor {
  /** Toàn bộ đoạn chữ (một ô bảng, một câu trả lời…) chứa chỗ tô. */
  readonly text: string;
  readonly page: string;
  /** Thứ tự trong số các đoạn chữ giống hệt nhau ở cùng trang. */
  readonly nth: number;
  readonly start: number;
  readonly end: number;
}

/** Dạng chuỗi là dữ liệu lưu từ bản cũ: chỉ có chữ nên vẫn tô mọi chỗ trùng. */
export type HighlightEntry = string | HighlightAnchor;

function isHighlightEntry(value: unknown): value is HighlightEntry {
  if (typeof value === 'string') return value.trim().length >= 2;
  if (!value || typeof value !== 'object') return false;
  const { text, page, nth, start, end } = value as Record<string, unknown>;
  return (
    typeof text === 'string' &&
    typeof page === 'string' &&
    Number.isInteger(nth) &&
    Number.isInteger(start) &&
    Number.isInteger(end) &&
    (start as number) >= 0 &&
    (end as number) > (start as number)
  );
}

const MAX_HIGHLIGHTS_PER_DOCUMENT = 500;
const HIGHLIGHTS_STORAGE_PREFIX = 'cipher_ev_highlights_v1:';
const NOTEBOOK_STORAGE_PREFIX = 'cipher_detective_notebook_v1:';

function canUseStorage(): boolean {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
}

export function loadCaseHighlightsMap(
  caseKey: string,
): Record<string, HighlightEntry[]> {
  if (!canUseStorage() || !caseKey) return {};
  try {
    const raw = window.localStorage.getItem(`${HIGHLIGHTS_STORAGE_PREFIX}${caseKey}`);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    const result: Record<string, HighlightEntry[]> = {};
    for (const [evId, list] of Object.entries(parsed)) {
      if (Array.isArray(list)) {
        result[evId] = list.filter(isHighlightEntry).slice(0, MAX_HIGHLIGHTS_PER_DOCUMENT);
      }
    }
    return result;
  } catch {
    return {};
  }
}

export function saveCaseHighlightsMap(
  caseKey: string,
  map: Record<string, HighlightEntry[]>,
): void {
  if (!canUseStorage() || !caseKey) return;
  try {
    window.localStorage.setItem(
      `${HIGHLIGHTS_STORAGE_PREFIX}${caseKey}`,
      JSON.stringify(map),
    );
  } catch {
    // ignore storage quota errors
  }
}

export function isSameSpot(
  a: Pick<HighlightAnchor, 'text' | 'page' | 'nth'>,
  b: Pick<HighlightAnchor, 'text' | 'page' | 'nth'>,
): boolean {
  return a.text === b.text && a.page === b.page && a.nth === b.nth;
}

/** Thêm chỗ tô mới; chỗ chồng hoặc sát nhau trong cùng một đoạn chữ thì gộp làm một. */
export function addHighlights(
  existing: readonly HighlightEntry[],
  added: readonly HighlightEntry[],
): HighlightEntry[] {
  let result = [...existing];
  for (const entry of added) {
    if (typeof entry === 'string') {
      if (!result.includes(entry)) result.push(entry);
      continue;
    }
    let merged = entry;
    result = result.filter((other) => {
      if (typeof other === 'string' || !isSameSpot(other, merged)) return true;
      if (other.end < merged.start || other.start > merged.end) return true;
      merged = {
        ...merged,
        start: Math.min(other.start, merged.start),
        end: Math.max(other.end, merged.end),
      };
      return false;
    });
    result.push(merged);
  }
  return result;
}

export function removeHighlight(
  existing: readonly HighlightEntry[],
  removed: HighlightEntry,
): HighlightEntry[] {
  return existing.filter((entry) =>
    typeof entry === 'string' || typeof removed === 'string'
      ? entry !== removed
      : !(isSameSpot(entry, removed) && entry.start === removed.start && entry.end === removed.end),
  );
}

/** Các khoảng cần tô trong một đoạn chữ, theo thứ tự và không chồng nhau. */
export function highlightRanges(
  text: string,
  entries: readonly HighlightEntry[],
): { start: number; end: number; entry: HighlightEntry }[] {
  const lower = text.toLowerCase();
  const found = entries.flatMap((entry) => {
    if (typeof entry !== 'string') return [{ start: entry.start, end: entry.end, entry }];
    const phrase = entry.trim().toLowerCase();
    const matches: { start: number; end: number; entry: HighlightEntry }[] = [];
    if (phrase.length < 2) return matches;
    for (let at = lower.indexOf(phrase); at >= 0; at = lower.indexOf(phrase, at + phrase.length)) {
      matches.push({ start: at, end: at + phrase.length, entry });
    }
    return matches;
  });
  let cursor = 0;
  return found
    .sort((a, b) => a.start - b.start || b.end - a.end)
    .flatMap((range) => {
      const start = Math.max(range.start, cursor);
      const end = Math.min(range.end, text.length);
      if (start >= end) return [];
      cursor = end;
      return [{ ...range, start, end }];
    });
}

export function loadDetectiveNotebook(caseKey: string): DetectiveNoteEntry[] {
  if (!canUseStorage() || !caseKey) return [];
  try {
    const raw = window.localStorage.getItem(`${NOTEBOOK_STORAGE_PREFIX}${caseKey}`);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is DetectiveNoteEntry =>
        Boolean(item) &&
        typeof item === 'object' &&
        typeof item.id === 'string' &&
        typeof item.content === 'string',
    );
  } catch {
    return [];
  }
}

export function saveDetectiveNotebook(
  caseKey: string,
  notes: readonly DetectiveNoteEntry[],
): void {
  if (!canUseStorage() || !caseKey) return;
  try {
    window.localStorage.setItem(
      `${NOTEBOOK_STORAGE_PREFIX}${caseKey}`,
      JSON.stringify(notes),
    );
  } catch {
    // ignore storage quota errors
  }
}

/** Tài liệu còn "MỚI" cho tới khi được mở ra đọc; chỉ ghim lên bảng thì chưa tính là đã đọc. */
export const isUnread = (
  item: UnlockedPlayerEvidenceDTO,
  state?: Pick<SessionEvidenceState, 'viewedAt'>,
): boolean => (state ? !state.viewedAt : item.status === 'NEW');

/** Tấm ảnh vốn nằm ở đâu theo cốt truyện; bỏ trống là ảnh in trong hồ sơ. */
export type PhotoFrame = 'treo-tuong' | 'dien-thoai';

export function getPhotoFrame(templateData: unknown): PhotoFrame | null {
  const data = templateData as any;
  const record = data?.data ?? data;
  const frame = (record?.p ?? record)?.frame;
  return frame === 'treo-tuong' || frame === 'dien-thoai' ? frame : null;
}
