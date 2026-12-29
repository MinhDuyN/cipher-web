import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import {
  BatteryMedium,
  Bell,
  Copy,
  Maximize,
  NotebookPen,
  ArrowLeft,
  ArrowRight,
  ChevronRight,
  FileText,
  FileAudio,
  FileSpreadsheet,
  Lock,
  Minus,
  Plus,
  Power,
  RotateCw,
  Search,
  Square,
  Volume2,
  Wifi,
  X,
} from 'lucide-react';
import type { TalkThread, WebSearch } from '@/services/gameApi';
import { playNoticeSound } from '@/services/roomAudio';
import type { DesktopNotice, DesktopSetup, DeviceApp, PlayerDevice, UnlockedPlayerEvidenceDTO } from '@/types/domain';
import { AssetImage } from '@/components/ui/AssetImage';
import { getValidatedAssetDeliveryUrl } from '@/validation/playerAssetValidator';
import { BrowserStart } from './BrowserStart';
import { ChatDesktopApp } from './ChatDesktopApp';
import { shownTitle, toSearchKey } from './deviceData';
import { portraitFor } from './portraits';
import { StartLogo, WindowsIcon, type WindowsGlyph } from './windowsIcons';

/** Tên và thứ tự các ứng dụng trên máy Windows. Khác tên trên điện thoại ở vài mục. */
export const WINDOWS_APP: Record<DeviceApp, string> = {
  photos: 'Ảnh',
  chat: 'Tin nhắn',
  web: 'Trình duyệt',
  files: 'Tệp',
  mail: 'Thư',
  keyboard: 'Ghi chú',
  bank: 'Ngân hàng',
  settings: 'Cài đặt',
  camera: 'Camera',
  social: 'Vòng Bạn',
  people: 'Danh bạ',
};
const APP_ORDER = Object.keys(WINDOWS_APP) as DeviceApp[];
const FIRST_TOAST_MS = 900;
const TOAST_GAP_MS = 1600;
const TOAST_STAY_MS = 12_000;

const restoredKey = (sessionId: string) => `cipher:khoi-phuc-trang:${sessionId}`;
const seenKey = (sessionId: string, stage: number) => `cipher:thong-bao:${sessionId}:${stage}`;
function hasSeen(key: string): boolean {
  try {
    return window.localStorage.getItem(key) !== null;
  } catch {
    return false;
  }
}
function markSeen(key: string): void {
  try {
    window.localStorage.setItem(key, '1');
  } catch (error) {
    console.error('Không thể lưu trạng thái của máy.', error);
  }
}

interface WindowsLockProps {
  folder: PlayerDevice;
  /** Khóa số thì có độ dài; khóa chữ thì để trống. */
  length?: number;
  hint?: string;
  value: string;
  error: string | null;
  busy: boolean;
  onChange: (value: string) => void;
  onSubmit: () => void;
}

/** Ô nhập mã trong cửa sổ, giống màn hình đăng nhập của Windows. */
export function WindowsLock({ folder, length, hint, value, error, busy, onChange, onSubmit }: WindowsLockProps) {
  const ready = length ? value.length === length : value.trim().length > 0;
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (ready && !busy) onSubmit();
  };
  return (
    <form onSubmit={submit} className="mx-auto flex min-h-full w-full max-w-[380px] flex-col justify-center px-5 py-8 text-center font-sans text-base leading-6 text-[#1b1f24]">
      <WindowsIcon name={folder.app === 'files' ? 'folder' : folder.app ?? 'folder'} className="mx-auto h-16 w-16" />
      <h3 className="mt-3 text-[22px] leading-8 font-semibold">{folder.title}</h3>
      {folder.description && <p className="mt-1 text-[#4f5a66]">{folder.description}</p>}
      <label htmlFor="windows-lock" className="mt-6 text-left text-[15px] font-semibold">
        {length ? `Mã PIN, ${length} chữ số` : 'Mật khẩu'}
      </label>
      <input
        id="windows-lock"
        type="text"
        autoFocus
        autoComplete="off"
        autoCapitalize="none"
        spellCheck={false}
        inputMode={length ? 'numeric' : 'text'}
        maxLength={length ?? 40}
        value={value}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby="windows-lock-note"
        onChange={(event) => onChange(length ? event.target.value.replace(/\D/g, '') : event.target.value)}
        className={`mt-1.5 h-12 rounded-[6px] border border-b-2 border-[#b9c1ca] bg-white px-3 text-lg outline-none focus:border-b-[#0067c0] ${length ? 'tracking-[0.35em] tabular-nums' : ''}`}
      />
      <p id="windows-lock-note" role={error ? 'alert' : undefined} className={`mt-1.5 text-left text-sm leading-5 ${error ? 'font-semibold text-[#b3261e]' : 'text-[#4f5a66]'}`}>
        {error}
      </p>
      {hint && (
        <p className="mt-4 rounded-[6px] bg-[#eaf2fb] px-3 py-2.5 text-left text-[15px] leading-[22px]">
          <span className="font-semibold">Gợi ý mật khẩu:</span> {hint}
        </p>
      )}
      <button
        type="submit"
        disabled={!ready || busy}
        className={`mt-5 min-h-11 rounded-[6px] px-4 font-semibold text-white disabled:bg-[#c3cad2] disabled:text-[#4f5a66] ${folder.app === 'bank' ? 'bg-[#0d4a57] hover:bg-[#0a3a45]' : 'bg-[#0067c0] hover:bg-[#005aa8]'}`}
      >
        {busy ? 'Đang kiểm tra…' : folder.app === 'bank' ? 'Đăng nhập' : 'Mở khóa'}
      </button>
    </form>
  );
}

