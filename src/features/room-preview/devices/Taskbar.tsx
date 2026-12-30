import type { MouseEvent, ReactNode } from 'react';
import { BatteryMedium, Bell, Layers, Maximize, Search, Volume2, Wifi, X } from 'lucide-react';
import { StartLogo, WindowsIcon, type WindowsGlyph } from './windowsIcons';

export interface TaskbarWindow {
  readonly id: string;
  readonly title: string;
  readonly active: boolean;
}
export interface TaskbarApp {
  readonly app: WindowsGlyph;
  readonly name: string;
  readonly unread: number;
  readonly windows: readonly TaskbarWindow[];
}

/** Danh sách cửa sổ: của một app khi app đó mở nhiều cửa sổ, hoặc của cả máy trên màn hình nhỏ. */
export function WindowList({ label, apps, onPick, onClose }: {
  label: string;
  apps: readonly TaskbarApp[];
  onPick: (id: string) => void;
  onClose: (id: string) => void;
}) {
  const rows = apps.flatMap((entry) => entry.windows.map((win) => ({ ...win, app: entry.app })));
  return (
    <section data-layer aria-label={label} className="absolute inset-x-2 bottom-2 z-[80] mx-auto max-h-[calc(100%-1rem)] max-w-[380px] overflow-y-auto rounded-[10px] bg-[#f1f4f9] p-2 font-sans text-[#1b1f24] shadow-[0_0_0_1px_rgb(0_0_0/0.2),0_16px_40px_rgb(0_0_0/0.45)]">
      <h3 className="px-2 py-1.5 text-[15px] leading-6 font-semibold">{label}</h3>
      {rows.length === 0 && <p className="px-2 pb-2 text-[15px] text-[#4f5a66]">Chưa mở cửa sổ nào.</p>}
      <ul>
        {rows.map((win) => (
          <li key={win.id} className={`flex items-center rounded-[6px] ${win.active ? 'bg-white' : 'hover:bg-white/70'}`}>
            <button type="button" onClick={() => onPick(win.id)} aria-current={win.active ? 'true' : undefined} className="flex min-h-12 min-w-0 flex-1 items-center gap-3 px-2 text-left text-[15px]">
              <WindowsIcon name={win.app} className="h-6 w-6 shrink-0" />
              <span className="truncate">{win.title}</span>
            </button>
            <button type="button" onClick={() => onClose(win.id)} aria-label={`Đóng ${win.title}`} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[6px] hover:bg-black/10"><X className="h-4 w-4" aria-hidden="true" /></button>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Thanh tác vụ. Bấm app đang chạy thì quay lại đúng chỗ đang xem. */
export function Taskbar({ apps, startOpen, noticesOpen, volumeOpen, listOpen, newNotices, clock, date, showVolume, showFullscreen, onStart, onSearch, onApp, onAppMenu, onList, onNotices, onVolume, onFullscreen, onShowDesktop }: {
  apps: readonly TaskbarApp[];
  startOpen: boolean;
  noticesOpen: boolean;
  volumeOpen: boolean;
  listOpen: boolean;
  newNotices: number;
  clock: string;
  date: string;
  showVolume: boolean;
  showFullscreen: boolean;
  onStart: () => void;
  onSearch: () => void;
  onApp: (app: TaskbarApp) => void;
  onAppMenu: (event: MouseEvent, app: TaskbarApp) => void;
  onList: () => void;
  onNotices: () => void;
  onVolume: () => void;
  onFullscreen: () => void;
  onShowDesktop: () => void;
}) {
  const running = apps.reduce((total, app) => total + app.windows.length, 0);
  const tray = 'relative flex h-10 min-w-11 items-center justify-center rounded-[6px] px-2 hover:bg-white/70';
  const badge = (count: number): ReactNode => (
    <span className="absolute top-0.5 right-1 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-[#0067c0] px-1 text-xs font-semibold text-white" aria-hidden="true">{count}</span>
  );
  return (
    <div className="relative z-10 flex h-12 shrink-0 items-center gap-1 bg-[rgb(240_243_249/0.93)] px-1.5 font-sans text-[#1b1f24] md:grid md:grid-cols-[1fr_auto_1fr] md:pr-0 md:pl-2">
      <span className="hidden md:block" />
      <div className="flex min-w-0 items-center gap-1">
        <button type="button" className="flex h-11 w-11 items-center justify-center rounded-[6px] hover:bg-white/80 md:h-10 md:w-10" aria-label="Start" aria-expanded={startOpen} onClick={onStart}>
          <StartLogo />
        </button>
        <button type="button" onClick={onSearch} className="mr-1 hidden h-8 w-[170px] items-center gap-2 rounded-full border border-black/10 bg-white/80 px-3.5 text-sm text-[#4f5a66] hover:bg-white lg:flex">
          <Search className="h-4 w-4" aria-hidden="true" />
          Tìm kiếm
        </button>
        <button type="button" onClick={onList} aria-expanded={listOpen} aria-label={`Cửa sổ đang mở${running > 0 ? `, ${running}` : ''}`} className={`${tray} md:hidden`}>
          <Layers className="h-5 w-5" aria-hidden="true" />
          {running > 0 && badge(running)}
        </button>
        <ul aria-label="Ứng dụng trên thanh tác vụ" className="flex max-md:hidden">
          {apps.map((entry) => {
            const active = entry.windows.some((win) => win.active);
            const count = entry.windows.length;
            return (
              <li key={entry.app}>
                <button
                  type="button"
                  title={entry.name}
                  aria-label={`${entry.name}${entry.unread > 0 ? `, ${entry.unread} mục chưa mở` : ''}${count > 0 ? ', đang chạy' : ''}`}
                  aria-current={active ? 'true' : undefined}
                  onClick={() => onApp(entry)}
                  onContextMenu={(event) => onAppMenu(event, entry)}
                  className={`relative flex h-10 w-10 items-center justify-center rounded-[6px] hover:bg-white/80 ${active ? 'bg-white/80' : ''}`}
                >
                  <WindowsIcon name={entry.app} className="h-6 w-6" />
                  {entry.unread > 0 && <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-[#c42b1c]" aria-hidden="true" />}
                  {count > 0 && <span className={`absolute bottom-0.5 h-[3px] rounded-full ${active ? 'w-4 bg-[#0067c0]' : count > 1 ? 'w-3 bg-[#7a838d]' : 'w-1.5 bg-[#7a838d]'}`} aria-hidden="true" />}
                </button>
              </li>
            );
          })}
        </ul>
      </div>
      <div className="ml-auto flex h-full items-center">
        {showFullscreen && (
          <button type="button" className={tray} onClick={onFullscreen} aria-label="Bật hoặc tắt toàn màn hình" title="Toàn màn hình">
            <Maximize className="h-4.5 w-4.5" aria-hidden="true" />
          </button>
        )}
        {showVolume && (
          <button type="button" className={tray} onClick={onVolume} aria-label="Âm lượng" aria-expanded={volumeOpen}>
            <Volume2 className="h-5 w-5" aria-hidden="true" />
          </button>
        )}
        <span className="hidden items-center gap-2 px-2 lg:flex" aria-hidden="true">
          <Wifi className="h-4 w-4" />
          <BatteryMedium className="h-5 w-5" />
        </span>
        <p className="px-1.5 text-right text-[13px] leading-[17px] tabular-nums">
          {clock}
          <br />
          {date}
        </p>
        <button type="button" className={tray} aria-label={`Thông báo${newNotices > 0 ? `, ${newNotices} chưa xem` : ''}`} aria-expanded={noticesOpen} onClick={onNotices}>
          <Bell className="h-5 w-5" aria-hidden="true" />
          {newNotices > 0 && badge(newNotices)}
        </button>
        <button type="button" onClick={onShowDesktop} aria-label="Về màn hình chính" title="Về màn hình chính" className="ml-1 hidden h-full w-2.5 border-l border-black/15 hover:bg-white/80 md:block" />
      </div>
    </div>
  );
}
