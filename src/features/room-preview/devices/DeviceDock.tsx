import { Lock } from 'lucide-react';
import type { PlayerDevice } from '@/types/domain';
import { COMPUTER_WALLPAPER, DESK_APP_ICON, PHONE_APP_ICON, PHONE_WALLPAPER } from './deviceIcons';

export interface DockDevice extends PlayerDevice {
  /** Số tài liệu chưa mở bên trong. Thiết bị khóa thì chưa biết nên bằng 0. */
  readonly unread: number;
  /** Thiết bị khóa vừa xuất hiện, chưa bấm vào lần nào. */
  readonly isNew: boolean;
}

const statusOf = (device: DockDevice) =>
  device.locked ? 'đang khóa' : device.unread > 0 ? `${device.unread} mục chưa mở` : 'đã xem hết';
const needsLook = (device: DockDevice) => device.isNew || device.unread > 0;

function DockBadge({ device, className }: { device: DockDevice; className: string }) {
  if (device.locked) {
    return (
      <span className={`absolute flex h-5 w-5 items-center justify-center rounded-full bg-accent text-on-accent ${className}`} aria-hidden="true">
        <Lock className="h-3 w-3" />
      </span>
    );
  }
  if (device.unread === 0) return null;
  return (
    <span className={`absolute flex h-5 min-w-5 items-center justify-center rounded-full bg-seal px-1 text-xs font-semibold text-on-seal ${className}`} aria-hidden="true">
      {device.unread}
    </span>
  );
}

function PhoneArt({ device }: { device: DockDevice }) {
  return (
    <span
      className={`relative flex h-[104px] w-[52px] flex-col items-center overflow-hidden rounded-[13px] border-[3px] border-[#0b0b0c] text-white ring-1 ring-[#7a7f86] sm:h-[148px] sm:w-[72px] sm:rounded-[17px] ${PHONE_WALLPAPER}`}
    >
      <span className="mt-1 h-1.5 w-5 rounded-full bg-black sm:mt-1.5 sm:h-2 sm:w-6" />
      {device.locked ? (
        <Lock className="mt-5 h-4 w-4 sm:mt-8 sm:h-5 sm:w-5" />
      ) : (
        <span className="mt-3 grid grid-cols-3 gap-1 sm:mt-4 sm:gap-1.5">
          {Object.values(PHONE_APP_ICON).map(({ color }) => (
            <span key={color} className="h-2.5 w-2.5 rounded-[3px] sm:h-3.5 sm:w-3.5 sm:rounded-[4px]" style={{ background: color }} />
          ))}
        </span>
      )}
      <span className="mt-auto mb-1 h-0.5 w-5 rounded-full bg-white/80 sm:w-7" />
    </span>
  );
}

function LaptopArt() {
  return (
    <span className="flex w-[56px] flex-col items-center sm:w-[124px]">
      <span className={`flex h-[34px] w-[48px] items-end justify-center rounded-t-[4px] border-2 border-[#0b0b0c] pb-0.5 ring-1 ring-[#80858c] sm:h-[74px] sm:w-[108px] sm:rounded-t-[7px] sm:border-4 sm:pb-1 ${COMPUTER_WALLPAPER}`}>
        <span className="flex gap-0.5 rounded-[3px] bg-white/30 p-0.5 sm:gap-1 sm:p-1">
          {[DESK_APP_ICON.chat, DESK_APP_ICON.bank, DESK_APP_ICON.web].map(({ color }) => (
            <span key={color} className="h-1 w-1 rounded-[1px] sm:h-2 sm:w-2 sm:rounded-[2px]" style={{ background: color }} />
          ))}
        </span>
      </span>
      <span className="h-1 w-full rounded-b-[4px] bg-[linear-gradient(#d3d6da,#8b9097)] sm:h-2 sm:rounded-b-[8px]" />
    </span>
  );
}

