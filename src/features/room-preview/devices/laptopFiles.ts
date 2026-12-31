import { createContext, useContext, useEffect, useRef, type MouseEvent } from 'react';
import type { PlayerAssetRef, UnlockedPlayerEvidenceDTO } from '@/types/domain';
import { readParts, shownTitle } from './deviceData';
import type { WindowsGlyph } from './windowsIcons';

/** Thứ người khác gửi kèm trong tin nhắn. Tệp nhận về nằm trong thư mục Tải xuống. */
export interface ChatFile {
  readonly id: string;
  readonly name: string;
  readonly kind: 'image' | 'screenshot' | 'paper' | 'file' | 'video';
  readonly block: any;
  readonly asset?: PlayerAssetRef;
  readonly mine: boolean;
  readonly contact: string;
  readonly at: string;
  /** Tệp này chính là một tài liệu trong máy. */
  readonly evidence?: string;
}

/** Một tệp trong app Tệp: tài liệu, một phần của tài liệu, hoặc thứ tải về từ tin nhắn. */
export interface LaptopFile {
  readonly id: string;
  readonly name: string;
  readonly folder: string;
  /** Lúc tệp vào máy: ngày tải về, ngày đồng bộ, hoặc ngày sửa. */
  readonly at: string;
  readonly item?: UnlockedPlayerEvidenceDTO;
  readonly part?: number;
  readonly chat?: ChatFile;
  /** Ảnh trong app Ảnh: album nào. Mã ảnh trùng với mã tệp. */
  readonly album?: string;
}

export const DOWNLOADS = 'Tải xuống';
export const DOCUMENTS = 'Tài liệu';
export const PICTURES = 'Hình ảnh';
export const DESKTOP = 'Màn hình chính';
export const DRIVE = 'Windows (C:)';
export const BIN = 'Thùng rác';
/** Album của ảnh nhận qua tin nhắn. */
export const DOWNLOAD_ALBUM = 'tai-xuong';

const pad = (value: number) => String(value).padStart(2, '0');

export function readChatFiles(data: any, assets: readonly PlayerAssetRef[] = []): ChatFile[] {
  const chat = data?.data?.chat ?? data?.chat ?? {};
  const blocks: any[] = Array.isArray(chat.blocks) ? chat.blocks : [];
  const contact = String(chat.title ?? '');
  const linked = blocks.filter((block) => block?.attachmentEvidenceId).length;
  // Tệp riêng của đoạn chat đứng trước, sau đó mới tới ảnh lấy từ tài liệu khác.
  const own = assets.slice(0, Math.max(0, assets.length - linked));
  let day = '';
  let linkedAt = own.length;
  return blocks.flatMap((block, index): ChatFile[] => {
    if (block?.t === 'day') day = /\d{2}\/\d{2}\/\d{4}/.exec(String(block.text))?.[0] ?? day;
    const kind = block?.attachmentEvidenceId || block?.photo ? 'image'
      : block?.screenshot ? 'screenshot' : block?.paper ? 'paper' : block?.video ? 'video' : block?.file ? 'file' : null;
    if (!kind) return [];
    const asset = block.attachmentEvidenceId ? assets[linkedAt++] : kind === 'paper' || kind === 'video' ? own[0] : undefined;
    const time = String(block.time ?? '');
    const [hour = 0, minute = 0] = time.split(':').map(Number);
    const stamp = `${day.split('/').reverse().join('')}_${pad(hour)}${pad(minute)}`;
    const prefix = { image: 'IMG_', paper: 'IMG_', screenshot: 'Screenshot_', video: 'VID_', file: '' }[kind];
    return [{
      id: `${contact}-${day}-${index}`,
      name: kind === 'file' ? String(block.file) : `${prefix}${stamp}.${kind === 'video' ? 'mp4' : 'jpg'}`,
      kind,
      block,
      ...(asset ? { asset } : {}),
      mine: block.from === 'me',
      contact,
      at: `${day} ${time}`.trim(),
      ...(block.fileEvidence ? { evidence: String(block.fileEvidence) } : {}),
    }];
  });
}

/** Tên thư mục của tài liệu có nhiều phần, ví dụ "Thư mục Nắng Mai". */
const folderName = (item: UnlockedPlayerEvidenceDTO) => shownTitle(item).replace(/^Thư mục /, '');

/** "Điện thoại của Thư, 08–09/12" nằm trong thư mục "Điện thoại của Thư". */
const photoFolder = (item: UnlockedPlayerEvidenceDTO) => shownTitle(item).replace(/,\s*\d.*$/, '');

