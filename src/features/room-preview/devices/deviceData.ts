import type { DeviceApp, DeviceKind, UnlockedPlayerEvidenceDTO } from '@/types/domain';
import { readPhoneClock } from '../evidence-templates/phoneDates';

/*
 * Đọc dữ liệu tài liệu thành dạng các ứng dụng cần. Chỉ là hàm thuần để viết kiểm thử được.
 * Dữ liệu ở đây luôn là phần đã mở: nội dung thiết bị khóa không được gửi xuống.
 */

export const APP_LABEL: Record<DeviceApp, string> = {
  social: 'Vòng Bạn',
  mail: 'Thư',
  keyboard: 'Ghi chú',
  settings: 'Cài đặt',
  photos: 'Ảnh',
  chat: 'Tin nhắn',
  bank: 'Ngân hàng',
  camera: 'Kho camera',
  files: 'Phim',
  web: 'Trang web',
  people: 'Danh bạ',
};

export const DEVICE_LABEL: Record<DeviceKind, string> = {
  phone: 'Điện thoại',
  laptop: 'Máy tính',
  dvr: 'Đầu ghi camera',
  drive: 'Ổ lưu trữ',
  mailbox: 'Hộp thư',
};

/** Bỏ dấu để gõ "hoc ky" vẫn ra "học kỳ". */
export const toSearchKey = (text: string): string =>
  text
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/[đĐ]/g, 'd')
    .toLowerCase();

const inner = (data: any): any => data?.data ?? data;

export interface Mail {
  readonly subject?: string;
  readonly from?: string;
  readonly to?: string;
  readonly date?: string;
  readonly body?: readonly string[];
  readonly quote?: string;
}

export function readMailbox(data: any): { app: string; mails: readonly Mail[] } {
  const box = data?.m ?? data?.data?.m ?? inner(data);
  return { app: box?.app ?? 'Hộp thư', mails: Array.isArray(box?.mails) ? box.mails : [] };
}

export function searchMails(mails: readonly Mail[], query: string): readonly Mail[] {
  const key = toSearchKey(query.trim());
  if (!key) return mails;
  return mails.filter((mail) =>
    toSearchKey([mail.subject, mail.from, mail.date, mail.quote, ...(mail.body ?? [])].join(' ')).includes(key),
  );
}

export interface SocialEntry {
  readonly author: string;
  readonly isOwner: boolean;
  readonly day: string;
  readonly time: string;
  readonly text: string;
  readonly quote?: string;
}
export interface SocialPost extends SocialEntry {
  readonly photo?: string;
  readonly comments: SocialEntry[];
}
/** Bình luận hiện dưới bài mới nhất vài giây rồi mất. Chỉ tạo không khí, không phải manh mối. */
export interface FlashComment {
  readonly author: string;
  readonly text: string;
}

/** Gom các dòng thành bài đăng và bình luận, bài mới nhất lên đầu như trang cá nhân thật. */
export function readSocialPosts(data: any): {
  owner: string;
  bio: string;
  /** Trang được chụp lúc nào; thiếu thì để trống. */
  captured: string;
  posts: SocialPost[];
  flash: FlashComment | null;
} {
  const chat = inner(data)?.chat ?? data?.chat ?? {};
  const owner = String(chat.me ?? chat.title ?? '');
  const phone = readPhoneClock(chat.captured);
  const posts: SocialPost[] = [];
  let day = '';
  let bio = '';
  for (const block of Array.isArray(chat.blocks) ? chat.blocks : []) {
    // Dòng hệ thống ở đầu là phần giới thiệu của trang.
    if (block?.t === 'sys') {
      if (posts.length === 0) bio = String(block.text ?? '');
      continue;
    }
    if (block?.t === 'day') {
      const text = String(block.text ?? '').replace(/^.*?,\s*/, '');
      day = phone?.dayLabel(text) ?? text;
      continue;
    }
    const isOwner = block?.from === 'me';
    const entry = {
      author: isOwner ? owner : String(block?.sender ?? ''),
      isOwner,
      day,
      time: String(block?.time ?? ''),
      text: String(block?.text ?? ''),
      ...(block?.quote ? { quote: String(block.quote) } : {}),
    };
    const latest = posts.at(-1);
    if (block?.post || !latest) {
      posts.push({ ...entry, ...(block?.photo ? { photo: String(block.photo) } : {}), comments: [] });
    } else {
      latest.comments.push(entry);
    }
  }
  const flash =
    chat.flash?.sender && chat.flash?.text
      ? { author: String(chat.flash.sender), text: String(chat.flash.text) }
      : null;
  return { owner, bio, captured: phone?.note ?? '', posts: posts.reverse(), flash };
}

