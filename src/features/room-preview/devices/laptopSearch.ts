import type { UnlockedPlayerEvidenceDTO } from '@/types/domain';
import type { Conversation } from './conversations';
import { shownTitle, toSearchKey } from './deviceData';
import { viewerOf, type LaptopFile, type LaptopFolder } from './laptopFiles';
import type { WindowsGlyph } from './windowsIcons';

export interface SearchHit {
  readonly key: string;
  readonly group: 'Ứng dụng' | 'Thư mục' | 'Tệp' | 'Tin nhắn' | 'Danh bạ' | 'Ghi chú' | 'Trang web' | 'Cài đặt';
  readonly glyph: WindowsGlyph;
  readonly title: string;
  readonly note: string;
  readonly target: { readonly to: 'app' | 'folder' | 'file' | 'talk' | 'item' | 'settings' | 'lock'; readonly id: string; readonly part?: number };
}

/** Bỏ dấu, coi gạch nối và gạch dưới như khoảng trắng: "ghi am" ra Ghi_am_121125.m4a. */
const words = (text: string) => toSearchKey(text).replace(/[^a-z0-9]+/g, ' ').trim();
const glued = (text: string) => words(text).replaceAll(' ', '');

export function matchesWords(query: string, text: string): boolean {
  const wanted = words(query);
  if (!wanted) return false;
  const inside = words(text);
  // "wifi" vẫn ra "Wi-Fi": so thêm lần nữa khi đã bỏ hết khoảng trắng.
  return wanted.split(' ').every((word) => inside.includes(word)) || (glued(query).length > 2 && glued(text).includes(glued(query)));
}

export function searchLaptop(query: string, laptop: {
  readonly apps: readonly { readonly app: WindowsGlyph; readonly name: string }[];
  readonly folders: readonly LaptopFolder[];
  readonly files: readonly LaptopFile[];
  readonly talks: readonly Conversation[];
  readonly items: readonly UnlockedPlayerEvidenceDTO[];
  readonly settings: readonly { readonly id: string; readonly name: string }[];
  readonly notes?: readonly { readonly id: string; readonly part: number; readonly title: string }[];
}): SearchHit[] {
  const { apps, folders, files, talks, items, settings, notes = [] } = laptop;
  const all: (SearchHit & { text?: string })[] = [
    ...apps.map(({ app, name }) => ({ key: `app-${app}`, group: 'Ứng dụng' as const, glyph: app, title: name, note: 'Ứng dụng', target: { to: 'app' as const, id: app } })),
    ...settings.map(({ id, name }) => ({ key: `settings-${id}`, group: 'Cài đặt' as const, glyph: 'settings' as const, title: name, note: 'Cài đặt', target: { to: 'settings' as const, id } })),
    ...folders.map(({ name, lock }) => ({
      key: `folder-${name}`, group: 'Thư mục' as const, glyph: 'folder' as const, title: name, note: lock ? 'Thư mục, đang khóa' : 'Thư mục',
      target: lock ? { to: 'lock' as const, id: lock } : { to: 'folder' as const, id: name },
    })),
    ...files.map((file) => {
      const viewer = viewerOf(file.name);
      return { key: `file-${file.id}`, group: 'Tệp' as const, glyph: viewer.glyph, title: file.name, note: `${viewer.type} · ${file.folder}`, target: { to: 'file' as const, id: file.id }, text: `${file.name} ${viewer.type} ${file.item?.title ?? ''}` };
    }),
    ...talks.map((talk) => ({ key: `talk-${talk.key}`, group: 'Tin nhắn' as const, glyph: 'chat' as const, title: talk.name, note: 'Tin nhắn', target: { to: 'talk' as const, id: talk.key } })),
    ...notes.map(({ id, part, title }) => ({ key: `note-${id}-${part}`, group: 'Ghi chú' as const, glyph: 'keyboard' as const, title, note: 'Ghi chú', target: { to: 'item' as const, id, part } })),
    ...items.filter((item) => item.app === 'people').map((item) => ({ key: item.id, group: 'Danh bạ' as const, glyph: 'people' as const, title: shownTitle(item), note: 'Danh bạ', target: { to: 'item' as const, id: item.id } })),
    ...items.filter((item) => item.app === 'web').map((item) => ({ key: item.id, group: 'Trang web' as const, glyph: 'web' as const, title: shownTitle(item), note: String((item.templateData as any)?.url ?? ''), target: { to: 'item' as const, id: item.id } })),
  ];
  return all.filter((hit) => matchesWords(query, hit.text ?? hit.title)).map(({ text: _text, ...hit }) => hit);
}