const DATE_TIME = /\d{2}\/\d{2}\/\d{4}(?: \d{2}:\d{2})?/;

function readPhotoFiles(item: UnlockedPlayerEvidenceDTO): LaptopFile[] {
  const parts = readParts(item.templateData);
  const records: { label: string; data: any }[] = parts.length > 0
    ? parts.map((part) => ({ label: part.label, data: part.data }))
    : [{ label: item.title, data: (item.templateData as any)?.data ?? item.templateData }];
  return records.map(({ label, data }, index) => {
    const name = String(data?.title ?? label);
    return {
      id: `${item.id}-${index}`,
      name: /\.\w{3,4}$/.test(name) ? name : `${name}.jpg`,
      folder: photoFolder(item),
      at: DATE_TIME.exec(String(data?.time ?? ''))?.[0] ?? item.timestampLabel,
      item,
      part: index,
      album: item.id,
    };
  });
}

/** Kho tệp chung của máy: app Tệp, app Ảnh, tin nhắn và ô tìm đều đọc từ đây. */
export function readLaptopFiles(items: readonly UnlockedPlayerEvidenceDTO[]): LaptopFile[] {
  const received = items.filter((item) => item.app === 'chat')
    .flatMap((item) => readChatFiles(item.templateData, item.assets))
    .filter((file) => !file.mine);
  const documents = items.filter((item) => item.app === 'files').flatMap((item): LaptopFile[] => {
    const parts = readParts(item.templateData);
    if (parts.length > 1) {
      return parts.map((part, index) => ({
        id: `${item.id}:${index}`, name: part.label, folder: folderName(item), at: item.timestampLabel, item, part: index,
      }));
    }
    const saved = (item.templateData as any)?.saved;
    // Tệp tải về thì ghi ngày tải, không phải ngày trên tờ giấy.
    const sent = received.find((file) => file.evidence === item.id);
    return [{ id: item.id, name: shownTitle(item), folder: String(saved?.folder ?? DOCUMENTS), at: sent?.at ?? item.timestampLabel, item }];
  });
  const downloads = received
    .filter((file) => !file.evidence)
    .map((file): LaptopFile => ({
      id: file.id, name: file.name, folder: DOWNLOADS, at: file.at, chat: file,
      ...(isPicture(file.kind) ? { album: DOWNLOAD_ALBUM } : {}),
    }));
  return [...documents, ...downloads, ...items.filter((item) => item.app === 'photos').flatMap(readPhotoFiles)];
}

export const isPicture = (kind: ChatFile['kind']) => kind === 'image' || kind === 'screenshot' || kind === 'paper';

/** Một thư mục trong máy. Mục còn khóa thì chưa biết bên trong có gì. */
export interface LaptopFolder {
  readonly name: string;
  /** Thư mục chứa nó; chuỗi rỗng là "Máy này". */
  readonly parent: string;
  /** Mã của ổ khóa, khi thư mục còn khóa. */
  readonly lock?: string;
}

/** Cây thư mục. Album gia đình nằm trong Hình ảnh; thư mục nhiều tệp nằm ngoài màn hình chính. */
export function readFolders(files: readonly LaptopFile[], locked: readonly { readonly id: string; readonly title: string }[]): LaptopFolder[] {
  const fixed = [DESKTOP, DOWNLOADS, DOCUMENTS, PICTURES];
  const parentOf = (file: LaptopFile) =>
    file.album && file.item && !/^Điện thoại/.test(file.folder) ? PICTURES : file.item?.app === 'files' && file.part !== undefined ? DESKTOP : '';
  const found = new Map<string, LaptopFolder>(fixed.map((name) => [name, { name, parent: '' }]));
  for (const file of files) if (!found.has(file.folder)) found.set(file.folder, { name: file.folder, parent: parentOf(file) });
  for (const folder of locked) if (!found.has(folder.title)) found.set(folder.title, { name: folder.title, parent: DESKTOP, lock: folder.id });
  return [...found.values()];
}

/** Từ "Máy này" tới thư mục đang mở. */
export function crumbsOf(folder: string, folders: readonly LaptopFolder[]): string[] {
  const parent = folders.find((entry) => entry.name === folder)?.parent;
  return [...(parent ? [parent] : []), ...(folder ? [folder] : [])];
}