type Entry =
  | { readonly kind: 'item'; readonly id: string; readonly title: string; readonly item: UnlockedPlayerEvidenceDTO }
  | { readonly kind: 'lock'; readonly id: string; readonly title: string; readonly folder: PlayerDevice };

/** Cả vụ án chơi trong laptop: những thứ vốn nằm quanh bảng được đưa vào máy. */
export interface LaptopShell {
  /** Người quen nhắn tin được, và những trang đã tìm ra. */
  readonly talk: readonly TalkThread[];
  readonly search?: WebSearch;
  readonly onSendMessage: (person: string, text: string) => Promise<void>;
  readonly onSearchWeb: (query: string) => Promise<void>;
  readonly notebookCount: number;
  readonly onOpenNotebook: () => void;
  readonly volume: number;
  readonly onVolumeChange: (volume: number) => void;
  /** Câu đang phải trả lời, hoặc lời nhắc khi đang đi tìm chứng cứ. */
  readonly task: { readonly label: string; readonly question: string; readonly action: string; readonly onAction: () => void } | null;
}

interface WindowsDesktopProps {
  /** Màn hình phủ kín, không vẽ vỏ máy. */
  fullBleed?: boolean;
  shell?: LaptopShell;
  /** Dải dưới cùng của cửa sổ, ví dụ để đóng dấu chứng cứ. */
  windowFooter?: ReactNode;
  sessionId: string;
  setup: DesktopSetup;
  items: readonly UnlockedPlayerEvidenceDTO[];
  /** Các mục còn khóa nằm trong máy. */
  locks: readonly PlayerDevice[];
  openItem: UnlockedPlayerEvidenceDTO | null;
  /** Mục đang chờ nhập mã. */
  activeLockId: string | null;
  lockForm: ReactNode;
  isUnread: (item: UnlockedPlayerEvidenceDTO) => boolean;
  onOpenItem: (id: string | null) => void;
  onOpenLock: (id: string) => void;
  onCloseLock: () => void;
  onShutDown: () => void;
  /** Ứng dụng của tài liệu đang mở. */
  children?: ReactNode;
}

const TITLE_BUTTON = 'flex h-11 w-11 items-center justify-center hover:bg-black/10 md:h-9 md:w-12';

/** Ảnh .png hoặc .jpg cùng tên nằm trên ảnh gốc; tệp nào chưa có thì trình duyệt bỏ qua và hiện lớp dưới. */
function wallpaperLayers(path: string) {
  const base = path.replace(/\.\w+$/, '');
  return [`${base}.png`, `${base}.jpg`, path].map((url) => `url("${url}")`).join(', ');
}

