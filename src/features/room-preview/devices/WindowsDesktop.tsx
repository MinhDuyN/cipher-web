import { useEffect, useLayoutEffect, useMemo, useRef, useState, type MouseEvent, type PointerEvent, type ReactNode, type RefObject } from 'react';
import { Lock } from 'lucide-react';
import type { LeadRule, TalkThread, WebSearch } from '@/services/gameApi';
import { BGM_ENABLED, playNoticeSound } from '@/services/roomAudio';
import type { DesktopNotice, DesktopSetup, DeviceApp, PlayerDevice, UnlockedPlayerEvidenceDTO } from '@/types/domain';
import { BrowserApp, sitePageOf } from './BrowserApp';
import { openTab, placeOf, placeTitle, readBrowser, saveBrowser, showNewPages, START, type BrowserState } from './browserTabs';
import { ChatWindow, Portrait } from './ChatWindow';
import { leadNotice, partLabel, readConversations, sortableTime, type Conversation } from './conversations';
import { DesktopMenu, PropertiesDialog, type OpenMenu } from './DesktopMenu';
import { NoticeCenter, ToastStack } from './DesktopNotices';
import { shownTitle } from './deviceData';
import { FileExplorer } from './FileExplorer';
import { addMinutes, useLaptopMinutes } from './laptopClock';
import { BIN, DESKTOP, folderLabel, LaptopFilesContext, readFolders, readLaptopFiles, viewerOf, type LaptopFile, type LaptopFilesApi, type MenuEntry } from './laptopFiles';
import { searchLaptop, type SearchHit } from './laptopSearch';
import { LaptopWindow } from './LaptopWindow';
import { ResumeLock } from './ResumeLock';
import { StartMenu } from './StartMenu';
import { Taskbar, WindowList, type TaskbarApp } from './Taskbar';
import { WindowsIcon, type WindowsGlyph } from './windowsIcons';
import { closeWin, EMPTY_WINS, focusWin, maximizeWin, minimizeAll, minimizeWin, openWin, PHONE_W, placeWin, readWins, saveWins, setView, toggleWin, topWin, type Area, type LaptopWin, type WinState, type WinView } from './windowManager';
import { FileView } from './WindowsFiles';
import { PendingLock } from './WindowsLock';
import { readNotes } from './WindowsNotes';
import { readAlbums, WindowsPhotos } from './WindowsPhotos';
import { APP_ORDER, GLYPH_NAME, WINDOWS_APP } from './windowsRegistry';
import { SETTINGS_PAGES, WindowsSettings } from './WindowsSettings';

const FIRST_TOAST_MS = 900;
const TOAST_GAP_MS = 1600;
/** Màn hình tối dần trước khi hỏi người chơi muốn làm gì. */
const FOLD_MS = 420;

const QUIET_KEY = 'cipher:tat-am-bao';
const restoredKey = (sessionId: string) => `cipher:khoi-phuc-trang:${sessionId}`;
const seenKey = (sessionId: string, stage: number) => `cipher:thong-bao:${sessionId}:${stage}`;
function hasSeen(key: string): boolean {
  try {
    return window.localStorage.getItem(key) !== null;
  } catch {
    return false;
  }
}
function markSeen(key: string, seen = true): void {
  try {
    if (seen) window.localStorage.setItem(key, '1');
    else window.localStorage.removeItem(key);
  } catch (error) {
    console.error('Không thể lưu trạng thái của máy.', error);
  }
}

const toggleFullscreen = () => void (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.())?.catch(() => {});
function useFullscreen(): boolean {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const read = () => setOn(Boolean(document.fullscreenElement));
    read();
    document.addEventListener('fullscreenchange', read);
    return () => document.removeEventListener('fullscreenchange', read);
  }, []);
  return on;
}

/** Cả vụ án chơi trong laptop: những thứ vốn nằm quanh bảng được đưa vào máy. */
export interface LaptopShell {
  /** Người quen nhắn tin được, và những trang đã tìm ra. */
  readonly talk: readonly TalkThread[];
  readonly search?: WebSearch;
  readonly leads?: LeadRule;
  readonly onSendMessage: (person: string, text: string) => Promise<void>;
  readonly onSearchWeb: (query: string) => Promise<void>;
  /** Thông báo có thêm trong lúc chơi, ví dụ thư gợi ý mật khẩu vừa tới. */
  readonly mails?: readonly DesktopNotice[];
  readonly volume: number;
  readonly onVolumeChange: (volume: number) => void;
  /** Đang gập máy: màn hình tắt, chờ người chơi chọn. */
  readonly asleep?: boolean;
  /** Câu đang phải trả lời, hoặc lời nhắc khi đang đi tìm chứng cứ. */
  readonly task: { readonly label: string; readonly question: string; readonly action: string; readonly onAction: () => void } | null;
}

interface WindowsDesktopProps {
  /** Màn hình phủ kín, không vẽ vỏ máy. */
  fullBleed?: boolean;
  shell?: LaptopShell;
  /** Dải dưới cùng của cửa sổ đang xem tài liệu này, ví dụ để đóng dấu chứng cứ. */
  windowFooter?: (item: UnlockedPlayerEvidenceDTO) => ReactNode;
  sessionId: string;
  setup: DesktopSetup;
  items: readonly UnlockedPlayerEvidenceDTO[];
  /** Các mục còn khóa nằm trong máy. */
  locks: readonly PlayerDevice[];
  /** Tài liệu đang đứng trên cùng, hoặc tài liệu mà bên ngoài muốn mở. */
  openItem: UnlockedPlayerEvidenceDTO | null;
  /** Mục đang chờ nhập mã. */
  activeLockId: string | null;
  lockForm: ReactNode;
  isUnread: (item: UnlockedPlayerEvidenceDTO) => boolean;
  onOpenItem: (id: string | null) => void;
  /** Đã xem mà không mở thành cửa sổ riêng. */
  onSeenItem?: (id: string) => void;
  onOpenLock: (id: string) => void;
  onCloseLock: () => void;
  onShutDown: () => void;
  /** Phím Escape: máy gắn vào đây hàm đóng lớp nổi trên cùng. */
  escapeRef?: RefObject<(() => void) | null>;
  /** Màn hình của từng tài liệu. */
  renderItem?: (item: UnlockedPlayerEvidenceDTO, part?: number) => ReactNode;
}