/** Màn hình chia bốn ô đặt trên đầu ghi, có đèn báo như đầu ghi camera thật. */
function RecorderArt() {
  return (
    <span className="flex w-[56px] flex-col items-center sm:w-[116px]">
      <span className="grid h-[34px] w-[48px] grid-cols-2 gap-px rounded-[3px] border-2 border-[#16191c] bg-black ring-1 ring-[#5c636b] sm:h-[66px] sm:w-[100px] sm:border-4">
        {['#566a5e', '#465a63', '#5e6457', '#2a3033'].map((color) => (
          <span key={color} className="relative" style={{ background: `linear-gradient(${color}, #14191b)` }}>
            <span className="absolute top-0.5 left-0.5 h-px w-2 bg-white/80 sm:top-1 sm:left-1 sm:w-4" />
          </span>
        ))}
      </span>
      <span className="h-1 w-3 bg-[#3a4046] sm:h-1.5 sm:w-6" />
      <span className="flex h-3 w-full items-center gap-0.5 rounded-[2px] bg-[linear-gradient(#4a5057,#23272b)] px-1 ring-1 ring-[#5c636b] sm:h-6 sm:gap-1.5 sm:rounded-[4px] sm:px-2">
        <span className="h-1 w-1 rounded-full bg-[#4be07c] sm:h-1.5 sm:w-1.5" />
        <span className="h-1 w-1 rounded-full bg-[#ff5247] sm:h-1.5 sm:w-1.5" />
        <span className="ml-auto h-px w-4 bg-black sm:h-0.5 sm:w-9" />
        <span className="h-1.5 w-1.5 rounded-full bg-[#aab0b6] sm:h-3.5 sm:w-3.5" />
      </span>
    </span>
  );
}

function DriveArt() {
  return (
    <span className="flex h-[52px] w-[38px] flex-col rounded-[6px] bg-[linear-gradient(135deg,#4d545b,#1d2124)] p-1 ring-1 ring-[#6d747c] sm:h-[100px] sm:w-[72px] sm:rounded-[10px] sm:p-2">
      <span className="h-3 rounded-[2px] bg-[#e9e2cf] sm:h-7 sm:rounded-[3px]" />
      <span className="mt-auto ml-auto h-1 w-1 rounded-full bg-[#59a8ff] sm:h-2 sm:w-2" />
    </span>
  );
}

function MailboxArt() {
  return (
    <span className="relative block h-[36px] w-[52px] overflow-hidden rounded-[4px] bg-[#e6dcc3] sm:h-[70px] sm:w-[104px] sm:rounded-[6px]">
      <span className="absolute inset-0 bg-[#bfb292] [clip-path:polygon(0_0,50%_62%,100%_0)]" />
      <span className="absolute inset-0 bg-[#f4ecd8] [clip-path:polygon(3%_0,50%_56%,97%_0)]" />
    </span>
  );
}

function DeviceArt({ device }: { device: DockDevice }) {
  switch (device.device) {
    case 'phone':
      return <PhoneArt device={device} />;
    case 'laptop':
      return <LaptopArt />;
    case 'dvr':
      return <RecorderArt />;
    case 'drive':
      return <DriveArt />;
    case 'mailbox':
      return <MailboxArt />;
  }
}

/** Thiết bị ở góc bảng, vẽ thành vật thật đặt trên bàn. Bấm vào là mở máy. */
export function DeviceDock({ devices, onOpen }: { devices: readonly DockDevice[]; onOpen: (id: string) => void }) {
  if (devices.length === 0) return null;
  return (
    <nav
      aria-label="Thiết bị thu giữ"
      data-board-hud="true"
      className="absolute bottom-[4.5rem] left-3 z-30 sm:right-3 sm:bottom-3 sm:left-auto"
    >
      <ul className="flex items-end gap-2 sm:gap-3">
        {devices.map((device) => (
          <li key={device.id}>
            <button
              type="button"
              onClick={() => onOpen(device.id)}
              aria-label={`${device.title}, ${statusOf(device)}`}
              title={device.title}
              className="group flex min-h-12 min-w-12 flex-col items-center justify-end gap-2 rounded-[12px] sm:min-w-[104px]"
            >
              <span
                className={`relative block transition-transform group-hover:-translate-y-1 ${device.device === 'phone' ? '-rotate-3 rounded-[13px] group-hover:rotate-0 sm:rounded-[17px]' : 'rounded-[8px]'} ${needsLook(device) ? 'new-flash' : ''}`}
                aria-hidden="true"
              >
                <DeviceArt device={device} />
                <DockBadge device={device} className="-top-1.5 -right-1.5" />
              </span>
              <span className="hidden max-w-[124px] rounded-[4px] bg-slate-panel px-1.5 text-center text-[13px] leading-[17px] text-ink-primary sm:line-clamp-2">
                {device.title}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
}