/** Laptop chạy như Windows 11: màn hình chính, cửa sổ, thanh tác vụ, menu Start và thông báo. */
export function WindowsDesktop({
  fullBleed = false,
  shell,
  windowFooter,
  sessionId,
  setup,
  items,
  locks,
  openItem,
  activeLockId,
  lockForm,
  isUnread,
  onOpenItem,
  onOpenLock,
  onCloseLock,
  onShutDown,
  children,
}: WindowsDesktopProps) {
  const [pendingId, setPendingId] = useState<string | null>(null);
  /** Trình duyệt đang ở thẻ mới, chưa vào trang nào. */
  const [newTab, setNewTab] = useState(false);
  /** Đang mở cuộc trò chuyện mới, chưa có đoạn chat cũ nào. */
  const [talkWith, setTalkWith] = useState<string | null>(null);
  const [restored, setRestored] = useState(() => !shell || hasSeen(restoredKey(sessionId)));
  const [running, setRunning] = useState<readonly DeviceApp[]>([]);
  const [lastOpened, setLastOpened] = useState<Partial<Record<DeviceApp, string>>>({});
  const [maximized, setMaximized] = useState(Boolean(shell));
  const [panel, setPanel] = useState<'start' | 'notices' | 'volume' | null>(null);
  const [query, setQuery] = useState('');
  const [toasts, setToasts] = useState<readonly DesktopNotice[]>([]);
  const bodyRef = useRef<HTMLDivElement>(null);
  const homeRef = useRef<HTMLDivElement>(null);

  const entriesOf = (app: DeviceApp): Entry[] => [
    ...items.filter((item) => item.app === app).map((item) => ({ kind: 'item' as const, id: item.id, title: shownTitle(item), item })),
    ...locks.filter((folder) => folder.app === app).map((folder) => ({ kind: 'lock' as const, id: folder.id, title: folder.title, folder })),
  ];
  // Người đã có đoạn chat cũ thì nhắn tiếp ở đó; người chưa có thì mở cuộc trò chuyện mới.
  const newTalks = (shell?.talk ?? []).filter((thread) => !thread.evidence.some((id) => items.some((item) => item.id === id)));
  const openTalk = openItem || activeLockId || pendingId ? undefined : newTalks.find((thread) => thread.person === talkWith);
  const apps = APP_ORDER.filter((app) => entriesOf(app).length > 0 || (app === 'chat' && newTalks.length > 0));
  const lockFolder = locks.find((folder) => folder.id === (activeLockId ?? pendingId)) ?? null;
  const openApp = lockFolder?.app ?? openItem?.app ?? (openTalk ? 'chat' : newTab ? 'web' : null);
  const openId = lockFolder?.id ?? openItem?.id ?? (openTalk ? `talk-${openTalk.person}` : newTab ? 'new-tab' : null);
  const entries = openApp ? entriesOf(openApp) : [];
  const openTitle = lockFolder?.title ?? (openItem ? shownTitle(openItem) : openTalk?.name ?? 'Thẻ mới');
  const people = items.filter((item) => item.app === 'people');
  const unreadIn = (app: DeviceApp) => items.filter((item) => item.app === app && isUnread(item)).length;
  const isNoticeNew = (notice: DesktopNotice) => {
    const item = items.find((entry) => entry.id === notice.evidence);
    return Boolean(item && isUnread(item));
  };
  const newNotices = setup.notices.filter(isNoticeNew).length;

  useEffect(() => {
    if (openApp) setRunning((current) => (current.includes(openApp) ? current : [...current, openApp]));
    if (openApp && openId && openId !== 'new-tab' && !openTalk) setLastOpened((current) => ({ ...current, [openApp]: openId }));
    // Đổi cửa sổ thì nút vừa bấm có thể biến mất, nên đưa tiêu điểm vào nội dung mới. Ô nhập mã tự nhận tiêu điểm.
    if (!lockFolder || lockFolder.pending) (openId ? bodyRef : homeRef).current?.focus({ preventScroll: true });
  }, [openApp, openId]);

  // Thông báo của chặng hiện lần lượt, mỗi chặng một lần; sau đó xem lại ở chuông.
  useEffect(() => {
    const key = seenKey(sessionId, setup.stage);
    if (hasSeen(key)) return;
    const fresh = setup.notices.filter((notice) => notice.stage === setup.stage);
    const timers = fresh.map((notice, index) =>
      window.setTimeout(() => {
        markSeen(key);
        playNoticeSound();
        setToasts((current) => [...current, notice]);
      }, FIRST_TOAST_MS + index * TOAST_GAP_MS),
    );
    timers.push(window.setTimeout(() => setToasts([]), FIRST_TOAST_MS + fresh.length * TOAST_GAP_MS + TOAST_STAY_MS));
    return () => timers.forEach((timer) => window.clearTimeout(timer));
    // Chỉ chạy lại khi sang chặng, không phải mỗi lần dữ liệu phiên tải lại.
  }, [sessionId, setup.stage]);

  const goHome = () => {
    setNewTab(false);
    setTalkWith(null);
    setPendingId(null);
    onCloseLock();
    onOpenItem(null);
  };
  const rememberRestored = () => {
    if (restored) return;
    setRestored(true);
    markSeen(restoredKey(sessionId));
  };
  const openNewTab = () => {
    setPanel(null);
    setPendingId(null);
    onCloseLock();
    onOpenItem(null);
    setTalkWith(null);
    setNewTab(true);
  };
  const openTalkWindow = (person: string) => {
    setPanel(null);
    setPendingId(null);
    onCloseLock();
    onOpenItem(null);
    setNewTab(false);
    setTalkWith(person);
  };
  const openEntry = (entry: Entry) => {
    setPanel(null);
    setQuery('');
    setNewTab(false);
    setTalkWith(null);
    if (entry.kind === 'item') {
      if (entry.item.app === 'web') rememberRestored();
      setPendingId(null);
      onCloseLock();
      onOpenItem(entry.id);
    } else if (entry.folder.pending) {
      onCloseLock();
      onOpenItem(null);
      setPendingId(entry.id);
    } else {
      setPendingId(null);
      onOpenItem(null);
      onOpenLock(entry.id);
    }
  };
  const openAppWindow = (app: DeviceApp) => {
    if (app === 'web' && !restored) return openNewTab();
    const list = entriesOf(app);
    const target =
      list.find((entry) => entry.kind === 'item' && isUnread(entry.item)) ??
      list.find((entry) => entry.id === lastOpened[app]) ??
      list[0];
    if (target) openEntry(target);
    else if (app === 'chat' && newTalks[0]) openTalkWindow(newTalks[0].person);
  };
  const closeWindow = () => {
    setRunning((current) => current.filter((app) => app !== openApp));
    goHome();
  };
  const openNotice = (notice: DesktopNotice) => {
    const item = items.find((entry) => entry.id === notice.evidence);
    setToasts((current) => current.filter((entry) => entry !== notice));
    if (item) openEntry({ kind: 'item', id: item.id, title: item.title, item });
  };

  const [clockDate = '', clockTime = ''] = (setup.clock ?? '').split(' ');
  const key = toSearchKey(query.trim());
  const found = key
    ? APP_ORDER.filter((app) => app !== 'web' || restored).flatMap(entriesOf).filter((entry) =>
        toSearchKey(`${entry.title} ${WINDOWS_APP[(entry.kind === 'item' ? entry.item.app : entry.folder.app) ?? 'files']}`).includes(key),
      )
    : [];

  const desktopIcon = (glyph: WindowsGlyph, label: string, onClick: () => void, unread = 0, locked = false) => (
    <li key={label}>
      <button
        type="button"
        onClick={onClick}
        aria-label={`${label}${locked ? ', đang khóa' : unread > 0 ? `, ${unread} mục chưa mở` : ''}`}
        className="relative flex w-[92px] flex-col items-center gap-1.5 rounded-[6px] border border-transparent px-1 py-2.5 hover:border-white/25 hover:bg-white/15"
      >
        <WindowsIcon name={glyph} className="h-12 w-12 drop-shadow-[0_3px_5px_rgb(0_0_0/0.4)]" />
        {locked ? (
          <span className="absolute top-9 right-5 flex h-5 w-5 items-center justify-center rounded-full bg-[#1b1f24] text-white" aria-hidden="true">
            <Lock className="h-3 w-3" />
          </span>
        ) : unread > 0 && !shell ? (
          <span className="absolute top-1 right-4 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#c42b1c] px-1 text-xs font-semibold text-white" aria-hidden="true">
            {unread}
          </span>
        ) : null}
        <span className="text-center text-sm leading-[18px] text-white [text-shadow:0_1px_3px_rgb(0_0_0/0.95)]">{label}</span>
      </button>
    </li>
  );

  const task = shell?.task && (
    <section aria-label="Câu hỏi" className="w-full max-w-[320px] shrink-0 self-start rounded-[8px] bg-[#f3f6fb]/95 p-4 font-sans text-[#1b1f24] shadow-[0_0_0_1px_rgb(0_0_0/0.12),0_12px_30px_rgb(0_0_0/0.35)]">
      <h3 className="text-sm leading-5 text-[#4f5a66]">{shell.task.label}</h3>
      <p className="mt-1 text-[17px] leading-[25px] font-semibold">{shell.task.question}</p>
      <button type="button" onClick={shell.task.onAction} className="mt-3 min-h-10 rounded-[4px] bg-[#0067c0] px-5 text-[15px] font-semibold text-white hover:bg-[#005aa8] max-md:min-h-11">
        {shell.task.action}
      </button>
    </section>
  );

  const goals = !shell && setup.goals.length > 0 && (
    <section aria-label="Ghi chú của bạn" className="w-full max-w-[290px] shrink-0 self-start rounded-[4px] bg-[#e3d6ba] p-4 font-sans text-base leading-6 text-[#2c2415] shadow-[0_10px_24px_rgb(0_0_0/0.45)] md:rotate-[0.6deg]">
      <h3 className="font-semibold">Ghi chú của bạn</h3>
      <ul className="mt-2 space-y-2">
        {setup.goals.map((goal) => (
          <li key={goal} className="flex gap-2.5">
            <span className="mt-[9px] h-1.5 w-1.5 shrink-0 rounded-full bg-[#7a6338]" aria-hidden="true" />
            {goal}
          </li>
        ))}
      </ul>
    </section>
  );

  const portrait = (name: string, className: string) => {
    const asset = portraitFor(name, people);
    const letter = (
      <span className={`flex shrink-0 items-center justify-center rounded-full bg-[#4d6d8f] font-semibold text-white ${className}`} aria-hidden="true">
        {name.trim().charAt(0).toUpperCase()}
      </span>
    );
    return asset ? (
      <AssetImage src={getValidatedAssetDeliveryUrl(asset)} alt="" className={`shrink-0 rounded-full object-cover object-top ${className}`} fallback={letter} />
    ) : letter;
  };

  const chatButton = (row: { id: string; name: string; date: string; last: string; mine: boolean; unread: boolean; onOpen: () => void }) => (
    <li key={row.id} className="shrink-0 max-md:w-[230px]">
      <button
        type="button"
        onClick={row.onOpen}
        aria-current={row.id === openId ? 'true' : undefined}
        className={`flex w-full items-center gap-3 px-3 py-2.5 text-left ${row.id === openId ? 'bg-[#dbe9fe]' : 'hover:bg-[#f0f2f5]'}`}
      >
        {portrait(row.name, 'h-12 w-12 text-lg')}
        <span className="min-w-0 flex-1">
          <span className="flex items-baseline gap-2">
            <span className={`min-w-0 flex-1 truncate text-[15px] leading-[22px] ${row.unread ? 'font-semibold' : ''}`}>{row.name}</span>
            <span className="shrink-0 text-xs text-[#4f5a66] tabular-nums">{row.date.slice(0, 5)}</span>
          </span>
          <span className={`block truncate text-sm leading-5 ${row.unread ? 'font-semibold' : 'text-[#4f5a66]'}`}>
            {row.mine ? 'Bạn: ' : ''}
            {row.last.split('\n')[0]}
          </span>
        </span>
      </button>
    </li>
  );
  const talkRow = (thread: TalkThread) => {
    const last = thread.messages.at(-1);
    return chatButton({
      id: `talk-${thread.person}`, name: thread.name, date: last?.at ?? '', last: last?.text ?? 'Chưa có tin nhắn', mine: Boolean(last?.me), unread: false,
      onOpen: () => openTalkWindow(thread.person),
    });
  };
  const chatRow = (item: UnlockedPlayerEvidenceDTO) => {
    const chat = (item.templateData as any)?.data?.chat ?? (item.templateData as any)?.chat ?? {};
    const last = (chat.blocks ?? []).filter((block: any) => block?.t === 'msg').at(-1);
    const added = shell?.talk.find((thread) => thread.evidence.filter((id) => items.some((entry) => entry.id === id)).at(-1) === item.id)?.messages.at(-1);
    return chatButton({
      id: item.id, name: shownTitle(item), date: added?.at ?? String(chat.captured ?? ''), last: added?.text ?? String(last?.text ?? ''),
      mine: added ? added.me : last?.from === 'me', unread: isUnread(item),
      onOpen: () => openEntry({ kind: 'item', id: item.id, title: shownTitle(item), item }),
    });
  };
  /** Máy có hai tài khoản nhắn tin, mỗi tài khoản một nhóm. */
  const chatList = () => {
    const chats = items.filter((item) => item.app === 'chat');
    const owner = (item: UnlockedPlayerEvidenceDTO) => String((item.templateData as any)?.data?.chat?.me ?? '');
    const when = (item: UnlockedPlayerEvidenceDTO) =>
      String((item.templateData as any)?.data?.chat?.captured ?? '').replace(/^(\d+)\/(\d+)\/(\d+)/, '$3$2$1');
    const mine = 'Nguyễn Hải Yên';
    const owners = [...new Set([...chats.map(owner), ...(newTalks.length > 0 ? [mine] : [])])];
    return owners.sort((a) => (a === mine ? -1 : 1)).map((name) => (
      <section key={name} className="max-md:shrink-0">
        <h3 className="px-3 pt-3 pb-1 text-[13px] leading-[18px] font-semibold text-[#4f5a66]">{name}</h3>
        <ul className="flex md:flex-col">
          {chats.filter((item) => owner(item) === name).sort((a, b) => when(b).localeCompare(when(a))).map(chatRow)}
          {name === mine && newTalks.map(talkRow)}
        </ul>
      </section>
    ));
  };

  const fileIcon = (entry: Entry) => {
    if (entry.kind === 'lock') return <WindowsIcon name="folder" className="h-5 w-5 shrink-0" />;
    if (/\.(?:m4a|mp3)$/i.test(entry.title)) return <FileAudio className="h-5 w-5 shrink-0 text-[#8a3ab9]" aria-hidden="true" />;
    if (entry.item.template === 'mau-bang-tinh') return <FileSpreadsheet className="h-5 w-5 shrink-0 text-[#1d6f42]" aria-hidden="true" />;
    return <FileText className="h-5 w-5 shrink-0 text-[#c4342b]" aria-hidden="true" />;
  };

  const entryButton = (entry: Entry, look: 'side' | 'tab') => {
    const app = entry.kind === 'item' ? entry.item.app : entry.folder.app;
    const active = entry.id === openId;
    const unread = entry.kind === 'item' && isUnread(entry.item);
    const shape =
      look === 'tab'
        ? `max-w-[230px] rounded-t-[8px] ${active ? 'bg-white' : 'hover:bg-white/60'}`
        : `rounded-[6px] md:w-full ${active ? 'bg-white shadow-[0_0_0_1px_rgb(0_0_0/0.08)]' : 'hover:bg-white/70'}`;
    return (
      <li key={entry.id} className="shrink-0">
        <button
          type="button"
          onClick={() => openEntry(entry)}
          aria-current={active ? 'true' : undefined}
          aria-label={`${entry.title}${entry.kind === 'lock' ? ', đang khóa' : unread ? ', chưa mở' : ''}`}
          className={`relative flex min-h-11 items-center gap-2.5 px-3 py-1.5 text-left text-[15px] leading-5 ${shape}`}
        >
          {look === 'side' && app === 'files' ? (
            fileIcon(entry)
          ) : look === 'side' && app === 'people' ? (
            portrait(entry.title, 'h-8 w-8 text-sm')
          ) : entry.kind === 'lock' ? (
            <Lock className="h-4 w-4 shrink-0 text-[#4f5a66]" aria-hidden="true" />
          ) : null}
          {unread && !shell && <span className="h-2 w-2 shrink-0 rounded-full bg-[#0067c0]" aria-hidden="true" />}
          <span className="min-w-0">
            <span className={`block max-md:max-w-[180px] max-md:truncate ${look === 'tab' ? 'truncate' : ''} ${unread ? 'font-semibold' : ''}`}>{entry.title}</span>
            {look === 'side' && entry.kind === 'item' && entry.item.app !== 'people' && (
              <span className="block text-[13px] leading-[18px] text-[#4f5a66] tabular-nums max-md:hidden">{entry.item.timestampLabel}</span>
            )}
          </span>
        </button>
      </li>
    );
  };

  const isWeb = openApp === 'web';
  const address = String((openItem?.templateData as any)?.url ?? '');
  const trayButton = 'relative flex h-10 items-center justify-center rounded-[6px] px-2 hover:bg-white/70';

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className={`flex min-h-0 flex-1 flex-col overflow-hidden bg-[#0b0b0c] ${fullBleed ? '' : 'md:rounded-t-[18px] md:border-[10px] md:border-b-[14px] md:border-[#0b0b0c] md:shadow-[0_0_0_2px_#80858c]'}`}>
        <div
          className={`relative flex min-h-0 flex-1 flex-col bg-[#22405f] bg-cover bg-center ${fullBleed ? '' : 'md:rounded-[6px]'}`}
          style={setup.wallpaper ? { backgroundImage: wallpaperLayers(setup.wallpaper) } : undefined}
        >
          <div className="relative min-h-0 flex-1">
            <div ref={homeRef} tabIndex={-1} inert={Boolean(openApp)} className="absolute inset-0 flex flex-wrap content-start justify-between gap-4 overflow-y-auto p-3 outline-none md:flex-nowrap md:p-4">
              <ul className="flex min-w-0 flex-wrap content-start gap-1 md:max-h-full md:flex-col">
                {apps.map((app) =>
                  desktopIcon(
                    app,
                    WINDOWS_APP[app],
                    () => openAppWindow(app),
                    unreadIn(app),
                    entriesOf(app).length > 0 && entriesOf(app).every((entry) => entry.kind === 'lock'),
                  ),
                )}
                {locks.filter((folder) => folder.app === 'files').map((folder) =>
                  desktopIcon('folder', folder.title, () => openEntry({ kind: 'lock', id: folder.id, title: folder.title, folder }), 0, true),
                )}
              </ul>
              {task || goals}
            </div>

            {openApp && (
              <section
                aria-label={`${WINDOWS_APP[openApp]}: ${openTitle}`}
                className={`absolute flex flex-col overflow-hidden bg-[#eaeef3] font-sans text-[#1b1f24] [color-scheme:light] [scrollbar-color:#a3acb5_transparent] [&_*]:[scrollbar-width:thin] ${maximized ? 'inset-0' : 'inset-0 md:inset-x-6 md:top-4 md:bottom-4 md:rounded-[8px] md:shadow-[0_0_0_1px_rgb(0_0_0/0.35),0_20px_50px_rgb(0_0_0/0.5)]'}`}
              >
                <header className="flex shrink-0 items-center">
                  <WindowsIcon name={openApp} className="mr-2.5 ml-3 h-5 w-5" />
                  <p className="min-w-0 flex-1 truncate text-sm leading-5">
                    {openTitle}
                    <span className="text-[#4f5a66]"> – {WINDOWS_APP[openApp]}</span>
                  </p>
                  <button type="button" className={TITLE_BUTTON} onClick={goHome} aria-label="Thu nhỏ, về màn hình chính">
                    <Minus className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button type="button" className={`${TITLE_BUTTON} max-md:hidden`} onClick={() => setMaximized((value) => !value)} aria-label={maximized ? 'Thu cửa sổ lại' : 'Phóng to cửa sổ'}>
                    {maximized ? <Copy className="h-3.5 w-3.5 -scale-x-100" aria-hidden="true" /> : <Square className="h-3.5 w-3.5" aria-hidden="true" />}
                  </button>
                  <button type="button" className={`${TITLE_BUTTON} hover:bg-[#c42b1c] hover:text-white`} onClick={closeWindow} aria-label="Đóng cửa sổ">
                    <X className="h-4.5 w-4.5" aria-hidden="true" />
                  </button>
                </header>

                {openApp === 'files' && (
                  <div className="flex shrink-0 items-center gap-3 border-b border-[#d5dae0] px-3 pb-2">
                    <ArrowLeft className="h-4 w-4 shrink-0 text-[#4f5a66]" aria-hidden="true" />
                    <ArrowRight className="h-4 w-4 shrink-0 text-[#a3acb5]" aria-hidden="true" />
                    <p className="flex min-h-8 min-w-0 flex-1 items-center gap-1.5 rounded-[4px] bg-white px-3 text-sm leading-5">
                      <WindowsIcon name="folder" className="h-4 w-4 shrink-0" />
                      Máy này
                      <ChevronRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      Tài liệu
                      <ChevronRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span className="truncate">{openTitle}</span>
                    </p>
                  </div>
                )}
                {isWeb && (
                  <div className="shrink-0">
                    <ul aria-label="Các trang đang mở" className="flex overflow-x-auto px-2">
                      {restored && entries.map((entry) => entryButton(entry, 'tab'))}
                      {openId === 'new-tab' && <li className="flex min-h-11 shrink-0 items-center rounded-t-[8px] bg-white px-4 text-[15px]" aria-current="true">Thẻ mới</li>}
                      {shell && openId !== 'new-tab' && (
                        <li className="shrink-0">
                          <button type="button" onClick={openNewTab} aria-label="Mở thẻ mới" title="Mở thẻ mới" className="flex h-11 w-11 items-center justify-center rounded-[6px] hover:bg-white/60">
                            <Plus className="h-4.5 w-4.5" aria-hidden="true" />
                          </button>
                        </li>
                      )}
                    </ul>
                    <div className="flex items-center gap-3 bg-white px-3 py-1.5">
                      <ArrowLeft className="h-4 w-4 shrink-0 text-[#4f5a66]" aria-hidden="true" />
                      <ArrowRight className="h-4 w-4 shrink-0 text-[#a3acb5]" aria-hidden="true" />
                      <RotateCw className="h-4 w-4 shrink-0 text-[#4f5a66]" aria-hidden="true" />
                      <p className="flex min-h-8 min-w-0 flex-1 items-center gap-2 rounded-full bg-[#eef1f4] px-3.5 text-sm leading-5">
                        {address && <Lock className="h-3.5 w-3.5 shrink-0 text-[#4f5a66]" aria-hidden="true" />}
                        <span className="truncate">{address || 'Thẻ mới'}</span>
                      </p>
                    </div>
                  </div>
                )}
                <div className="flex min-h-0 flex-1 max-md:flex-col">
                  {openApp === 'chat' && shell && (
                    <nav aria-label="Các cuộc trò chuyện" className="flex shrink-0 bg-white max-md:overflow-x-auto max-md:border-b md:w-[300px] md:flex-col md:overflow-y-auto md:border-r md:border-[#d9dee6]">
                      {chatList()}
                    </nav>
                  )}
                  {!isWeb && !(openApp === 'chat' && shell) && entries.length > 1 && (
                    <nav aria-label={`Các mục trong ${WINDOWS_APP[openApp]}`} className="shrink-0 p-2 max-md:overflow-x-auto max-md:pt-0 md:w-[232px] md:overflow-y-auto">
                      <ul className="flex gap-1 md:flex-col">{entries.map((entry) => entryButton(entry, 'side'))}</ul>
                    </nav>
                  )}
                  <div ref={bodyRef} key={openId} tabIndex={-1} className="min-h-0 min-w-0 flex-1 overflow-y-auto bg-white outline-none">
                    {lockFolder?.pending ? (
                      <div className="mx-auto flex min-h-full max-w-[400px] flex-col items-center justify-center px-5 py-8 text-center text-base leading-6">
                        <Lock className="h-10 w-10 text-[#4f5a66]" aria-hidden="true" />
                        <h3 className="mt-3 text-[22px] leading-8 font-semibold">{lockFolder.title}</h3>
                        <p className="mt-1 text-[#4f5a66]">{lockFolder.description}</p>
                        <p className="mt-3">Chưa có gợi ý mật khẩu cho mục này.</p>
                      </div>
                    ) : lockFolder ? (
                      lockForm
                    ) : openTalk ? (
                      <ChatDesktopApp data={{ chat: { title: openTalk.name } }} people={people} bare thread={openTalk} onSend={shell?.onSendMessage} />
                    ) : openId === 'new-tab' ? (
                      <BrowserStart
                        pages={items.filter((item) => item.app === 'web')}
                        canRestore={!restored}
                        search={shell?.search}
                        onSearch={shell?.onSearchWeb}
                        onRestore={() => {
                          const first = entriesOf('web')[0];
                          if (first) openEntry(first);
                        }}
                        onOpen={(id) => {
                          const entry = entriesOf('web').find((page) => page.id === id);
                          if (entry) openEntry(entry);
                        }}
                      />
                    ) : (
                      children
                    )}
                  </div>
                </div>
                {windowFooter}
              </section>
            )}

            {panel === 'volume' && shell && (
              <section aria-label="Âm lượng" className="absolute right-2 bottom-2 z-20 w-[300px] max-w-[calc(100%-1rem)] rounded-[10px] bg-[#f1f4f9] p-4 font-sans text-[#1b1f24] shadow-[0_0_0_1px_rgb(0_0_0/0.2),0_16px_40px_rgb(0_0_0/0.45)]">
                <label htmlFor="laptop-volume" className="flex justify-between text-[15px] leading-6 font-semibold">
                  Nhạc nền
                  <span className="font-normal tabular-nums">{Math.round(shell.volume * 100)}%</span>
                </label>
                <input
                  id="laptop-volume"
                  type="range"
                  autoFocus
                  min={0}
                  max={100}
                  value={Math.round(shell.volume * 100)}
                  onChange={(event) => shell.onVolumeChange(Number(event.target.value) / 100)}
                  className="mt-2 h-6 w-full accent-[#0067c0]"
                />
                <button
                  type="button"
                  onClick={() => void (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.())?.catch(() => {})}
                  className="mt-2 flex min-h-11 w-full items-center gap-2.5 rounded-[6px] px-2 text-[15px] hover:bg-white"
                >
                  <Maximize className="h-4.5 w-4.5" aria-hidden="true" />
                  Bật hoặc tắt toàn màn hình
                </button>
              </section>
            )}

            {panel === 'start' && (
              <section aria-label="Menu Start" className="absolute inset-x-2 bottom-2 z-20 mx-auto flex max-h-[calc(100%-1rem)] max-w-[540px] flex-col overflow-hidden rounded-[10px] bg-[#f1f4f9] font-sans text-[#1b1f24] shadow-[0_0_0_1px_rgb(0_0_0/0.2),0_16px_40px_rgb(0_0_0/0.45)]">
                <label className="relative m-4 mb-2 block">
                  <span className="sr-only">Tìm trong máy</span>
                  <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4.5 w-4.5 -translate-y-1/2 text-[#4f5a66]" aria-hidden="true" />
                  <input
                    type="search"
                    autoFocus
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Tìm ứng dụng, tệp, tin nhắn"
                    className="h-11 w-full rounded-full border border-[#b9c1ca] bg-white pr-4 pl-10 text-base placeholder:text-[#4f5a66]"
                  />
                </label>
                <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-3">
                  {key ? (
                    <>
                      <p role="status" className="px-1 py-1 text-sm leading-5 text-[#4f5a66]">{found.length > 0 ? `${found.length} kết quả` : 'Không tìm thấy gì trong máy.'}</p>
                      <ul>{found.map((entry) => entryButton(entry, 'side'))}</ul>
                    </>
                  ) : (
                    <>
                      <h3 className="px-1 py-1 text-[15px] leading-5 font-semibold">Đã ghim</h3>
                      <ul className="mt-1 grid grid-cols-3 gap-1 sm:grid-cols-5">
                        {apps.map((app) => (
                          <li key={app}>
                            <button type="button" onClick={() => { setPanel(null); openAppWindow(app); }} className="flex w-full flex-col items-center gap-1.5 rounded-[6px] px-1 py-3 text-sm leading-[18px] hover:bg-white">
                              <WindowsIcon name={app} className="h-9 w-9" />
                              {WINDOWS_APP[app]}
                            </button>
                          </li>
                        ))}
                      </ul>
                    </>
                  )}
                </div>
                <div className="flex items-center justify-between border-t border-black/10 bg-black/[0.03] px-5 py-1.5">
                  <span className="flex items-center gap-2.5 text-[15px] font-semibold">
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#4d6d8f] text-sm text-white" aria-hidden="true">
                      {setup.user.trim().split(/\s+/).at(-1)?.charAt(0)}
                    </span>
                    {setup.user}
                  </span>
                  {shell && (
                    <button type="button" onClick={() => { setPanel(null); shell.onOpenNotebook(); }} className="ml-auto flex min-h-11 items-center gap-2 rounded-[6px] px-3 text-[15px] hover:bg-white">
                      <NotebookPen className="h-4.5 w-4.5" aria-hidden="true" />
                      Sổ tay{shell.notebookCount > 0 ? ` (${shell.notebookCount})` : ''}
                    </button>
                  )}
                  <button type="button" onClick={onShutDown} className="flex min-h-11 items-center gap-2 rounded-[6px] px-3 text-[15px] hover:bg-white">
                    <Power className="h-4.5 w-4.5" aria-hidden="true" />
                    Gập máy
                  </button>
                </div>
              </section>
            )}

            {panel === 'notices' && (
              <section aria-label="Trung tâm thông báo" className="absolute right-2 bottom-2 left-2 z-20 ml-auto flex max-h-[calc(100%-1rem)] max-w-[380px] flex-col overflow-hidden rounded-[10px] bg-[#f1f4f9] font-sans text-[#1b1f24] shadow-[0_0_0_1px_rgb(0_0_0/0.2),0_16px_40px_rgb(0_0_0/0.45)]">
                <h3 className="px-4 pt-3 pb-1 text-[15px] leading-6 font-semibold">Thông báo</h3>
                <ul className="min-h-0 space-y-2 overflow-y-auto p-3">
                  {[...setup.notices].reverse().map((notice) => (
                    <li key={`${notice.at}-${notice.title}`}>
                      <NoticeCard notice={notice} isNew={isNoticeNew(notice)} onOpen={() => openNotice(notice)} />
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {!panel && (
              <ul role="status" aria-label="Thông báo mới" className="pointer-events-none absolute right-2 bottom-2 left-2 z-20 ml-auto max-w-[364px] space-y-2">
                {toasts.map((notice) => (
                  <li key={`${notice.at}-${notice.title}`} className="pointer-events-auto relative animate-[windows-toast_320ms_cubic-bezier(0.1,0.9,0.2,1)] rounded-[8px] shadow-[0_0_0_1px_rgb(0_0_0/0.15),0_10px_28px_rgb(0_0_0/0.4)]">
                    <NoticeCard notice={notice} onOpen={() => openNotice(notice)} roomForClose />
                    <button
                      type="button"
                      onClick={() => setToasts((current) => current.filter((entry) => entry !== notice))}
                      aria-label={`Bỏ qua thông báo ${notice.at}`}
                      className="absolute top-0 right-0 flex h-11 w-11 items-center justify-center rounded-[8px] text-[#4f5a66] hover:bg-black/10"
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="relative z-10 flex h-12 shrink-0 items-center gap-1 bg-[rgb(240_243_249/0.93)] px-1.5 font-sans text-[#1b1f24] backdrop-blur-xl md:grid md:grid-cols-[1fr_auto_1fr] md:px-2">
            <span className="hidden md:block" />
            <div className="flex min-w-0 items-center gap-1">
              <button
                type="button"
                className="flex h-11 w-11 items-center justify-center rounded-[6px] hover:bg-white/80 md:h-10 md:w-10"
                aria-label="Start"
                aria-expanded={panel === 'start'}
                onClick={() => setPanel((value) => (value === 'start' ? null : 'start'))}
              >
                <StartLogo />
              </button>
              <button
                type="button"
                onClick={() => setPanel('start')}
                className="mr-1 hidden h-8 w-[170px] items-center gap-2 rounded-full border border-black/10 bg-white/80 px-3.5 text-sm text-[#4f5a66] hover:bg-white lg:flex"
              >
                <Search className="h-4 w-4" aria-hidden="true" />
                Tìm kiếm
              </button>
              <ul aria-label="Ứng dụng trên thanh tác vụ" className="flex max-md:hidden">
                {apps.map((app) => {
                  const unread = unreadIn(app);
                  return (
                    <li key={app}>
                      <button
                        type="button"
                        title={WINDOWS_APP[app]}
                        aria-label={`${WINDOWS_APP[app]}${unread > 0 ? `, ${unread} mục chưa mở` : ''}`}
                        aria-current={app === openApp ? 'true' : undefined}
                        onClick={() => (app === openApp ? goHome() : openAppWindow(app))}
                        className={`relative flex h-10 w-10 items-center justify-center rounded-[6px] hover:bg-white/80 ${app === openApp ? 'bg-white/80' : ''}`}
                      >
                        <WindowsIcon name={app} className="h-6 w-6" />
                        {unread > 0 && <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-[#c42b1c]" aria-hidden="true" />}
                        {running.includes(app) && (
                          <span className={`absolute bottom-0.5 h-[3px] rounded-full ${app === openApp ? 'w-4 bg-[#0067c0]' : 'w-1.5 bg-[#7a838d]'}`} aria-hidden="true" />
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
            <div className="ml-auto flex items-center">
              {shell && (
                <>
                  <button type="button" className={`${trayButton} min-w-11`} onClick={() => setPanel((value) => (value === 'volume' ? null : 'volume'))} aria-label="Âm lượng" aria-expanded={panel === 'volume'}>
                    <Volume2 className="h-5 w-5" aria-hidden="true" />
                  </button>
                </>
              )}
              <span className="hidden items-center gap-2 px-2 lg:flex" aria-hidden="true">
                <Wifi className="h-4 w-4" />
                {!shell && <Volume2 className="h-4 w-4" />}
                <BatteryMedium className="h-5 w-5" />
              </span>
              <p className="px-1.5 text-right text-[13px] leading-[17px] tabular-nums">
                {clockTime}
                <br />
                {clockDate}
              </p>
              <button
                type="button"
                className={`${trayButton} min-w-11`}
                aria-label={`Thông báo${newNotices > 0 ? `, ${newNotices} chưa xem` : ''}`}
                aria-expanded={panel === 'notices'}
                onClick={() => setPanel((value) => (value === 'notices' ? null : 'notices'))}
              >
                <Bell className="h-5 w-5" aria-hidden="true" />
                {newNotices > 0 && (
                  <span className="absolute top-0.5 right-1 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-[#0067c0] px-1 text-xs font-semibold text-white" aria-hidden="true">
                    {newNotices}
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
      {!fullBleed && (
        <div className="relative hidden h-4 shrink-0 rounded-b-[16px] bg-[linear-gradient(#d3d6da,#8b9097)] md:-mx-6 md:block" aria-hidden="true">
          <span className="absolute top-0 left-1/2 h-2 w-32 -translate-x-1/2 rounded-b-[8px] bg-[#7c8188]" />
        </div>
      )}
    </div>
  );
}

function NoticeCard({
  notice,
  isNew = false,
  roomForClose = false,
  onOpen,
}: {
  notice: DesktopNotice;
  isNew?: boolean;
  roomForClose?: boolean;
  onOpen: () => void;
}) {
  return (
    <button type="button" onClick={onOpen} className="block w-full rounded-[8px] bg-[#fbfcfd] px-4 py-3 text-left font-sans text-[#1b1f24] hover:bg-white">
      <span className={`flex items-center gap-2 text-[13px] leading-[18px] text-[#4f5a66] tabular-nums ${roomForClose ? 'pr-8' : ''}`}>
        <WindowsIcon name={notice.app} className="h-4 w-4" />
        {WINDOWS_APP[notice.app]}
        <span className="ml-auto">{notice.at}</span>
      </span>
      <span className="mt-1.5 flex items-center gap-2 text-[15px] leading-[22px] font-semibold">
        {isNew && <span className="h-2 w-2 shrink-0 rounded-full bg-[#0067c0]" aria-hidden="true" />}
        {notice.title}
      </span>
      <span className="block text-[15px] leading-[22px]">{notice.text}</span>
    </button>
  );
}