type Panel = 'start' | 'notices' | 'volume' | 'windows' | `windows:${WindowsGlyph}`;
const folderView = (folder: string, highlight: string | null = null): WinView => ({ kind: 'folder', trail: [folder], at: 0, highlight });

/** Laptop chạy như Windows 11: màn hình chính, nhiều cửa sổ, thanh tác vụ, menu Start và thông báo. */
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
  onSeenItem,
  onOpenLock,
  onCloseLock,
  onShutDown,
  escapeRef,
  renderItem,
}: WindowsDesktopProps) {
  const files = useMemo(() => readLaptopFiles(items), [items]);
  const fileLocks = locks.filter((folder) => folder.app === 'files');
  const folders = readFolders(files, fileLocks);
  const talks = readConversations(items, shell?.talk ?? [], setup.chatUser);
  const people = items.filter((item) => item.app === 'people');
  const webItems = items.filter((item) => item.app === 'web');
  const pageIds = webItems.map((item) => item.id);

  /** Một tài liệu mở ở cửa sổ nào, xem gì. Trang web thì đi qua thẻ của trình duyệt. */
  const viewOf = (item: UnlockedPlayerEvidenceDTO): { id: string; app: WindowsGlyph; view: WinView } => {
    const own = files.filter((file) => file.item?.id === item.id);
    if (item.app === 'photos') return { id: 'photos', app: 'photos', view: { kind: 'photos', album: item.id, photo: own.length === 1 ? own[0]!.id : null } };
    if (item.app === 'chat') return { id: 'chat', app: 'chat', view: { kind: 'chat', talk: talks.find((talk) => talk.parts.some((part) => part.id === item.id))?.key ?? null, from: item.id, list: false } };
    if (item.app === 'files') {
      return own.length === 1
        ? { id: `file:${own[0]!.id}`, app: viewerOf(own[0]!.name).glyph, view: { kind: 'file', id: own[0]!.id } }
        : { id: 'files', app: 'files', view: folderView(own[0]?.folder ?? '') };
    }
    if (item.app === 'settings') return { id: 'settings', app: 'settings', view: { kind: 'settings', page: item.id } };
    const app = item.app ?? 'files';
    return { id: app, app, view: { kind: 'item', id: item.id } };
  };
  const lockWindow = (folder: PlayerDevice) => {
    const app: WindowsGlyph = folder.app === 'files' ? 'folder' : folder.app ?? 'folder';
    return { id: app === 'folder' ? `lock:${folder.id}` : app, app, view: { kind: 'lock', id: folder.id } as const };
  };
  const pageTab = (state: BrowserState, id: string) => {
    const base = showNewPages(state, pageIds);
    const tab = base.tabs.find((entry) => {
      const place = placeOf(entry);
      return place.kind === 'page' && place.id === id;
    });
    return tab ? { state: base, id: tab.id } : openTab(base, { kind: 'page', id });
  };

  // Vẽ lần đầu là đã có cửa sổ của lần chơi trước, và tài liệu mà bên ngoài yêu cầu mở.
  const [first] = useState(() => {
    const restored = !shell || hasSeen(restoredKey(sessionId)) || openItem?.app === 'web';
    let browser = readBrowser(shell ? sessionId : '');
    let wins: WinState = shell ? readWins(sessionId, setup.stage) : { ...EMPTY_WINS, stage: setup.stage };
    if (restored) browser = showNewPages(browser, pageIds);
    if (openItem?.app === 'web') {
      const tab = pageTab(browser, openItem.id);
      browser = tab.state;
      wins = openWin(wins, 'web', 'web', { kind: 'web', tab: tab.id });
    } else if (openItem) {
      const { id, app, view } = viewOf(openItem);
      wins = openWin(wins, id, app, view);
    }
    const asked = locks.find((folder) => folder.id === activeLockId);
    if (asked) {
      const { id, app, view } = lockWindow(asked);
      wins = openWin(wins, id, app, view);
    }
    return { browser, wins, restored, resuming: Boolean(shell) && !openItem && hasSeen(seenKey(sessionId, setup.stage)) };
  });
  const [browser, setBrowser] = useState<BrowserState>(first.browser);
  const [state, setState] = useState<WinState>(first.wins);
  const [restored, setRestored] = useState(first.restored);
  const [resuming, setResuming] = useState(first.resuming);
  const [panel, setPanel] = useState<Panel | null>(null);
  const [menu, setMenu] = useState<OpenMenu | null>(null);
  const [propertiesId, setPropertiesId] = useState<string | null>(null);
  const [toasts, setToasts] = useState<readonly DesktopNotice[]>([]);
  const [area, setArea] = useState<Area | null>(null);
  const [folding, setFolding] = useState(false);
  const [refreshes, setRefreshes] = useState(0);
  const [noticeSound, setNoticeSound] = useState(() => !hasSeen(QUIET_KEY));
  const noticeSoundRef = useRef(noticeSound);
  const rootRef = useRef<HTMLDivElement>(null);
  const deskRef = useRef<HTMLDivElement>(null);
  const homeRef = useRef<HTMLDivElement>(null);
  const layersRef = useRef<(() => void)[]>([]);
  const draftsRef = useRef(new Map<string, string>());
  /** Tài liệu gần nhất đã báo ra ngoài, để phân biệt với tài liệu mà bên ngoài yêu cầu mở. */
  const reportedRef = useRef<string | null>(openItem?.id ?? null);
  const fullscreen = useFullscreen();
  const minutes = useLaptopMinutes(sessionId, setup.stage, Boolean(shell));

  // Mục vừa mở khóa, hoặc thứ không còn trong máy, thì cửa sổ đổi sang nội dung thật hoặc biến mất.
  const wins = state.wins.flatMap((win): LaptopWin[] => {
    const { view } = win;
    if (view.kind === 'lock' && !locks.some((folder) => folder.id === view.id)) {
      const inside = items.find((item) => item.deviceId === view.id);
      return inside && win.app !== 'folder' ? [{ ...win, view: viewOf(inside).view }] : [];
    }
    if (view.kind === 'item' && !items.some((item) => item.id === view.id)) return [];
    if (view.kind === 'file' && !files.some((file) => file.id === view.id)) return [];
    return [win];
  });
  const top = topWin({ ...state, wins });
  const phone = area !== null && area.w < PHONE_W;

  const talkOf = (view: WinView) => (view.kind === 'chat' ? talks.find((talk) => talk.key === view.talk) : undefined);
  const tabOf = (view: WinView) => (view.kind === 'web' ? browser.tabs.find((tab) => tab.id === view.tab) ?? browser.tabs.at(-1) : undefined);
  const folderOf = (view: WinView) => (view.kind === 'folder' ? view.trail[view.at] ?? '' : '');
  /** Tài liệu của vụ án mà cửa sổ đang cho xem. */
  const evidenceOf = (view: WinView): string | null => {
    if (view.kind === 'item') return view.id;
    if (view.kind === 'photos') return items.some((item) => item.id === view.album) ? view.album : null;
    if (view.kind === 'settings') return items.some((item) => item.id === view.page) ? view.page : null;
    if (view.kind === 'file') return files.find((file) => file.id === view.id)?.item?.id ?? null;
    if (view.kind === 'chat') {
      const parts = talkOf(view)?.parts ?? [];
      return (parts.find((part) => part.id === view.from) ?? parts.at(-1))?.id ?? null;
    }
    if (view.kind === 'web') {
      const tab = tabOf(view);
      const place = tab && placeOf(tab);
      return place?.kind === 'page' && pageIds.includes(place.id) ? place.id : null;
    }
    if (view.kind === 'folder') return files.find((file) => file.folder === folderOf(view) && file.item?.app === 'files' && file.part !== undefined)?.item?.id ?? null;
    return null;
  };
  const activeEvidence = top ? evidenceOf(top.view) : null;
  const topTalk = top ? talkOf(top.view) : undefined;
  const topLockId = top?.view.kind === 'lock' ? top.view.id : null;

  const open = (id: string, app: WindowsGlyph, view: WinView) => {
    setPanel(null);
    setState((current) => openWin(current, id, app, view));
  };
  const rememberRestored = () => {
    if (restored) return;
    setRestored(true);
    markSeen(restoredKey(sessionId));
  };
  const openItemWindow = (item: UnlockedPlayerEvidenceDTO) => {
    if (item.app !== 'web') {
      const { id, app, view } = viewOf(item);
      return open(id, app, view);
    }
    rememberRestored();
    const tab = pageTab(browser, item.id);
    setBrowser(tab.state);
    open('web', 'web', { kind: 'web', tab: tab.id });
  };
  const openLock = (folder: PlayerDevice) => {
    const { id, app, view } = lockWindow(folder);
    open(id, app, view);
  };
  const openFolder = (folder: string, highlight: string | null = null) => {
    const current = state.wins.find((win) => win.id === 'files')?.view;
    const trail = current?.kind === 'folder' ? current.trail.slice(0, current.at + 1) : [];
    const next = trail.at(-1) === folder ? trail : [...trail, folder].slice(-30);
    open('files', 'files', { kind: 'folder', trail: next, at: next.length - 1, highlight });
  };
  /** Mở tệp bằng ứng dụng của nó: ảnh vào app Ảnh, còn lại mỗi tệp một cửa sổ. */
  const openFile = (file: LaptopFile) => {
    if (file.album) open('photos', 'photos', { kind: 'photos', album: file.album, photo: file.id });
    else open(`file:${file.id}`, viewerOf(file.name).glyph, { kind: 'file', id: file.id });
  };
  const openTalk = (talk: Conversation) =>
    open('chat', 'chat', { kind: 'chat', talk: talk.key, from: talk.parts.find(isUnread)?.id ?? null, list: false });
  /** App chưa chạy thì mở màn hình đầu của nó. Chỉ thông báo mới dẫn thẳng tới thứ mới. */
  const openApp = (app: WindowsGlyph) => {
    if (wins.some((win) => win.id === app)) {
      setPanel(null);
      return setState((current) => focusWin(current, app));
    }
    if (app === 'photos') return open(app, app, { kind: 'photos', album: null, photo: null });
    if (app === 'chat') return open(app, app, { kind: 'chat', talk: null, from: null, list: true });
    if (app === 'files') return open(app, app, folderView(''));
    if (app === 'settings') return open(app, app, { kind: 'settings', page: SETTINGS_PAGES[0].id });
    if (app === 'web') {
      if (browser.tabs.length > 0) return open(app, app, { kind: 'web', tab: browser.tabs.at(-1)!.id });
      const tab = openTab(browser, START);
      setBrowser(tab.state);
      return open(app, app, { kind: 'web', tab: tab.id });
    }
    const item = items.find((entry) => entry.app === app);
    const lock = locks.find((folder) => folder.app === app);
    if (item) openItemWindow(item);
    else if (lock) openLock(lock);
  };
  const close = (id: string) => {
    const win = state.wins.find((entry) => entry.id === id);
    if (win?.view.kind === 'lock' && win.view.id === activeLockId) onCloseLock();
    setState((current) => closeWin(current, id));
  };
  const openNotice = (notice: DesktopNotice) => {
    setToasts((current) => current.filter((entry) => entry !== notice));
    const item = items.find((entry) => entry.id === notice.evidence);
    if (item) openItemWindow(item);
    else if (!notice.evidence) openApp(notice.app);
  };
  const report = (id: string | null) => {
    if (reportedRef.current === id) return;
    reportedRef.current = id;
    onOpenItem(id);
  };

  useLayoutEffect(() => {
    const desk = deskRef.current;
    if (!desk) return;
    const measure = () => setArea({ w: desk.clientWidth, h: desk.clientHeight });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(desk);
    return () => observer.disconnect();
  }, []);

  // Bên ngoài muốn mở một tài liệu, ví dụ đọc lại chứng cứ từ khung trả lời.
  useEffect(() => {
    const id = openItem?.id ?? null;
    if (id === reportedRef.current) return;
    reportedRef.current = id;
    if (openItem) openItemWindow(openItem);
  }, [openItem?.id]);

  // Cửa sổ trên cùng cho xem tài liệu nào thì tài liệu đó là đã mở. Một cuộc trò chuyện có thể gồm vài tài liệu.
  useEffect(() => {
    for (const part of topTalk?.parts ?? []) if (part.id !== activeEvidence && isUnread(part)) report(part.id);
    report(activeEvidence);
  }, [top?.id, activeEvidence, topTalk?.key, topTalk?.parts.length]);

  // Chỉ một ổ khóa nhận mã mỗi lúc: ổ khóa đang đứng trên cùng.
  useEffect(() => {
    if (topLockId && topLockId !== activeLockId && !locks.find((folder) => folder.id === topLockId)?.pending) onOpenLock(topLockId);
  }, [topLockId]);

  useEffect(() => {
    if (wins.length < state.wins.length) setState((current) => ({ ...current, wins: current.wins.filter((win) => wins.some((entry) => entry.id === win.id)) }));
  }, [wins.length, state.wins.length]);

  useEffect(() => {
    if (!top) homeRef.current?.focus({ preventScroll: true });
  }, [top === null]);

  useEffect(() => {
    if (restored) setBrowser((current) => showNewPages(current, pageIds));
  }, [restored, pageIds.join()]);
  useEffect(() => {
    if (shell) saveBrowser(sessionId, browser);
  }, [sessionId, browser]);
  useEffect(() => {
    if (shell) saveWins(sessionId, state);
  }, [sessionId, state]);

  const onLayer = (closeLayer: () => void) => {
    layersRef.current.push(closeLayer);
    return () => {
      layersRef.current = layersRef.current.filter((entry) => entry !== closeLayer);
    };
  };
  useEffect(() => (panel ? onLayer(() => setPanel(null)) : undefined), [panel]);
  useEffect(() => {
    if (!escapeRef) return;
    escapeRef.current = () => layersRef.current.at(-1)?.();
    return () => {
      escapeRef.current = null;
    };
  }, [escapeRef]);

  useEffect(() => {
    if (!shell?.asleep) setFolding(false);
  }, [shell?.asleep]);

  useEffect(() => {
    noticeSoundRef.current = noticeSound;
  }, [noticeSound]);

  // Thông báo của chặng hiện lần lượt, mỗi chặng một lần; sau đó xem lại ở chuông.
  useEffect(() => {
    const key = seenKey(sessionId, setup.stage);
    if (hasSeen(key)) return;
    const timers = setup.notices.filter((notice) => notice.stage === setup.stage).map((notice, index) =>
      window.setTimeout(() => {
        markSeen(key);
        if (noticeSoundRef.current) playNoticeSound();
        setToasts((current) => [...current, notice]);
      }, FIRST_TOAST_MS + index * TOAST_GAP_MS),
    );
    return () => timers.forEach((timer) => window.clearTimeout(timer));
    // Chỉ chạy lại khi sang chặng, không phải mỗi lần dữ liệu phiên tải lại.
  }, [sessionId, setup.stage]);

  // Thư vừa tới thì báo ngay; thư của lần mở máy trước thì thôi.
  const notices = shell?.mails ? [...setup.notices, ...shell.mails] : setup.notices;
  const newestMail = shell?.mails?.at(-1);
  const mailRef = useRef(newestMail);
  useEffect(() => {
    if (!newestMail || newestMail === mailRef.current) return;
    mailRef.current = newestMail;
    if (noticeSoundRef.current) playNoticeSound();
    setToasts((current) => [...current, newestMail]);
  }, [newestMail]);

  const fold = () => {
    setPanel(null);
    if (!shell) return onShutDown();
    setFolding(true);
    window.setTimeout(onShutDown, FOLD_MS);
  };

  const showMenu = (event: MouseEvent, entries: readonly MenuEntry[]) => {
    event.preventDefault();
    event.stopPropagation();
    const root = rootRef.current!.getBoundingClientRect();
    setPanel(null);
    setMenu({ x: event.clientX - root.left, y: event.clientY - root.top, entries });
  };
  const reveal = (id: string) => openFolder(files.find((file) => file.id === id)?.folder ?? '', id);
  const api: LaptopFilesApi = {
    user: setup.user,
    files,
    folders,
    open: (id) => {
      const file = files.find((entry) => entry.id === id);
      if (file) openFile(file);
    },
    reveal,
    menu: showMenu,
    properties: setPropertiesId,
    isNew: (file) => file.item?.app === 'files' && isUnread(file.item),
    seen: (id) => {
      const item = items.find((entry) => entry.id === id);
      if (item && isUnread(item)) onSeenItem?.(id);
    },
    onLayer,
    drafts: draftsRef.current,
  };

  const has = (app: DeviceApp) => items.some((item) => item.app === app) || locks.some((folder) => folder.app === app);
  const apps = APP_ORDER.filter((app) => has(app) || (app === 'chat' && talks.length > 0) || (shell && (app === 'files' || app === 'settings')));
  const unreadIn = (app: WindowsGlyph) => items.filter((item) => item.app === app && isUnread(item)).length;
  const isNoticeNew = (notice: DesktopNotice) => {
    const item = items.find((entry) => entry.id === notice.evidence);
    return Boolean(item && isUnread(item));
  };

  const titleOf = (win: LaptopWin): string => {
    const { view } = win;
    switch (view.kind) {
      case 'photos': return files.find((file) => file.id === view.photo)?.name ?? readAlbums(files).find((album) => album.id === view.album)?.title ?? WINDOWS_APP.photos;
      case 'chat': return talkOf(view)?.name ?? WINDOWS_APP.chat;
      case 'web': {
        const tab = tabOf(view);
        return tab ? placeTitle(placeOf(tab), webItems.map(sitePageOf)) : WINDOWS_APP.web;
      }
      case 'folder': return folderLabel(folderOf(view), setup.user);
      case 'file': return files.find((file) => file.id === view.id)?.name ?? '';
      case 'lock': return locks.find((folder) => folder.id === view.id)?.title ?? '';
      case 'item': {
        const item = items.find((entry) => entry.id === view.id);
        return item ? shownTitle(item) : '';
      }
      default: return WINDOWS_APP.settings;
    }
  };

  /** App có nhiều mục thì chọn mục ở cột trái. */
  const withList = (win: LaptopWin, content: ReactNode) => {
    const inside = items.filter((item) => item.app === win.app);
    const closed = locks.filter((folder) => folder.app === win.app);
    if (win.app === 'folder' || inside.length + closed.length < 2) return <div className="h-full overflow-y-auto bg-white">{content}</div>;
    const current = 'id' in win.view ? win.view.id : '';
    const row = (id: string, title: string, icon: ReactNode, note: string, label: string, onClick: () => void) => (
      <li key={id} className="shrink-0">
        <button type="button" onClick={onClick} aria-current={id === current ? 'true' : undefined} aria-label={label} className={`flex min-h-11 items-center gap-2.5 rounded-[6px] px-3 py-1.5 text-left text-[15px] leading-5 @2xl:w-full ${id === current ? 'bg-white shadow-[0_0_0_1px_rgb(0_0_0/0.08)]' : 'hover:bg-white/70'}`}>
          {icon}
          <span className="min-w-0">
            <span className="block @max-2xl:max-w-[180px] @max-2xl:truncate">{title}</span>
            {note && <span className="block text-[13px] leading-[18px] text-[#4f5a66] tabular-nums @max-2xl:hidden">{note}</span>}
          </span>
        </button>
      </li>
    );
    return (
      <div className="flex h-full min-h-0 @max-2xl:flex-col">
        <nav aria-label={`Các mục trong ${GLYPH_NAME[win.app]}`} className="shrink-0 p-2 @max-2xl:overflow-x-auto @2xl:w-[232px] @2xl:overflow-y-auto">
          <ul className="flex gap-1 @2xl:flex-col">
            {inside.map((item) => {
              const title = shownTitle(item);
              return row(
                item.id, title,
                item.app === 'people' ? <Portrait name={title} people={people} className="h-8 w-8 text-sm" /> : null,
                item.app === 'people' ? '' : item.timestampLabel,
                `${title}${isUnread(item) ? ', chưa mở' : ''}`,
                () => openItemWindow(item),
              );
            })}
            {closed.map((folder) => row(folder.id, folder.title, <Lock className="h-4 w-4 shrink-0 text-[#4f5a66]" aria-hidden="true" />, '', `${folder.title}, đang khóa`, () => openLock(folder)))}
          </ul>
        </nav>
        <div key={current} className="min-h-0 min-w-0 flex-1 overflow-y-auto bg-white">{content}</div>
      </div>
    );
  };

  const contentOf = (win: LaptopWin): ReactNode => {
    const { view } = win;
    const show = (next: WinView) => setState((current) => setView(current, win.id, next));
    switch (view.kind) {
      case 'photos':
        return <WindowsPhotos api={api} active={win.id === top?.id && !panel && !menu} album={view.album} photo={view.photo} onView={(album, photo) => show({ kind: 'photos', album, photo })} />;
      case 'chat':
        return (
          <ChatWindow
            talks={talks} talkKey={view.talk} from={view.from} listing={view.list} people={people} isUnread={isUnread}
            onOpen={openTalk} onList={() => show({ ...view, list: true })} onSend={shell?.onSendMessage}
            notice={leadNotice(shell?.leads)} oldChat={shell && setup.oldChat}
          />
        );
      case 'web':
        return (
          <BrowserApp
            today={(setup.clock ?? '').split(' ')[0]!}
            browser={browser} setBrowser={setBrowser} tabId={view.tab} onTab={(tab) => show({ kind: 'web', tab })}
            items={webItems} search={shell?.search} notice={leadNotice(shell?.leads)} canRestore={!restored} onSearchWeb={shell?.onSearchWeb} onEmpty={() => close(win.id)}
            onRestore={() => {
              if (webItems[0]) openItemWindow(webItems[0]);
            }}
            renderPage={(item) => renderItem?.(item)}
          />
        );
      case 'folder': {
        const at = folderOf(view);
        return (
          <FileExplorer
            key={`${at}:${view.highlight}`} at={at} user={setup.user} files={files} folders={folders} highlight={view.highlight}
            canBack={view.at > 0} canForward={view.at < view.trail.length - 1}
            onStep={(by) => show({ ...view, at: view.at + by, highlight: null })}
            onGo={(folder) => openFolder(folder)} onOpen={openFile}
            onUnlock={(id) => {
              const folder = locks.find((entry) => entry.id === id);
              if (folder) openLock(folder);
            }}
          />
        );
      }
      case 'settings':
        return (
          <WindowsSettings
            page={view.page} items={items.filter((item) => item.app === 'settings')} user={setup.user}
            fullscreen={fullscreen} onFullscreen={toggleFullscreen}
            noticeSound={noticeSound}
            onNoticeSound={(on) => {
              setNoticeSound(on);
              markSeen(QUIET_KEY, !on);
            }}
            volume={shell?.volume} onVolumeChange={shell?.onVolumeChange}
            onPage={(page) => show({ kind: 'settings', page })}
          />
        );
      case 'file': {
        const file = files.find((entry) => entry.id === view.id);
        return file ? <div className="h-full overflow-y-auto bg-white"><FileView file={file} /></div> : null;
      }
      case 'lock': {
        const folder = locks.find((entry) => entry.id === view.id);
        if (!folder) return null;
        // Ổ khóa đang nằm dưới thì chờ tới khi được đưa lên trên mới nhận mã.
        return withList(win, folder.pending ? <PendingLock folder={folder} /> : activeLockId === folder.id ? lockForm : null);
      }
      default: {
        const item = items.find((entry) => entry.id === view.id);
        return item ? withList(win, <div key={`${item.id}:${view.part ?? ''}`} className="h-full">{renderItem?.(item, view.part)}</div>) : null;
      }
    }
  };

  /** Dải đóng dấu. Cuộc trò chuyện có nhiều đoạn thì chọn đoạn muốn nộp. */
  const footerOf = (win: LaptopWin): ReactNode => {
    const item = win === top ? items.find((entry) => entry.id === activeEvidence) : undefined;
    const strip = item && item.app !== 'people' ? windowFooter?.(item) : null;
    if (!strip) return null;
    const parts = topTalk?.parts ?? [];
    return (
      <div className="shrink-0">
        {parts.length > 1 && win.view.kind === 'chat' && (
          <div role="group" aria-label="Chọn đoạn tin nhắn" className="flex flex-wrap items-center gap-2 border-t border-[#d5dce4] bg-[#eff3f8] px-4 py-2 text-[15px]">
            {parts.map((part) => (
              <button key={part.id} type="button" aria-pressed={part.id === activeEvidence} onClick={() => setState((current) => setView(current, win.id, { ...(win.view as Extract<WinView, { kind: 'chat' }>), from: part.id }))} className="min-h-11 rounded-full border border-[#b9c1ca] bg-white px-4 tabular-nums hover:border-[#0067c0] aria-pressed:border-[#0067c0] aria-pressed:bg-[#dbe9fe] aria-pressed:font-semibold md:min-h-9">
                {partLabel(part)}
              </button>
            ))}
          </div>
        )}
        {strip}
      </div>
    );
  };

  const taskbarApps: TaskbarApp[] = [...new Set<WindowsGlyph>([...apps, ...wins.map((win) => win.app)])].map((app) => ({
    app,
    name: GLYPH_NAME[app],
    unread: unreadIn(app),
    windows: wins.filter((win) => win.app === app).map((win) => ({ id: win.id, title: titleOf(win), active: win.id === top?.id })),
  }));
  const pickWindow = (id: string) => {
    setPanel(null);
    setState((current) => focusWin(current, id));
  };

  const pinned = apps.map((app) => ({ app, name: WINDOWS_APP[app] }));
  const find = (query: string) => searchLaptop(query, {
    apps: pinned,
    folders: [...folders, { name: BIN, parent: DESKTOP }],
    files,
    talks,
    items: restored ? items : items.filter((item) => item.app !== 'web'),
    settings: [...(shell ? SETTINGS_PAGES : []), ...items.filter((item) => item.app === 'settings').map((item) => ({ id: item.id, name: shownTitle(item) }))],
    notes: items.filter((item) => item.app === 'keyboard').flatMap((item) => readNotes(item.templateData).map((note, part) => ({ id: item.id, part, title: note.title }))),
  });
  const openHit = ({ target }: SearchHit) => {
    const { id } = target;
    const item = items.find((entry) => entry.id === id);
    const lock = locks.find((folder) => folder.id === id);
    const talk = talks.find((entry) => entry.key === id);
    if (target.to === 'app') openApp(id as WindowsGlyph);
    else if (target.to === 'folder') openFolder(id);
    else if (target.to === 'file') api.open(id);
    else if (target.to === 'settings') open('settings', 'settings', { kind: 'settings', page: id });
    else if (target.to === 'talk' && talk) openTalk(talk);
    else if (target.to === 'lock' && lock) openLock(lock);
    else if (item?.app === 'keyboard') open('keyboard', 'keyboard', { kind: 'item', id, part: target.part });
    else if (item) openItemWindow(item);
  };

  // Giờ máy chạy theo giờ thật, và không bao giờ trước tin nhắn mới nhất vừa gửi trong ngày.
  const ticking = setup.clock ? addMinutes(setup.clock, minutes) : '';
  const lastSent = (shell?.talk ?? []).flatMap((thread) => thread.messages.map((message) => message.at))
    .filter((at) => at.split(' ')[0] === ticking.split(' ')[0] && sortableTime(at) > sortableTime(ticking)).sort().at(-1);
  const [clockDate = '', clockTime = ''] = (lastSent ?? ticking).split(' ');

  const desktopIcon = (glyph: WindowsGlyph, label: string, onClick: () => void, unread = 0, locked = false) => (
    <li key={label}>
      <button
        type="button"
        onClick={onClick}
        onContextMenu={(event) => showMenu(event, [{ label: 'Mở', strong: true, run: onClick }])}
        aria-label={`${label}${locked ? ', đang khóa' : unread > 0 ? `, ${unread} mục chưa mở` : ''}`}
        className="relative flex w-[92px] flex-col items-center gap-1.5 rounded-[6px] border border-transparent px-1 py-2.5 hover:border-white/25 hover:bg-white/15"
      >
        <WindowsIcon name={glyph} className="h-12 w-12 drop-shadow-[0_3px_5px_rgb(0_0_0/0.4)]" />
        {locked && (
          <span className="absolute top-9 right-5 flex h-5 w-5 items-center justify-center rounded-full bg-[#1b1f24] text-white" aria-hidden="true">
            <Lock className="h-3 w-3" />
          </span>
        )}
        <span className="text-center text-sm leading-[18px] text-white [text-shadow:0_1px_2px_rgb(0_0_0/1),0_0_6px_rgb(0_0_0/0.85)]">{label}</span>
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

  /** Bấm ra ngoài thì menu và bảng nổi đóng lại. Nút đang mở bảng thì tự lo việc đóng của nó. */
  const closeOutside = (event: PointerEvent) => {
    const target = event.target as HTMLElement;
    if (target.closest('[data-layer]')) return;
    setMenu(null);
    if (!target.closest('[aria-expanded="true"]')) setPanel(null);
  };
  const toggle = (next: Panel) => setPanel((current) => (current === next ? null : next));
  const listed = panel === 'windows' ? taskbarApps : panel?.startsWith('windows:') ? taskbarApps.filter((entry) => panel === `windows:${entry.app}`) : null;
  const propertiesFile = files.find((file) => file.id === propertiesId);
  const covered = Boolean(top && (phone || top.max || !area));
  const stacked = [...wins].sort((a, b) => a.z - b.z);

  return (
    <LaptopFilesContext.Provider value={api}>
    <div className="laptop-font flex min-h-0 flex-1 flex-col">
      <div className={`flex min-h-0 flex-1 flex-col overflow-hidden bg-[#0b0b0c] ${fullBleed ? '' : 'md:rounded-t-[18px] md:border-[10px] md:border-b-[14px] md:border-[#0b0b0c] md:shadow-[0_0_0_2px_#80858c]'}`}>
        <div
          ref={rootRef}
          onPointerDownCapture={closeOutside}
          onContextMenu={(event) => {
            // Ô nhập vẫn cần menu của trình duyệt để dán.
            if (!(event.target as HTMLElement).closest('input, textarea')) event.preventDefault();
          }}
          className={`relative isolate flex min-h-0 flex-1 flex-col bg-[#22405f] bg-cover bg-center ${fullBleed ? '' : 'md:rounded-[6px]'}`}
          style={setup.wallpaper ? { backgroundImage: `url("${setup.wallpaper}")` } : undefined}
        >
          <div ref={deskRef} className="relative min-h-0 flex-1 overflow-hidden">
            <div
              ref={homeRef}
              tabIndex={-1}
              inert={covered}
              onContextMenu={(event) => showMenu(event, [
                { label: 'Làm mới', run: () => setRefreshes((value) => value + 1) },
                null,
                { label: 'Mở app Tệp', run: () => openApp('files') },
                ...(shell ? [{ label: 'Cài đặt màn hình', run: () => open('settings', 'settings', { kind: 'settings', page: 'display' }) }] : []),
              ])}
              className="absolute inset-0 flex flex-wrap content-start justify-between gap-4 overflow-y-auto p-3 outline-none md:flex-nowrap md:p-4"
            >
              <ul key={refreshes} className={`flex min-w-0 flex-wrap content-start gap-1 md:max-h-full md:flex-col ${refreshes > 0 ? 'laptop-refresh' : ''}`}>
                {apps.map((app) => desktopIcon(
                  app, WINDOWS_APP[app], () => openApp(app), unreadIn(app),
                  app !== 'files' && app !== 'settings' && !items.some((item) => item.app === app) && locks.some((folder) => folder.app === app),
                ))}
                {folders.filter((folder) => folder.parent === DESKTOP).map((folder) => desktopIcon(
                  'folder', folder.name,
                  () => {
                    const lock = locks.find((entry) => entry.id === folder.lock);
                    if (lock) openLock(lock);
                    else openFolder(folder.name);
                  },
                  0, Boolean(folder.lock),
                ))}
                {shell && desktopIcon('bin', BIN, () => openFolder(BIN))}
              </ul>
              {task || goals}
            </div>

            {wins.map((win) => (
              <LaptopWindow
                key={win.id}
                win={win}
                area={area}
                active={win.id === top?.id}
                order={stacked.indexOf(win) + 1}
                title={titleOf(win)}
                appName={GLYPH_NAME[win.app]}
                onFocus={() => setState((current) => focusWin(current, win.id))}
                onMinimize={() => setState((current) => minimizeWin(current, win.id))}
                onMaximize={(max) => setState((current) => maximizeWin(current, win.id, max))}
                onPlace={(rect, max) => setState((current) => placeWin(current, win.id, rect, max))}
                onClose={() => close(win.id)}
                onTitleMenu={(event) => showMenu(event, [
                  { label: win.max ? 'Thu cửa sổ lại' : 'Phóng to', off: phone, run: () => setState((current) => maximizeWin(current, win.id, !win.max)) },
                  { label: 'Thu nhỏ', run: () => setState((current) => minimizeWin(current, win.id)) },
                  null,
                  { label: 'Đóng', strong: true, run: () => close(win.id) },
                ])}
              >
                <div className="min-h-0 flex-1">{contentOf(win)}</div>
                {footerOf(win)}
              </LaptopWindow>
            ))}

            {panel === 'volume' && shell && (
              <section data-layer aria-label="Âm lượng" className="absolute right-2 bottom-2 z-[80] w-[300px] max-w-[calc(100%-1rem)] rounded-[10px] bg-[#f1f4f9] p-4 font-sans text-[#1b1f24] shadow-[0_0_0_1px_rgb(0_0_0/0.2),0_16px_40px_rgb(0_0_0/0.45)]">
                <label htmlFor="laptop-volume" className="flex justify-between text-[15px] leading-6 font-semibold">
                  Nhạc nền
                  <span className="font-normal tabular-nums">{Math.round(shell.volume * 100)}%</span>
                </label>
                <input id="laptop-volume" type="range" autoFocus min={0} max={100} value={Math.round(shell.volume * 100)} onChange={(event) => shell.onVolumeChange(Number(event.target.value) / 100)} className="mt-2 h-6 w-full accent-[#0067c0]" />
              </section>
            )}
            {panel === 'start' && (
              <StartMenu user={setup.user} apps={pinned} find={find} onApp={openApp} onHit={openHit} onFold={fold} />
            )}
            {panel === 'notices' && <NoticeCenter notices={notices} isNew={isNoticeNew} onOpen={openNotice} />}
            {listed && <WindowList label={panel === 'windows' ? 'Cửa sổ đang mở' : listed[0]?.name ?? ''} apps={listed} onPick={pickWindow} onClose={close} />}
            {!panel && !resuming && (
              <ToastStack toasts={toasts} onOpen={openNotice} onDismiss={(notice) => setToasts((current) => current.filter((entry) => entry !== notice))} />
            )}
            {propertiesFile && <PropertiesDialog key={propertiesFile.id} file={propertiesFile} folders={folders} user={setup.user} onClose={() => setPropertiesId(null)} />}
          </div>

          <Taskbar
            apps={taskbarApps}
            startOpen={panel === 'start'}
            noticesOpen={panel === 'notices'}
            volumeOpen={panel === 'volume'}
            listOpen={panel === 'windows'}
            newNotices={setup.notices.filter(isNoticeNew).length}
            clock={clockTime}
            date={clockDate}
            showVolume={Boolean(shell) && BGM_ENABLED}
            showFullscreen={Boolean(shell)}
            onStart={() => toggle('start')}
            onSearch={() => setPanel('start')}
            onApp={(entry) => {
              const [only, another] = entry.windows;
              if (another) toggle(`windows:${entry.app}`);
              else if (only) {
                setPanel(null);
                setState((current) => toggleWin(current, only.id));
              } else openApp(entry.app);
            }}
            onAppMenu={(event, entry) => showMenu(event, [
              ...(entry.windows.length > 0
                ? entry.windows.map((win) => ({ label: win.title, run: () => pickWindow(win.id) }))
                : [{ label: `Mở ${entry.name}`, strong: true, run: () => openApp(entry.app) }]),
              ...(entry.windows.length > 0 ? [null, { label: entry.windows.length > 1 ? 'Đóng tất cả cửa sổ' : 'Đóng cửa sổ', run: () => entry.windows.forEach((win) => close(win.id)) }] : []),
            ])}
            onList={() => toggle('windows')}
            onNotices={() => toggle('notices')}
            onVolume={() => toggle('volume')}
            onFullscreen={toggleFullscreen}
            onShowDesktop={() => setState(minimizeAll)}
          />
          {menu && <DesktopMenu menu={menu} onClose={() => setMenu(null)} />}
          {resuming && <ResumeLock clock={clockTime} date={clockDate} wallpaper={setup.wallpaper} onDone={() => setResuming(false)} />}
          {shell && <div aria-hidden="true" className={`pointer-events-none absolute inset-0 z-[110] bg-black transition-opacity duration-[420ms] ${folding || shell.asleep ? 'opacity-100' : 'opacity-0'}`} />}
        </div>
      </div>
      {!fullBleed && (
        <div className="relative hidden h-4 shrink-0 rounded-b-[16px] bg-[linear-gradient(#d3d6da,#8b9097)] md:-mx-6 md:block" aria-hidden="true">
          <span className="absolute top-0 left-1/2 h-2 w-32 -translate-x-1/2 rounded-b-[8px] bg-[#7c8188]" />
        </div>
      )}
    </div>
    </LaptopFilesContext.Provider>
  );
}