export interface CameraEvent {
  /** Phút trong ngày, để đặt lên thanh thời gian. */
  readonly minute: number;
  readonly clock: string;
  /** Dòng nhật ký của đầu ghi; mốc chỉ có hình thì để trống. */
  readonly text?: string;
  readonly note?: string;
  /** Những gì thấy trong khung hình, chỉ hiện khi người chơi mở đúng khung đó. */
  readonly scene?: string;
  /** Vị trí ảnh trong danh sách ảnh của tài liệu; thiếu thì đầu ghi chỉ lưu mốc. */
  readonly frame?: number;
}
export interface CameraDay {
  readonly date: string;
  readonly events: readonly CameraEvent[];
  readonly note?: string;
}
export interface CameraChannel {
  readonly name: string;
  readonly days: readonly CameraDay[];
}

const DATE = /\d{2}\/\d{2}\/\d{4}/;
const CLOCK = /\b(\d{1,2}):(\d{2})(?::\d{2})?/;
const dateKey = (date: string) => date.split('/').reverse().join('');

/** Ghép khung hình và nhật ký chuyển động của cùng camera, cùng ngày thành một dòng thời gian. */
export function readCameraArchive(data: any): { app: string; channels: readonly CameraChannel[] } {
  const camera = inner(data)?.cam ?? data?.cam ?? {};
  const channels = new Map<string, Map<string, { events: CameraEvent[]; note?: string }>>();
  const dayOf = (name: string, date: string) => {
    const days = channels.get(name) ?? new Map<string, { events: CameraEvent[]; note?: string }>();
    channels.set(name, days);
    const entry = days.get(date) ?? { events: [] };
    days.set(date, entry);
    return entry;
  };
  const add = (name: string, date: string, stamp: string, rest: Omit<CameraEvent, 'minute' | 'clock'>, note?: string) => {
    const match = CLOCK.exec(stamp);
    if (!match) return;
    const day = dayOf(name, date);
    const minute = Number(match[1]) * 60 + Number(match[2]);
    if (note) day.note = note;
    // Cùng một phút: khung hình và dòng nhật ký là một mốc.
    const at = day.events.findIndex((event) => event.minute === minute);
    if (at >= 0) day.events[at] = { ...day.events[at]!, ...rest };
    else day.events.push({ minute, clock: match[0], ...rest });
  };

  let frame = 0;
  for (const block of Array.isArray(camera.blocks) ? camera.blocks : []) {
    const name = String(block?.cam ?? '');
    if (block?.t === 'frame') {
      const stamp = String(block.time ?? '');
      add(name, DATE.exec(stamp)?.[0] ?? '', stamp, { scene: String(block.corner ?? ''), frame });
      frame += 1;
    } else if (block?.t === 'log') {
      for (const row of Array.isArray(block.rows) ? block.rows : []) {
        const stamp = String(row?.[0] ?? '');
        const date = DATE.exec(stamp)?.[0] ?? String(block.date ?? '');
        add(
          name || String(block.title ?? ''),
          date,
          stamp.replace(DATE, ''),
          { text: String(row?.[1] ?? ''), ...(row?.[2] ? { note: String(row[2]) } : {}) },
          block.note,
        );
      }
    }
  }

  return {
    app: camera.app ?? 'Kho camera',
    channels: [...channels].map(([name, days]) => ({
      name,
      days: [...days]
        .map(([date, { events, note }]) => ({
          date,
          events: events.sort((a, b) => a.minute - b.minute),
          ...(note ? { note } : {}),
        }))
        .sort((a, b) => dateKey(a.date).localeCompare(dateKey(b.date))),
    })),
  };
}

