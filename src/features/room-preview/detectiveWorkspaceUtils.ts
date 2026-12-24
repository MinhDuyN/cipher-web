import type { UnlockedPlayerEvidenceDTO } from '@/types/domain';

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

const HIGHLIGHTS_STORAGE_PREFIX = 'cipher_ev_highlights_v1:';
const NOTEBOOK_STORAGE_PREFIX = 'cipher_detective_notebook_v1:';

function canUseStorage(): boolean {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
}

export function loadCaseHighlightsMap(
  caseKey: string,
): Record<string, string[]> {
  if (!canUseStorage() || !caseKey) return {};
  try {
    const raw = window.localStorage.getItem(`${HIGHLIGHTS_STORAGE_PREFIX}${caseKey}`);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    const result: Record<string, string[]> = {};
    for (const [evId, list] of Object.entries(parsed)) {
      if (Array.isArray(list)) {
        result[evId] = list
          .filter((s): s is string => typeof s === 'string' && s.trim().length >= 2)
          .slice(0, 60);
      }
    }
    return result;
  } catch {
    return {};
  }
}

export function saveCaseHighlightsMap(
  caseKey: string,
  map: Record<string, string[]>,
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

export function splitSelectionIntoHighlightPhrases(rawSelection: string): string[] {
  return rawSelection
    .split(/[\r\n\t]+/) // Tab: trình duyệt chèn giữa các ô bảng.
    .map((line) =>
      line
        .replace(/^(?:Câu hỏi \d+|Trả lời|Hỏi|Đáp)\s*:\s*/i, '')
        .replace(/\s+/g, ' ')
        .trim(),
    )
    .filter((line) => line.length >= 2);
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