/** Bấm vào tệp thì ứng dụng nào mở. */
export function viewerOf(name: string): { label: string; type: string; glyph: WindowsGlyph } {
  const extension = /\.(\w+)$/.exec(name)?.[1]?.toLowerCase() ?? '';
  if (extension === 'xlsx') return { label: 'Bảng tính', type: 'Bảng tính', glyph: 'sheet' };
  if (extension === 'eml') return { label: 'Thư', type: 'Thư điện tử', glyph: 'mail' };
  if (['jpg', 'jpeg', 'png'].includes(extension)) return { label: 'Ảnh', type: 'Ảnh JPG', glyph: 'photos' };
  if (extension === 'mp4') return { label: 'Trình phát', type: 'Phim MP4', glyph: 'player' };
  if (['m4a', 'mp3'].includes(extension)) return { label: 'Trình phát', type: 'Ghi âm M4A', glyph: 'player' };
  return { label: 'Trình đọc PDF', type: 'Tài liệu PDF', glyph: 'pdf' };
}

const SYSTEM_FOLDER: Record<string, string> = { [DOWNLOADS]: 'Downloads', [DOCUMENTS]: 'Documents', [PICTURES]: 'Pictures', [DESKTOP]: 'Desktop' };
const plain = (text: string) => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D');

/** Đường dẫn kiểu Windows, ví dụ C:\Users\Khanh Thu\Downloads. */
export function folderPath(user: string, folder: string, parent = ''): string {
  return ['C:', 'Users', plain(user), ...[parent, folder].filter(Boolean).map((name) => SYSTEM_FOLDER[name] ?? plain(name))].join('\\');
}

/** Một dòng trong menu chuột phải; null là vạch ngăn. */
export type MenuEntry = { readonly label: string; readonly run: () => void; readonly strong?: boolean; readonly off?: boolean } | null;

/** Những thứ các ứng dụng cần nhờ máy làm giúp. */
export interface LaptopFilesApi {
  readonly user: string;
  readonly files: readonly LaptopFile[];
  readonly folders: readonly LaptopFolder[];
  readonly open: (id: string) => void;
  readonly reveal: (id: string) => void;
  readonly menu: (event: MouseEvent, entries: readonly MenuEntry[]) => void;
  readonly properties: (id: string) => void;
  /** Tệp thuộc tài liệu chưa mở lần nào; trong app Tệp nó có chấm đỏ. */
  readonly isNew: (file: LaptopFile) => boolean;
  /** Đã xem một tài liệu ở chỗ khác, ví dụ xem nhanh trong tin nhắn. */
  readonly seen: (evidenceId: string) => void;
  /** Đăng ký một lớp đang nổi lên trên; phím Escape đóng lớp mở sau cùng. Trả về hàm gỡ. */
  readonly onLayer: (close: () => void) => () => void;
  /** Tin đang gõ dở với từng người. */
  readonly drafts: Map<string, string>;
}
export const LaptopFilesContext = createContext<LaptopFilesApi | null>(null);

/** Lớp nổi trong máy, ví dụ xem nhanh: Escape đóng nó trước, không đụng tới cửa sổ. */
export function useLaptopLayer(close: () => void): void {
  const onLayer = useContext(LaptopFilesContext)?.onLayer;
  const closeRef = useRef(close);
  useEffect(() => {
    closeRef.current = close;
  });
  // Chỉ đăng ký một lần cho mỗi lần hiện, để thứ tự các lớp đúng với thứ tự mở.
  useEffect(() => onLayer?.(() => closeRef.current()), []);
}

/** Các thư mục từ ổ C: tới thư mục của người dùng, giống máy thật. */
export const USERS = 'Users';
export const HOME = '~';
export const folderLabel = (folder: string, user: string) => (folder === '' ? 'Máy này' : folder === HOME ? plain(user) : folder);
export function trailTo(folder: string, folders: readonly LaptopFolder[]): string[] {
  if (folder === DRIVE) return [DRIVE];
  if (folder === USERS) return [DRIVE, USERS];
  if (folder === HOME) return [DRIVE, USERS, HOME];
  return crumbsOf(folder, folders);
}
/** Các thư mục nằm ngay trong một thư mục. */
export function foldersIn(folder: string, folders: readonly LaptopFolder[]): LaptopFolder[] {
  if (folder === DRIVE) return [{ name: USERS, parent: DRIVE }];
  if (folder === USERS) return [{ name: HOME, parent: USERS }];
  return folders.filter((entry) => entry.parent === (folder === HOME ? '' : folder));
}
export const pathOf = (file: LaptopFile, folders: readonly LaptopFolder[], user: string) =>
  folderPath(user, file.folder, folders.find((entry) => entry.name === file.folder)?.parent);