/** Mốc gần nhất tính tới phút đang kéo; trước mốc đầu tiên thì chưa có gì. */
export function eventAt(events: readonly CameraEvent[], minute: number): number {
  let found = -1;
  events.forEach((event, index) => {
    if (event.minute <= minute) found = index;
  });
  return found;
}

export const formatMinute = (minute: number): string =>
  `${String(Math.floor(minute / 60)).padStart(2, '0')}:${String(minute % 60).padStart(2, '0')}`;

export interface KeyboardData {
  readonly start: readonly string[];
  readonly next: ReadonlyMap<string, readonly string[]>;
}

const PREDICTION_HEADER = 'Máy đoán tiếp';

/** Trang ghi chú gồm các khối của bản in; bảng gợi ý trong đó cũng là dữ liệu của bàn phím. */
export function readKeyboard(data: any): KeyboardData | null {
  const blocks: any[] = [data?.data?.pages, data?.pages].find(Array.isArray)?.flat() ?? [];
  const table = blocks.find((block) => block?.t === 'table' && block.rows?.[0]?.[1] === PREDICTION_HEADER);
  if (!table) return null;
  const rows: [string, string[]][] = table.rows
    .slice(1)
    .map(([word, words]: [string, string]) => [word, words.split(',').map((part) => part.trim())]);
  return { start: rows[0]?.[1] ?? [], next: new Map(rows.slice(1)) };
}

/** Ba gợi ý sau cụm từ vừa chọn; hết đường thì quay về đầu câu. */
export function suggestNext(keyboard: KeyboardData, typed: readonly string[]): readonly string[] {
  const last = typed.at(-1);
  return (last === undefined ? undefined : keyboard.next.get(last)) ?? keyboard.start;
}

/** Đuôi tệp, để giấy tờ trong máy có tên như tệp thật. */
const FILE_NAME = /\.(?:m4a|mp3|mp4|xlsx|docx|pdf|jpg)$/i;

/** Tên người dùng thấy trong máy: tên liên hệ, tiêu đề trang, tên tệp; không dùng tên trong hồ sơ vụ án. */
export function shownTitle(item: UnlockedPlayerEvidenceDTO): string {
  const data = item.templateData as any;
  const body = data?.data ?? data;
  switch (item.app) {
    case 'chat':
      return String(body?.chat?.title ?? item.title);
    case 'web': {
      const heading = body?.pages?.flat?.().find((block: any) => block?.t === 'title');
      return String(body?.article?.headline ?? heading?.sub ?? heading?.text ?? body?.app ?? item.title);
    }
    case 'people':
      return String(data?.contact?.name ?? item.title.split(' · ')[0]);
    case 'files':
      if (data?.saved?.name) return String(data.saved.name);
      return FILE_NAME.test(item.title) || readParts(data).length > 1
        ? item.title
        : `${item.title.replaceAll('/', '-')}.pdf`;
    default:
      return item.title;
  }
}

export interface DocumentPart {
  readonly label: string;
  readonly template?: string;
  readonly data: unknown;
}

export function readParts(templateData: any): readonly DocumentPart[] {
  const parts = [templateData?.parts, templateData?.data?.parts].find(Array.isArray) as any[] | undefined;
  return (parts ?? []).map((part, index) => ({
    label: String(part?.label ?? `Phần ${index + 1}`),
    template: part?.mau,
    data: part?.data ?? part,
  }));
}
